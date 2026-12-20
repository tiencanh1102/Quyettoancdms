window.DocTemplates = (() => {
  const esc = (s) => window.AppUtils.escapeHtml(s);
  const MAX_HALF_PAGE_MM = 128; // Ngưỡng an toàn để 1 biểu mẫu nằm trọn nửa trang A4 (132mm khả dụng)

  function getUnitLines(form) {
    if (form.unitKey === 'OTHER') {
      return [
        (form.customUnit1 || '').trim(),
        (form.customUnit2 || '').trim(),
        (form.customUnit3 || '').trim()
      ].filter(Boolean);
    }
    const preset = window.APP_CONFIG.UNITS[form.unitKey] || window.APP_CONFIG.UNITS.CDMS;
    return preset.lines;
  }

  function getUnitShortName(form) {
    if (form.unitKey === 'AMSCT') return 'AMSCT';
    if (form.unitKey === 'CDMS') return 'CDMS';
    return (form.customUnit3 || form.customUnit1 || 'KHÁC').replace(/[()]/g, '').trim();
  }

  function resolveSlotSignature(form, slotKey, defaultProposerSig) {
    const sigs = (form && form.signatures) || {};
    if (slotKey === 'proposer') {
      if (sigs.proposer === '__NONE__') return '';
      return sigs.proposer || defaultProposerSig || '';
    }
    return sigs[slotKey] || '';
  }

  // V3.3: Ước lượng chiều cao thực tế (mm) của 1 biểu mẫu trên khổ giấy A4 (Times New Roman 12pt)
  function estimateWrappedLines(text, charsPerLine = 74) {
    const s = String(text || '').trim();
    if (!s) return 1;
    return s.split(/\r?\n/).reduce((sum, seg) => {
      return sum + Math.max(1, Math.ceil(seg.length / charsPerLine));
    }, 0);
  }

  function estimateFormHeightMm(tabId, form) {
    if (!form) return 90;
    const LINE_MM = 6.2;
    let h = 21; // Đầu trang đơn vị + tiêu đề phiếu

    const currency = form.currency || 'VNĐ';
    const amountNum = window.AppUtils.formatNumberVN(form.amount);
    const amountWords = window.AppUtils.numberToVietnameseWords(form.amount, currency);

    if (tabId === 'tab3') {
      h += estimateWrappedLines(`Họ và tên người nhận: ${form.fullName || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Chức danh: ${form.position || 'Chuyên viên đào tạo'}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Nơi đến: ${form.destination || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Lý do đi công tác: ${form.reason || ''}`, 74) * LINE_MM + 1.8;
      h += 1 * LINE_MM + 1.5; // Thời gian
      h += 1 * LINE_MM + 1.5; // Số tiền (bằng số)
      h += estimateWrappedLines(`Bằng chữ: ${amountWords}`, 74) * LINE_MM + 1.5;
    } else if (tabId === 'tab4') {
      h += estimateWrappedLines(`Họ và tên: ${form.fullName || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Lý do tạm ứng: ${form.reason || ''}`, 74) * LINE_MM + 1.8;
      h += estimateWrappedLines(`Số tiền (bằng số): ${amountNum} ${currency}   Bằng chữ: ${amountWords}`, 74) * LINE_MM + 1.5;
    } else {
      h += estimateWrappedLines(`Họ và tên: ${form.fullName || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Chức vụ: ${form.position || 'Chuyên viên đào tạo'}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Lý do thanh toán: ${form.reason || ''}`, 74) * LINE_MM + 1.8;
      h += estimateWrappedLines(`Số tiền (Bằng số): ${amountNum} ${currency}   Bằng chữ: ${amountWords}`, 74) * LINE_MM + 1.5;
    }

    h += 8.5; // Dòng ngày tháng năm
    h += 6.5; // Dòng chức danh ký
    h += 23.5; // Vùng ký 88px (~23.3mm)
    if (form.showSignerNames) h += 7.0; // Dòng tên người ký

    return Math.round(h * 10) / 10;
  }

  // V3.3: Gom nhóm biểu mẫu thành từng trang A4 (dùng chung cho Xem trước, PDF, Word và Excel):
  // - Chế độ 'one': mỗi biểu mẫu 1 trang riêng, không kẻ chia đôi.
  // - Chế độ 'two':
  //   + Nếu trang có 2 biểu mẫu VÀ cả 2 đều <= MAX_HALF_PAGE_MM -> ghép 2 mẫu chia đôi 50/50 + vẽ đường kẻ chia đôi ở giữa A4.
  //   + Nếu biểu mẫu 1 (hoặc biểu mẫu 2) quá dài > MAX_HALF_PAGE_MM -> tự động tách thành mỗi biểu mẫu 1 trang riêng (autoSplit = true, không kẻ chia đôi).
  //   + Nếu chỉ có 1 biểu mẫu trên trang -> không vẽ đường kẻ chia đôi.
  function buildFormPageGroups(tabId, formsList = [], layoutMode = 'two') {
    const groups = [];
    if (!Array.isArray(formsList) || formsList.length === 0) return groups;

    if (layoutMode === 'one') {
      formsList.forEach((f, idx) => {
        groups.push({ forms: [f], indices: [idx], mode: 'one', hasDivider: false, autoSplit: false });
      });
      return groups;
    }

    let i = 0;
    while (i < formsList.length) {
      const f1 = formsList[i];
      const h1 = estimateFormHeightMm(tabId, f1);

      if (i + 1 < formsList.length) {
        const f2 = formsList[i + 1];
        const h2 = estimateFormHeightMm(tabId, f2);

        if (h1 <= MAX_HALF_PAGE_MM && h2 <= MAX_HALF_PAGE_MM) {
          groups.push({
            forms: [f1, f2],
            indices: [i, i + 1],
            mode: 'two',
            hasDivider: true,
            autoSplit: false
          });
          i += 2;
        } else {
          // Trường hợp biểu mẫu quá dài -> tách mỗi biểu mẫu 1 trang riêng (không vẽ đường kẻ chia đôi)
          groups.push({
            forms: [f1],
            indices: [i],
            mode: 'one',
            hasDivider: false,
            autoSplit: true
          });
          i += 1;
        }
      } else {
        // Chỉ còn 1 biểu mẫu duy nhất trên trang -> KHÔNG vẽ đường kẻ chia đôi
        groups.push({
          forms: [f1],
          indices: [i],
          mode: 'one',
          hasDivider: false,
          autoSplit: h1 > MAX_HALF_PAGE_MM
        });
        i += 1;
      }
    }
    return groups;
  }

  function hasAutoSplitPages(tabId, formsList = [], layoutMode = 'two') {
    if (layoutMode !== 'two' || formsList.length < 2) return false;
    return buildFormPageGroups(tabId, formsList, layoutMode).some((g) => g.autoSplit);
  }

  function renderUnitBlockHtml(lines) {
    return lines
      .map((line) => `<div class="a4-unit-line">${esc(line)}</div>`)
      .join('');
  }

  function formatDateLine(form, includeHanoi = false) {
    const d = form.dateDay || '......';
    const m = form.dateMonth || '......';
    const y = form.dateYear || '20......';
    return includeHanoi
      ? `Hà Nội, ngày ${esc(d)} tháng ${esc(m)} năm ${esc(y)}`
      : `Ngày ${esc(d)} tháng ${esc(m)} năm ${esc(y)}`;
  }

  function renderSignatureCellHtml(form, formIdx, slotKey, slotLabel, defaultProposerSig, interactive) {
    const sigUrl = resolveSlotSignature(form, slotKey, defaultProposerSig);
    const cls = interactive ? 'a4-sig-space sign-interactive' : 'a4-sig-space';
    const attrs = interactive
      ? `data-sign-slot="${slotKey}" data-sign-form-idx="${formIdx}" data-sign-label="${esc(slotLabel)}" title="Bấm để ký trực tiếp mục ${esc(slotLabel)}"`
      : '';
    if (sigUrl) {
      return `<div class="${cls}" ${attrs}><img src="${sigUrl}" alt="Chữ ký ${esc(slotLabel)}" class="a4-sig-img" /></div>`;
    }
    if (interactive) {
      return `<div class="${cls}" ${attrs}><span class="a4-sig-placeholder">✍️ Bấm để ký</span></div>`;
    }
    return `<div class="${cls}"></div>`;
  }

  // Tab 1 & Tab 2: GIẤY ĐỀ XUẤT THANH TOÁN
  function renderPaymentProposalHtml(form, formIdx, defaultProposerSig, interactive) {
    const unitLines = getUnitLines(form);
    const amountNum = window.AppUtils.formatNumberVN(form.amount);
    const currency = form.currency || 'VNĐ';
    const amountWords = window.AppUtils.numberToVietnameseWords(form.amount, currency);
    const directorTitle = form.directorRole || 'Giám đốc';
    const showNames = !!form.showSignerNames;

    return `
      <div class="a4-form-unit">
        <table class="a4-header-table">
          <tr>
            <td class="a4-unit-cell">${renderUnitBlockHtml(unitLines)}</td>
            <td class="a4-title-cell">
              <div class="a4-doc-title">GIẤY ĐỀ XUẤT THANH TOÁN</div>
            </td>
          </tr>
        </table>
        <div class="a4-body">
          <div class="a4-row">Họ và tên: <span class="a4-val">${esc(form.fullName || '')}</span></div>
          <div class="a4-row">Chức vụ: <span class="a4-val">${esc(form.position || 'Chuyên viên đào tạo')}</span></div>
          <div class="a4-row">Lý do thanh toán: <span class="a4-val">${esc(form.reason || '')}</span></div>
          <div class="a4-row">Số tiền (Bằng số): <span class="a4-val a4-bold">${esc(amountNum ? `${amountNum} ${currency}` : '')}</span> &nbsp;&nbsp;Bằng chữ: <span class="a4-val">${esc(amountWords)}</span></div>
        </div>
        <div class="a4-date-line">${formatDateLine(form, false)}</div>
        <table class="a4-sign-table cols-4">
          <tr>
            <th>${esc(directorTitle)}</th>
            <th>Kế toán</th>
            <th>Thủ quỹ</th>
            <th>Người đề nghị</th>
          </tr>
          <tr>
            <td>${renderSignatureCellHtml(form, formIdx, 'director', directorTitle, defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'accountant', 'Kế toán', defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'treasurer', 'Thủ quỹ', defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'proposer', 'Người đề nghị', defaultProposerSig, interactive)}</td>
          </tr>
          ${showNames ? `
          <tr class="a4-signer-names">
            <td>${esc(form.signerDirector || '')}</td>
            <td>${esc(form.signerAccountant || '')}</td>
            <td>${esc(form.signerTreasurer || '')}</td>
            <td>${esc(form.signerProposer || form.fullName || '')}</td>
          </tr>` : ''}
        </table>
      </div>
    `;
  }

  // Tab 3: GIẤY BIÊN NHẬN NHẬN TIỀN CÔNG TÁC PHÍ
  function renderTravelReceiptHtml(form, formIdx, defaultProposerSig, interactive) {
    const unitLines = getUnitLines(form);
    const amountNum = window.AppUtils.formatNumberVN(form.amount);
    const currency = form.currency || 'VNĐ';
    const amountWords = window.AppUtils.numberToVietnameseWords(form.amount, currency);
    const directorTitle = form.directorRole || 'Giám đốc';
    const showNames = !!form.showSignerNames;
    const isSingleDay = form.tripMode === 'single';

    const timeLine = isSingleDay
      ? `Ngày ${esc(form.fromDay || '...')} tháng ${esc(form.fromMonth || '...')} năm ${esc(form.fromYear || '...')}`
      : `Từ ngày ${esc(form.fromDay || '...')} tháng ${esc(form.fromMonth || '...')} năm ${esc(form.fromYear || '...')} đến hết ngày ${esc(form.toDay || '...')} tháng ${esc(form.toMonth || '...')} năm ${esc(form.toYear || '...')}`;

    return `
      <div class="a4-form-unit">
        <table class="a4-header-table">
          <tr>
            <td class="a4-unit-cell">${renderUnitBlockHtml(unitLines)}</td>
            <td class="a4-title-cell">
              <div class="a4-doc-title">GIẤY BIÊN NHẬN</div>
              <div class="a4-doc-title">NHẬN TIỀN CÔNG TÁC PHÍ</div>
            </td>
          </tr>
        </table>
        <div class="a4-body">
          <div class="a4-row">Họ và tên người nhận: <span class="a4-val">${esc(form.fullName || '')}</span></div>
          <div class="a4-row">Chức danh: <span class="a4-val">${esc(form.position || 'Chuyên viên đào tạo')}</span></div>
          <div class="a4-row">Nơi đến: <span class="a4-val">${esc(form.destination || '')}</span></div>
          <div class="a4-row">Lý do đi công tác: <span class="a4-val">${esc(form.reason || '')}</span></div>
          <div class="a4-row">Thời gian: <span class="a4-val">${timeLine}</span></div>
          <div class="a4-row">Số tiền (bằng số): <span class="a4-val a4-bold">${esc(amountNum ? `${amountNum} ${currency}` : '')}</span></div>
          <div class="a4-row">Bằng chữ: <span class="a4-val">${esc(amountWords)}</span></div>
        </div>
        <div class="a4-date-line">${formatDateLine(form, true)}</div>
        <table class="a4-sign-table cols-4">
          <tr>
            <th>${esc(directorTitle)}</th>
            <th>Kế toán</th>
            <th>Thủ quỹ</th>
            <th>Người nhận</th>
          </tr>
          <tr>
            <td>${renderSignatureCellHtml(form, formIdx, 'director', directorTitle, defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'accountant', 'Kế toán', defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'treasurer', 'Thủ quỹ', defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'proposer', 'Người nhận', defaultProposerSig, interactive)}</td>
          </tr>
          ${showNames ? `
          <tr class="a4-signer-names">
            <td>${esc(form.signerDirector || '')}</td>
            <td>${esc(form.signerAccountant || '')}</td>
            <td>${esc(form.signerTreasurer || '')}</td>
            <td>${esc(form.signerProposer || form.fullName || '')}</td>
          </tr>` : ''}
        </table>
      </div>
    `;
  }

  // Tab 4: GIẤY ĐỀ NGHỊ TẠM ỨNG
  function renderAdvanceRequestHtml(form, formIdx, defaultProposerSig, interactive) {
    const unitLines = getUnitLines(form);
    const amountNum = window.AppUtils.formatNumberVN(form.amount);
    const currency = form.currency || 'VNĐ';
    const amountWords = window.AppUtils.numberToVietnameseWords(form.amount, currency);
    const showNames = !!form.showSignerNames;

    return `
      <div class="a4-form-unit">
        <table class="a4-header-table">
          <tr>
            <td class="a4-unit-cell">${renderUnitBlockHtml(unitLines)}</td>
            <td class="a4-title-cell">
              <div class="a4-doc-title">GIẤY ĐỀ NGHỊ TẠM ỨNG</div>
            </td>
          </tr>
        </table>
        <div class="a4-body">
          <div class="a4-row">Họ và tên: <span class="a4-val">${esc(form.fullName || '')}</span></div>
          <div class="a4-row">Lý do tạm ứng: <span class="a4-val">${esc(form.reason || '')}</span></div>
          <div class="a4-row">Số tiền (bằng số): <span class="a4-val a4-bold">${esc(amountNum ? `${amountNum} ${currency}` : '')}</span> &nbsp;&nbsp;Bằng chữ: <span class="a4-val">${esc(amountWords)}</span></div>
        </div>
        <div class="a4-date-line">${formatDateLine(form, false)}</div>
        <table class="a4-sign-table cols-3">
          <tr>
            <th>Kế toán</th>
            <th>Thủ quỹ</th>
            <th>Người đề nghị</th>
          </tr>
          <tr>
            <td>${renderSignatureCellHtml(form, formIdx, 'accountant', 'Kế toán', defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'treasurer', 'Thủ quỹ', defaultProposerSig, interactive)}</td>
            <td>${renderSignatureCellHtml(form, formIdx, 'proposer', 'Người đề nghị', defaultProposerSig, interactive)}</td>
          </tr>
          ${showNames ? `
          <tr class="a4-signer-names">
            <td>${esc(form.signerAccountant || '')}</td>
            <td>${esc(form.signerTreasurer || '')}</td>
            <td>${esc(form.signerProposer || form.fullName || '')}</td>
          </tr>` : ''}
        </table>
      </div>
    `;
  }

  function renderSingleForm(tabId, form, formIdx, defaultProposerSig, interactive) {
    if (tabId === 'tab3') return renderTravelReceiptHtml(form, formIdx, defaultProposerSig, interactive);
    if (tabId === 'tab4') return renderAdvanceRequestHtml(form, formIdx, defaultProposerSig, interactive);
    return renderPaymentProposalHtml(form, formIdx, defaultProposerSig, interactive);
  }

  function renderAttachmentPagesHtml(attachments = [], singleHalf = false) {
    if (!attachments || attachments.length === 0) return '';
    const count = attachments.length;

    if (count === 1) {
      const att = attachments[0];
      return `
        <div class="a4-page a4-att-page">
          <div class="a4-att-single ${singleHalf ? 'is-half' : 'is-full'}">
            <img src="${att.dataUrl}" alt="${esc(att.name)}" />
            <div class="a4-att-caption">Chứng từ 1</div>
          </div>
        </div>
      `;
    }

    if (count === 2) {
      return `
        <div class="a4-page a4-att-page">
          <div class="a4-att-two">
            ${attachments.map((att, idx) => `
              <div class="a4-att-half-box">
                <img src="${att.dataUrl}" alt="${esc(att.name)}" />
                <div class="a4-att-caption">Chứng từ ${idx + 1}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    let html = '';
    const totalPages = Math.ceil(count / 9);
    for (let p = 0; p < totalPages; p++) {
      let rowsHtml = '';
      for (let r = 0; r < 3; r++) {
        let cellsHtml = '';
        for (let c = 0; c < 3; c++) {
          const idx = p * 9 + r * 3 + c;
          const att = attachments[idx];
          if (att) {
            cellsHtml += `
              <td class="a4-grid-cell">
                <div class="a4-grid-img-wrap"><img src="${att.dataUrl}" alt="${esc(att.name)}" /></div>
                <div class="a4-grid-label">Chứng từ ${idx + 1}</div>
              </td>
            `;
          } else {
            cellsHtml += `
              <td class="a4-grid-cell is-empty">
                <div class="a4-grid-img-wrap"></div>
                <div class="a4-grid-label">Chứng từ ${idx + 1}</div>
              </td>
            `;
          }
        }
        rowsHtml += `<tr>${cellsHtml}</tr>`;
      }
      html += `
        <div class="a4-page a4-att-page">
          <table class="a4-att-grid-3x3">${rowsHtml}</table>
        </div>
      `;
    }
    return html;
  }

  function renderDocumentPagesHtml(tabId, formsList, layoutMode = 'two', defaultProposerSig = '', attachments = [], singleHalf = false, interactive = false) {
    const groups = buildFormPageGroups(tabId, formsList, layoutMode);
    const pages = groups.map((g) => {
      if (g.mode === 'two' && g.forms.length === 2) {
        // Chia đôi chuẩn 50/50 tờ A4 + đường kẻ chia đôi nét đứt nằm chính giữa tờ giấy
        return `
          <div class="a4-page mode-two has-two-forms">
            <div class="a4-slot slot-half slot-first" data-preview-form-idx="${g.indices[0]}">
              ${renderSingleForm(tabId, g.forms[0], g.indices[0], defaultProposerSig, interactive)}
            </div>
            <div class="a4-cut-line"></div>
            <div class="a4-slot slot-half slot-second" data-preview-form-idx="${g.indices[1]}">
              ${renderSingleForm(tabId, g.forms[1], g.indices[1], defaultProposerSig, interactive)}
            </div>
          </div>
        `;
      }
      // 1 biểu mẫu trên trang (do chọn 1 mẫu/trang, chỉ có 1 mẫu, hoặc tự tách do biểu mẫu quá dài) -> KHÔNG vẽ đường kẻ chia đôi
      return `
        <div class="a4-page mode-one ${g.autoSplit ? 'is-auto-split' : ''}">
          <div class="a4-slot slot-full" data-preview-form-idx="${g.indices[0]}">
            ${renderSingleForm(tabId, g.forms[0], g.indices[0], defaultProposerSig, interactive)}
          </div>
        </div>
      `;
    });
    const attHtml = renderAttachmentPagesHtml(attachments, singleHalf);
    return pages.join('') + attHtml;
  }

  function renderWorkScheduleHtml(month, year, rows = []) {
    const displayRows = rows.length > 0 ? rows : [{ day: '', weekday: '', unit: '', lecturer: '', content: '', legalEntity: '', allowance: '', note: '' }];
    return `
      <div class="a4-page a4-landscape">
        <div class="a4-sched-title">LỊCH CÔNG TÁC THÁNG ${esc(String(month).padStart(2, '0'))}/${esc(year)}</div>
        <table class="a4-sched-table">
          <thead>
            <tr>
              <th style="width:4%;">TT</th>
              <th style="width:6%;">Ngày</th>
              <th style="width:6%;">Thứ</th>
              <th style="width:18%;">Đơn vị công tác</th>
              <th style="width:16%;">Tên giảng viên</th>
              <th style="width:24%;">Nội dung giảng dạy</th>
              <th style="width:9%;">Pháp nhân đại diện</th>
              <th style="width:9%;">Công tác phí</th>
              <th style="width:8%;">Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            ${displayRows.map((r, idx) => `
              <tr>
                <td class="ta-center">${idx + 1}</td>
                <td class="ta-center">${esc(r.day || '')}</td>
                <td class="ta-center">${esc(r.weekday || '')}</td>
                <td class="ta-center">${esc(r.unit || '')}</td>
                <td class="ta-justify">${esc(r.lecturer || '')}</td>
                <td class="ta-justify">${esc(r.content || '')}</td>
                <td class="ta-center">${esc(r.legalEntity || '')}</td>
                <td class="ta-center">${esc(r.allowance || '')}</td>
                <td class="ta-left">${esc(r.note || '')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return {
    MAX_HALF_PAGE_MM,
    getUnitLines,
    getUnitShortName,
    resolveSlotSignature,
    estimateFormHeightMm,
    buildFormPageGroups,
    hasAutoSplitPages,
    renderDocumentPagesHtml,
    renderAttachmentPagesHtml,
    renderWorkScheduleHtml
  };
})();
