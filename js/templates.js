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

  function isCenterAlignReasonCol(colIndex, costColIdx) {
    return colIndex === 0 || colIndex === costColIdx;
  }

  function getReasonTableColumnWidths(columns, costColIdx) {
    const count = columns.length;
    if (count === 3) return [8, 68, 24];
    if (count === 4) {
      if (costColIdx === 2) return [7, 47, 22, 24];
      return [7, 45, 24, 24];
    }
    const out = new Array(count).fill(0);
    out[0] = 7;
    if (costColIdx > 0 && costColIdx < count) out[costColIdx] = 19;
    const remain = 100 - out.reduce((a, b) => a + b, 0);
    const flexCount = out.filter((w) => w === 0).length;
    const baseW = Math.floor(remain / Math.max(1, flexCount));
    let assigned = 0;
    for (let i = 0; i < count; i++) {
      if (out[i] === 0) {
        out[i] = baseW;
        assigned += baseW;
      }
    }
    // Dồn phần dư vào cột Nội dung (cột 1)
    const leftover = remain - assigned;
    if (count > 1) out[1] += leftover;
    return out;
  }

  // V3.7: Dựng từng bảng chi tiết (hỗ trợ nhiều bảng 1, 2, 3, 4... xen kẽ trong mục Lý do)
  function renderSingleReasonTableHtml(tbl) {
    const U = window.AppUtils;
    if (!U.isReasonTableActive(tbl)) return '';
    const cols = tbl.columns || ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'];
    const costIdx = U.getReasonTableCostColIndex(cols);
    const widths = getReasonTableColumnWidths(cols, costIdx);
    const totalNum = U.computeReasonTableTotal(tbl);
    const totalStr = totalNum ? U.formatNumberVN(totalNum) : '0';

    const activeRows = (tbl.rows || []).filter((r) =>
      Array.isArray(r) && r.some((cell, ci) => ci > 0 && String(cell || '').trim() !== '')
    );
    if (activeRows.length === 0) return '';

    let totalRowCells = '';
    if (costIdx >= 1) {
      totalRowCells += `<td colspan="${costIdx}" class="ta-center a4-bold">Tổng cộng</td>`;
      totalRowCells += `<td class="ta-center a4-bold">${esc(totalStr)}</td>`;
      for (let c = costIdx + 1; c < cols.length; c++) {
        totalRowCells += `<td class="ta-justify"></td>`;
      }
    } else {
      totalRowCells += `<td colspan="${cols.length}" class="ta-center a4-bold">Tổng cộng: ${esc(totalStr)}</td>`;
    }

    return `
      <table class="a4-reason-table">
        <thead>
          <tr>
            ${cols.map((h, ci) => `<th style="width:${widths[ci]}%;">${esc(h)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${activeRows.map((row, ri) => `
            <tr>
              ${cols.map((_, ci) => {
                const rawVal = ci === 0 ? String(ri + 1) : (row[ci] || '');
                const val = ci === costIdx && rawVal ? U.formatNumberVN(rawVal) : rawVal;
                const alignCls = isCenterAlignReasonCol(ci, costIdx) ? 'ta-center' : 'ta-justify';
                return `<td class="${alignCls}">${esc(val).replace(/\n/g, '<br/>')}</td>`;
              }).join('')}
            </tr>
          `).join('')}
          <tr class="a4-reason-total-row">${totalRowCells}</tr>
        </tbody>
      </table>
    `;
  }

  function renderReasonTableHtml(form) {
    const U = window.AppUtils;
    return U.getActiveReasonTables(form).map(renderSingleReasonTableHtml).join('');
  }

  // V3.7: Hiển thị khối Lý do giữ nguyên mọi dòng Enter, canh lề đều 2 bên & chèn đúng vị trí Bảng 1, 2, 3, 4...
  function renderReasonBlockHtml(labelPrefix, form) {
    const U = window.AppUtils;
    const segments = U.parseReasonSegments(form);
    if (!segments.length) {
      return `<div class="a4-row a4-reason-line">${esc(labelPrefix)} <span class="a4-val"></span></div>`;
    }

    let html = '';
    let labelRendered = false;

    segments.forEach((seg) => {
      if (seg.type === 'text') {
        seg.lines.forEach((lineText) => {
          if (!labelRendered) {
            labelRendered = true;
            html += `<div class="a4-row a4-reason-line">${esc(labelPrefix)} <span class="a4-val">${esc(lineText)}</span></div>`;
          } else if (lineText === '') {
            html += `<div class="a4-row a4-reason-line a4-reason-blank">&nbsp;</div>`;
          } else {
            html += `<div class="a4-row a4-reason-line"><span class="a4-val">${esc(lineText)}</span></div>`;
          }
        });
      } else if (seg.type === 'table') {
        if (!labelRendered) {
          labelRendered = true;
          html += `<div class="a4-row a4-reason-line">${esc(labelPrefix)}</div>`;
        }
        html += renderSingleReasonTableHtml(seg.table);
      }
    });

    return html;
  }

  function estimateWrappedLines(text, charsPerLine = 74) {
    const s = String(text || '').trim();
    if (!s) return 1;
    return s.split(/\r?\n/).reduce((sum, seg) => {
      return sum + Math.max(1, Math.ceil(seg.length / charsPerLine));
    }, 0);
  }

  // V3.4: Ước lượng chiều cao thực tế (mm) của 1 biểu mẫu trên khổ A4 (tính cả Bảng chi tiết mục Lý do!)
  function estimateFormHeightMm(tabId, form) {
    if (!form) return 90;
    const U = window.AppUtils;
    const LINE_MM = 6.2;
    let h = 21; // Đầu trang đơn vị + tiêu đề phiếu

    const currency = form.currency || 'VNĐ';
    const amountNum = U.formatNumberVN(form.amount);
    const amountWords = U.numberToVietnameseWords(form.amount, currency);
    const cleanReason = U.stripReasonTableMarkers(form.reason || '');

    if (tabId === 'tab3') {
      h += estimateWrappedLines(`Họ và tên người nhận: ${form.fullName || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Chức danh: ${form.position || 'Chuyên viên đào tạo'}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Nơi đến: ${form.destination || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Lý do đi công tác: ${cleanReason}`, 74) * LINE_MM + 1.8;
      h += 1 * LINE_MM + 1.5;
      h += 1 * LINE_MM + 1.5;
      h += estimateWrappedLines(`Bằng chữ: ${amountWords}`, 74) * LINE_MM + 1.5;
    } else if (tabId === 'tab4') {
      h += estimateWrappedLines(`Họ và tên: ${form.fullName || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Lý do tạm ứng: ${cleanReason}`, 74) * LINE_MM + 1.8;
      h += estimateWrappedLines(`Số tiền (bằng số): ${amountNum} ${currency}   Bằng chữ: ${amountWords}`, 74) * LINE_MM + 1.5;
    } else {
      h += estimateWrappedLines(`Họ và tên: ${form.fullName || ''}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Chức vụ: ${form.position || 'Chuyên viên đào tạo'}`, 76) * LINE_MM + 1.5;
      h += estimateWrappedLines(`Lý do thanh toán: ${cleanReason}`, 74) * LINE_MM + 1.8;
      h += estimateWrappedLines(`Số tiền (Bằng số): ${amountNum} ${currency}   Bằng chữ: ${amountWords}`, 74) * LINE_MM + 1.5;
    }

    // Cộng thêm chiều cao của TẤT CẢ các Bảng chi tiết (1, 2, 3, 4...) để tự tách trang khi vượt nửa tờ A4!
    const allActiveTables = U.getActiveReasonTables(form);
    if (allActiveTables.length > 0) {
      allActiveTables.forEach((tbl) => {
        const cols = tbl.columns || ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'];
        const costIdx = U.getReasonTableCostColIndex(cols);
        const widths = getReasonTableColumnWidths(cols, costIdx);
        const activeRows = (tbl.rows || []).filter((r) =>
          Array.isArray(r) && r.some((cell, ci) => ci > 0 && String(cell || '').trim() !== '')
        );
        h += 16; // Khoảng đệm + hàng tiêu đề + hàng Tổng cộng
        activeRows.forEach((row) => {
          let maxLines = 1;
          cols.forEach((_, ci) => {
            const charsCap = Math.max(8, Math.round(widths[ci] * 0.72));
            const ln = estimateWrappedLines(row[ci] || '', charsCap);
            if (ln > maxLines) maxLines = ln;
          });
          h += Math.max(7.2, maxLines * 5.6 + 2.4);
        });
      });
    }

    h += 8.5; // Dòng ngày tháng năm
    h += 6.5; // Dòng chức danh ký
    h += 23.5; // Vùng ký 88px
    if (form.showSignerNames) h += 7.0;

    return Math.round(h * 10) / 10;
  }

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
    const reasonBlockHtml = renderReasonBlockHtml('Lý do thanh toán:', form);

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
          ${reasonBlockHtml}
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
          ${renderReasonBlockHtml('Lý do đi công tác:', form)}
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
    const reasonBlockHtml = renderReasonBlockHtml('Lý do tạm ứng:', form);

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
          ${reasonBlockHtml}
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
    getReasonTableColumnWidths,
    renderReasonTableHtml,
    estimateFormHeightMm,
    buildFormPageGroups,
    hasAutoSplitPages,
    renderDocumentPagesHtml,
    renderAttachmentPagesHtml,
    renderWorkScheduleHtml
  };
})();
