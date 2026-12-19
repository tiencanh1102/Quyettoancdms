window.DocTemplates = (() => {
  const esc = (s) => window.AppUtils.escapeHtml(s);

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

  function renderUnitBlockHtml(lines) {
    return lines
      .map((line) => `<div style="font-weight:bold;text-transform:uppercase;line-height:1.25;">${esc(line)}</div>`)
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

  function renderSignatureImg(signatureDataUrl) {
    if (!signatureDataUrl) return '<div class="a4-sig-space"></div>';
    return `<div class="a4-sig-space"><img src="${signatureDataUrl}" alt="Chữ ký" class="a4-sig-img" /></div>`;
  }

  // Tab 1 & Tab 2: GIẤY ĐỀ XUẤT THANH TOÁN
  function renderPaymentProposalHtml(form, signatureDataUrl) {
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
          <div class="a4-row">Số tiền (Bằng số): <span class="a4-val a4-bold">${esc(amountNum ? `${amountNum} ${currency}` : '')}</span> &nbsp;&nbsp;Bằng chữ: <span class="a4-val a4-italic">${esc(amountWords)}</span></div>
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
            <td><div class="a4-sig-space"></div></td>
            <td><div class="a4-sig-space"></div></td>
            <td><div class="a4-sig-space"></div></td>
            <td>${renderSignatureImg(signatureDataUrl)}</td>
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

  // Tab 3: GIẤY BIÊN NHẬN NHẬN TIỀN CÔNG TÁC PHÍ (nhiều ngày & 1 ngày)
  function renderTravelReceiptHtml(form, signatureDataUrl) {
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
          <div class="a4-row">Bằng chữ: <span class="a4-val a4-italic">${esc(amountWords)}</span></div>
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
            <td><div class="a4-sig-space"></div></td>
            <td><div class="a4-sig-space"></div></td>
            <td><div class="a4-sig-space"></div></td>
            <td>${renderSignatureImg(signatureDataUrl)}</td>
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

  // Tab 4: GIẤY ĐỀ NGHỊ TẠM ỨNG (3 cột ký theo đúng mẫu: Kế toán | Thủ quỹ | Người đề nghị)
  function renderAdvanceRequestHtml(form, signatureDataUrl) {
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
          <div class="a4-row">Số tiền (bằng số): <span class="a4-val a4-bold">${esc(amountNum ? `${amountNum} ${currency}` : '')}</span> &nbsp;&nbsp;Bằng chữ: <span class="a4-val a4-italic">${esc(amountWords)}</span></div>
        </div>
        <div class="a4-date-line">${formatDateLine(form, false)}</div>
        <table class="a4-sign-table cols-3">
          <tr>
            <th>Kế toán</th>
            <th>Thủ quỹ</th>
            <th>Người đề nghị</th>
          </tr>
          <tr>
            <td><div class="a4-sig-space"></div></td>
            <td><div class="a4-sig-space"></div></td>
            <td>${renderSignatureImg(signatureDataUrl)}</td>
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

  function renderSingleForm(tabId, form, signatureDataUrl) {
    if (tabId === 'tab3') return renderTravelReceiptHtml(form, signatureDataUrl);
    if (tabId === 'tab4') return renderAdvanceRequestHtml(form, signatureDataUrl);
    return renderPaymentProposalHtml(form, signatureDataUrl);
  }

  // Render Attachment Pages (Always on separate A4 pages!)
  // 1 file -> full A4 (or half A4 if form.singleAttHalf)
  // 2 files -> 2 halves of A4
  // 3+ files -> 3x3 bordered table (9 cells/page, labeled "Chứng từ 1", "Chứng từ 2", ...)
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

    // 3+ files: 3x3 grid pages (9 cells per A4 page)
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

  // Render full batch of forms + attachment pages
  function renderDocumentPagesHtml(tabId, formsList, layoutMode = 'two', signatureDataUrl = '', attachments = [], singleHalf = false) {
    const pages = [];
    const perPage = layoutMode === 'one' ? 1 : 2;
    for (let i = 0; i < formsList.length; i += perPage) {
      const slice = formsList.slice(i, i + perPage);
      const inner = slice.map((f, idx) => `
        <div class="a4-slot ${perPage === 2 ? 'slot-half' : 'slot-full'} ${idx === 1 ? 'slot-second' : ''}">
          ${renderSingleForm(tabId, f, signatureDataUrl)}
        </div>
      `).join(perPage === 2 && slice.length === 2 ? '<div class="a4-cut-line"></div>' : '');
      pages.push(`<div class="a4-page ${perPage === 2 ? 'mode-two' : 'mode-one'}">${inner}</div>`);
    }
    const attHtml = renderAttachmentPagesHtml(attachments, singleHalf);
    return pages.join('') + attHtml;
  }

  // Tab 5: Lịch công tác A4 Landscape preview/export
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
    getUnitLines,
    getUnitShortName,
    renderDocumentPagesHtml,
    renderAttachmentPagesHtml,
    renderWorkScheduleHtml
  };
})();
