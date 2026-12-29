window.DocExporter = (() => {
  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 800);
  }

  function safeFilename(base, ext) {
    const clean = String(base || 'Hồ sơ quyết toán')
      .replace(/[\/\\:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
    return `${clean || 'Hồ sơ quyết toán'}.${ext}`;
  }

  function getImageDimensions(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.width || 800, h: img.height || 600 });
      img.onerror = () => resolve({ w: 800, h: 600 });
      img.src = dataUrl;
    });
  }

  function fitBox(origW, origH, maxW, maxH) {
    const ratio = Math.min(maxW / (origW || 1), maxH / (origH || 1));
    return {
      width: Math.max(20, Math.round(origW * ratio)),
      height: Math.max(20, Math.round(origH * ratio))
    };
  }

  function waitImagesLoaded(container) {
    const imgs = Array.from(container.querySelectorAll('img'));
    return Promise.all(imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((res) => {
        img.onload = res;
        img.onerror = res;
        setTimeout(res, 2500);
      });
    }));
  }

  // ==================== 1. EXPORT PDF (.pdf) — V3.4 CHỤP TRỰC TIẾP TỪNG TRANG A4 TẠI (0,0) KHÔNG BAO GIỜ BỊ TRẮNG ====================
  async function renderPagesHtmlToPdf(html, fileNameBase, orientation = 'portrait') {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    const h2c = window.html2canvas;

    // Tạo lớp phủ chờ ở trên cùng và vùng dựng A4 thực tế nằm ngay tọa độ (0,0) phía sau lớp phủ (KHÔNG left:-99999px!)
    const overlay = document.createElement('div');
    overlay.className = 'pdf-progress-overlay';
    overlay.innerHTML = `<div class="pdf-progress-card"><div class="pdf-spinner"></div><div id="pdfProgLabel">Đang tạo file PDF chuẩn A4...</div></div>`;

    const holder = document.createElement('div');
    holder.className = `pdf-export-mount-live ${orientation === 'landscape' ? 'landscape-mount' : ''}`;
    holder.innerHTML = html;

    document.body.appendChild(holder);
    document.body.appendChild(overlay);

    try {
      await waitImagesLoaded(holder);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const pages = Array.from(holder.querySelectorAll('.a4-page'));
      const filename = safeFilename(fileNameBase, 'pdf');

      if (h2c && jsPDFCtor && pages.length > 0) {
        const pageW = orientation === 'landscape' ? 297 : 210;
        const pageH = orientation === 'landscape' ? 210 : 297;
        const pdf = new jsPDFCtor({ orientation, unit: 'mm', format: 'a4', compress: true });
        const lbl = overlay.querySelector('#pdfProgLabel');

        for (let i = 0; i < pages.length; i++) {
          if (lbl) lbl.textContent = `Đang xuất PDF trang ${i + 1}/${pages.length}...`;
          const pgEl = pages[i];
          const canvas = await h2c(pgEl, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: '#ffffff',
            scrollX: 0,
            scrollY: 0,
            windowWidth: Math.max(pgEl.scrollWidth, pgEl.offsetWidth, 820),
            windowHeight: Math.max(pgEl.scrollHeight, pgEl.offsetHeight, 1140)
          });

          const imgData = canvas.toDataURL('image/jpeg', 0.96);
          if (i > 0) pdf.addPage('a4', orientation);

          // Fit canvas tỉ lệ chuẩn vào tờ A4 (tránh bị cắt mép nếu 1 trang quá cao)
          const canvasRatio = canvas.height / (canvas.width || 1);
          let drawW = pageW;
          let drawH = drawW * canvasRatio;
          if (drawH > pageH) {
            drawH = pageH;
            drawW = drawH / canvasRatio;
          }
          const offsetX = Math.max(0, (pageW - drawW) / 2);
          pdf.addImage(imgData, 'JPEG', offsetX, 0, drawW, drawH, undefined, 'FAST');
        }
        pdf.save(filename);
      } else if (window.html2pdf) {
        const opt = {
          margin: 0,
          filename,
          image: { type: 'jpeg', quality: 0.96 },
          html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
          jsPDF: { unit: 'mm', format: 'a4', orientation },
          pagebreak: { mode: ['css', 'legacy'] }
        };
        await window.html2pdf().set(opt).from(holder).save();
      } else {
        throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
      }
    } finally {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (holder.parentNode) holder.parentNode.removeChild(holder);
    }
  }

  async function exportFormsToPdf(tabId, formsList, layoutMode, signatureDataUrl, attachments, singleHalf, fileNameBase) {
    const html = window.DocTemplates.renderDocumentPagesHtml(
      tabId, formsList, layoutMode, signatureDataUrl, attachments, singleHalf, false
    );
    await renderPagesHtmlToPdf(html, fileNameBase, 'portrait');
  }

  async function exportScheduleToPdf(month, year, rows, fileNameBase) {
    const html = window.DocTemplates.renderWorkScheduleHtml(month, year, rows);
    await renderPagesHtmlToPdf(html, fileNameBase, 'landscape');
  }

  // ==================== 2. EXPORT WORD (.docx) — V3.4: 2 BIỂU MẪU + ĐƯỜNG KẺ CHIA ĐÔI GỌN TRONG ĐÚNG 1 TRANG A4 ====================
  async function exportFormsToDocx(tabId, formsList, layoutMode, signatureDataUrl, attachments, singleHalf, fileNameBase) {
    if (!window.docx) {
      throw new Error('Thư viện xuất Word (.docx) chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    }
    const {
      Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      WidthType, AlignmentType, BorderStyle, ImageRun, PageBreak, VerticalAlign, HeightRule
    } = window.docx;

    const U = window.AppUtils;
    const FONT = 'Times New Roman';
    const SIZE = 24;
    const NO_BORDERS = {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
    };
    const THIN_BORDERS = {
      top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 6, color: '000000' }
    };

    async function prepareSigRun(dataUrl) {
      if (!dataUrl) return null;
      const bytes = U.dataUrlToUint8Array(dataUrl);
      const dims = await getImageDimensions(dataUrl);
      const fit = fitBox(dims.w, dims.h, 122, 62);
      return new ImageRun({ data: bytes, transformation: fit });
    }

    function buildReasonDetailDocxTable(tbl) {
      if (!U.isReasonTableActive(tbl)) return null;
      const cols = tbl.columns || ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'];
      const costIdx = U.getReasonTableCostColIndex(cols);
      const widths = window.DocTemplates.getReasonTableColumnWidths(cols, costIdx);
      const activeRows = (tbl.rows || []).filter((r) =>
        Array.isArray(r) && r.some((cell, ci) => ci > 0 && String(cell || '').trim() !== '')
      );
      if (activeRows.length === 0) return null;

      const totalStr = U.formatNumberVN(U.computeReasonTableTotal(tbl)) || '0';
      const rows = [];

      // Header row
      rows.push(new TableRow({
        tableHeader: true,
        children: cols.map((h, ci) => new TableCell({
          width: { size: widths[ci], type: WidthType.PERCENTAGE },
          borders: THIN_BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 45, bottom: 45, left: 70, right: 70 },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 15, after: 15 },
            children: [new TextRun({ text: String(h || ''), bold: true, font: FONT, size: 22 })]
          })]
        }))
      }));

      // Data rows: TT & Chi phí centered; Nội dung & all other columns justified (BOTH)
      activeRows.forEach((row, ri) => {
        rows.push(new TableRow({
          children: cols.map((_, ci) => {
            const rawVal = ci === 0 ? String(ri + 1) : (row[ci] || '');
            const val = ci === costIdx && rawVal ? U.formatNumberVN(rawVal) : rawVal;
            const align = (ci === 0 || ci === costIdx) ? AlignmentType.CENTER : AlignmentType.BOTH;
            const lines = String(val || '').split(/\r?\n/);
            return new TableCell({
              width: { size: widths[ci], type: WidthType.PERCENTAGE },
              borders: THIN_BORDERS,
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 35, bottom: 35, left: 70, right: 70 },
              children: lines.map((ln) => new Paragraph({
                alignment: align,
                spacing: { before: 15, after: 15 },
                children: [new TextRun({ text: ln, font: FONT, size: 22 })]
              }))
            });
          })
        }));
      });

      // Footer Tổng cộng row
      const footCells = [];
      if (costIdx >= 1) {
        const spanPct = widths.slice(0, costIdx).reduce((a, b) => a + b, 0);
        footCells.push(new TableCell({
          columnSpan: costIdx,
          width: { size: spanPct, type: WidthType.PERCENTAGE },
          borders: THIN_BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 40, bottom: 40, left: 70, right: 70 },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: 'Tổng cộng', bold: true, font: FONT, size: 22 })]
          })]
        }));
        footCells.push(new TableCell({
          width: { size: widths[costIdx], type: WidthType.PERCENTAGE },
          borders: THIN_BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 40, bottom: 40, left: 70, right: 70 },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: totalStr, bold: true, font: FONT, size: 22 })]
          })]
        }));
        for (let c = costIdx + 1; c < cols.length; c++) {
          footCells.push(new TableCell({
            width: { size: widths[c], type: WidthType.PERCENTAGE },
            borders: THIN_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [new TextRun({ text: '', font: FONT, size: 22 })] })]
          }));
        }
      } else {
        footCells.push(new TableCell({
          columnSpan: cols.length,
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: THIN_BORDERS,
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: `Tổng cộng: ${totalStr}`, bold: true, font: FONT, size: 22 })]
          })]
        }));
      }
      rows.push(new TableRow({ children: footCells }));

      return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows
      });
    }

    async function buildFormBlocks(form) {
      const blocks = [];
      const unitLines = window.DocTemplates.getUnitLines(form);
      const amountNum = U.formatNumberVN(form.amount);
      const currency = form.currency || 'VNĐ';
      const amountWords = U.numberToVietnameseWords(form.amount, currency);
      const directorTitle = form.directorRole || 'Giám đốc';

      let titleLines = ['GIẤY ĐỀ XUẤT THANH TOÁN'];
      if (tabId === 'tab3') titleLines = ['GIẤY BIÊN NHẬN', 'NHẬN TIỀN CÔNG TÁC PHÍ'];
      else if (tabId === 'tab4') titleLines = ['GIẤY ĐỀ NGHỊ TẠM ỨNG'];

      blocks.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { ...NO_BORDERS, insideHorizontal: NO_BORDERS.top, insideVertical: NO_BORDERS.top },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 56, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: unitLines.map((line) => new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 15 },
                  children: [new TextRun({ text: line.toUpperCase(), bold: true, font: FONT, size: 20 })]
                }))
              }),
              new TableCell({
                width: { size: 44, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                verticalAlign: VerticalAlign.CENTER,
                children: titleLines.map((tLine) => new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 20 },
                  children: [new TextRun({ text: tLine, bold: true, font: FONT, size: 28 })]
                }))
              })
            ]
          })
        ]
      }));

      const makeLine = (label, value, extraRuns = []) => new Paragraph({
        spacing: { before: 55, after: 30 },
        children: [
          new TextRun({ text: label, font: FONT, size: SIZE }),
          new TextRun({ text: value || '', font: FONT, size: SIZE }),
          ...extraRuns
        ]
      });

      const pushReasonBlocksToDocx = (labelPrefix) => {
        const segments = U.parseReasonSegments(form);
        if (!segments.length) {
          blocks.push(new Paragraph({
            alignment: AlignmentType.BOTH,
            spacing: { before: 55, after: 30 },
            children: [new TextRun({ text: labelPrefix, font: FONT, size: SIZE })]
          }));
          return;
        }
        let labelDone = false;
        segments.forEach((seg) => {
          if (seg.type === 'text') {
            seg.lines.forEach((lineText) => {
              if (!labelDone) {
                labelDone = true;
                blocks.push(new Paragraph({
                  alignment: AlignmentType.BOTH,
                  spacing: { before: 55, after: 28 },
                  children: [
                    new TextRun({ text: `${labelPrefix} `, font: FONT, size: SIZE }),
                    new TextRun({ text: lineText || '', font: FONT, size: SIZE })
                  ]
                }));
              } else {
                blocks.push(new Paragraph({
                  alignment: AlignmentType.BOTH,
                  spacing: { before: 28, after: 28 },
                  children: [new TextRun({ text: lineText || ' ', font: FONT, size: SIZE })]
                }));
              }
            });
          } else if (seg.type === 'table') {
            if (!labelDone) {
              labelDone = true;
              blocks.push(new Paragraph({
                alignment: AlignmentType.BOTH,
                spacing: { before: 55, after: 35 },
                children: [new TextRun({ text: labelPrefix, font: FONT, size: SIZE })]
              }));
            }
            const tObj = buildReasonDetailDocxTable(seg.table);
            if (tObj) blocks.push(tObj);
          }
        });
      };

      if (tabId === 'tab3') {
        const timeText = form.tripMode === 'single'
          ? `Ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'}`
          : `Từ ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'} đến hết ngày ${form.toDay || '...'} tháng ${form.toMonth || '...'} năm ${form.toYear || '...'}`;
        blocks.push(makeLine('Họ và tên người nhận: ', form.fullName));
        blocks.push(makeLine('Chức danh: ', form.position || 'Chuyên viên đào tạo'));
        blocks.push(makeLine('Nơi đến: ', form.destination));
        pushReasonBlocksToDocx('Lý do đi công tác:');
        blocks.push(makeLine('Thời gian: ', timeText));
        blocks.push(new Paragraph({
          spacing: { before: 55, after: 30 },
          children: [
            new TextRun({ text: 'Số tiền (bằng số): ', font: FONT, size: SIZE }),
            new TextRun({ text: amountNum ? `${amountNum} ${currency}` : '', bold: true, font: FONT, size: SIZE })
          ]
        }));
        blocks.push(new Paragraph({
          spacing: { before: 45, after: 30 },
          children: [
            new TextRun({ text: 'Bằng chữ: ', font: FONT, size: SIZE }),
            new TextRun({ text: amountWords, font: FONT, size: SIZE })
          ]
        }));
      } else if (tabId === 'tab4') {
        blocks.push(makeLine('Họ và tên: ', form.fullName));
        pushReasonBlocksToDocx('Lý do tạm ứng:');
        blocks.push(new Paragraph({
          spacing: { before: 65, after: 30 },
          children: [
            new TextRun({ text: 'Số tiền (bằng số): ', font: FONT, size: SIZE }),
            new TextRun({ text: amountNum ? `${amountNum} ${currency}` : '', bold: true, font: FONT, size: SIZE }),
            new TextRun({ text: '   Bằng chữ: ', font: FONT, size: SIZE }),
            new TextRun({ text: amountWords, font: FONT, size: SIZE })
          ]
        }));
      } else {
        blocks.push(makeLine('Họ và tên: ', form.fullName));
        blocks.push(makeLine('Chức vụ: ', form.position || 'Chuyên viên đào tạo'));
        pushReasonBlocksToDocx('Lý do thanh toán:');
        blocks.push(new Paragraph({
          spacing: { before: 65, after: 30 },
          children: [
            new TextRun({ text: 'Số tiền (Bằng số): ', font: FONT, size: SIZE }),
            new TextRun({ text: amountNum ? `${amountNum} ${currency}` : '', bold: true, font: FONT, size: SIZE }),
            new TextRun({ text: '   Bằng chữ: ', font: FONT, size: SIZE }),
            new TextRun({ text: amountWords, font: FONT, size: SIZE })
          ]
        }));
      }

      const dateStr = tabId === 'tab3'
        ? `Hà Nội, ngày ${form.dateDay || '......'} tháng ${form.dateMonth || '......'} năm ${form.dateYear || '20......'}`
        : `Ngày ${form.dateDay || '......'} tháng ${form.dateMonth || '......'} năm ${form.dateYear || '20......'}`;
      blocks.push(new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { before: 70, after: 55 },
        children: [new TextRun({ text: dateStr, italics: true, font: FONT, size: SIZE })]
      }));

      const cols = tabId === 'tab4'
        ? [
            { key: 'accountant', title: 'Kế toán', name: form.signerAccountant || '' },
            { key: 'treasurer', title: 'Thủ quỹ', name: form.signerTreasurer || '' },
            { key: 'proposer', title: 'Người đề nghị', name: form.signerProposer || form.fullName || '' }
          ]
        : [
            { key: 'director', title: directorTitle, name: form.signerDirector || '' },
            { key: 'accountant', title: 'Kế toán', name: form.signerAccountant || '' },
            { key: 'treasurer', title: 'Thủ quỹ', name: form.signerTreasurer || '' },
            { key: 'proposer', title: tabId === 'tab3' ? 'Người nhận' : 'Người đề nghị', name: form.signerProposer || form.fullName || '' }
          ];

      const colPct = Math.floor(100 / cols.length);
      const sigCells = [];
      for (const c of cols) {
        const sigDataUrl = window.DocTemplates.resolveSlotSignature(form, c.key, signatureDataUrl);
        const run = await prepareSigRun(sigDataUrl);
        sigCells.push(new TableCell({
          width: { size: colPct, type: WidthType.PERCENTAGE },
          borders: NO_BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          children: [
            run
              ? new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 20, after: 20 }, children: [run] })
              : new Paragraph({ spacing: { before: 460, after: 260 }, children: [new TextRun({ text: ' ', font: FONT, size: SIZE })] })
          ]
        }));
      }

      const signRows = [
        new TableRow({
          children: cols.map((c) => new TableCell({
            width: { size: colPct, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: c.title, bold: true, font: FONT, size: SIZE })]
            })]
          }))
        }),
        new TableRow({ children: sigCells })
      ];

      if (form.showSignerNames) {
        signRows.push(new TableRow({
          children: cols.map((c) => new TableCell({
            width: { size: colPct, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: c.name, bold: true, font: FONT, size: SIZE })]
            })]
          }))
        }));
      }

      blocks.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { ...NO_BORDERS, insideHorizontal: NO_BORDERS.top, insideVertical: NO_BORDERS.top },
        rows: signRows
      }));

      return blocks;
    }

    const children = [];
    const pageGroups = window.DocTemplates.buildFormPageGroups(tabId, formsList, layoutMode);
    // V3.4 FIX: Khổ A4 = 16838 twips, trừ lề trên/dưới (520*2 = 1040) còn 15798 twips.
    // Hàng 1 đặt ATLEAST 7420 twips (~50% vùng in) có đường kẻ nét đứt dưới cùng; Hàng 2 để chiều cao tự nhiên (KHÔNG ép chiều cao dư) -> 2 biểu mẫu nằm gọn trên ĐÚNG 1 TRANG A4!
    const TOP_HALF_TWIPS = 7420;
    const DASHED_CENTER_BORDER = { style: BorderStyle.DASHED, size: 8, color: '64748B' };

    for (let gIdx = 0; gIdx < pageGroups.length; gIdx++) {
      const grp = pageGroups[gIdx];
      if (gIdx > 0) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }

      if (grp.mode === 'two' && grp.forms.length === 2) {
        const blocksTop = await buildFormBlocks(grp.forms[0]);
        const blocksBot = await buildFormBlocks(grp.forms[1]);
        children.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: { ...NO_BORDERS, insideHorizontal: DASHED_CENTER_BORDER, insideVertical: NO_BORDERS.top },
          rows: [
            new TableRow({
              cantSplit: true,
              height: { value: TOP_HALF_TWIPS, rule: HeightRule.ATLEAST },
              children: [
                new TableCell({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  borders: { ...NO_BORDERS, bottom: DASHED_CENTER_BORDER },
                  verticalAlign: VerticalAlign.TOP,
                  margins: { top: 0, bottom: 140, left: 0, right: 0 },
                  children: blocksTop
                })
              ]
            }),
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  width: { size: 100, type: WidthType.PERCENTAGE },
                  borders: { ...NO_BORDERS, top: DASHED_CENTER_BORDER },
                  verticalAlign: VerticalAlign.TOP,
                  margins: { top: 200, bottom: 0, left: 0, right: 0 },
                  children: blocksBot
                })
              ]
            })
          ]
        }));
      } else {
        const blocks = await buildFormBlocks(grp.forms[0]);
        children.push(...blocks);
      }
    }

    if (attachments && attachments.length > 0) {
      const count = attachments.length;
      if (count === 1) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
        const att = attachments[0];
        const bytes = U.dataUrlToUint8Array(att.dataUrl);
        const dims = await getImageDimensions(att.dataUrl);
        const fit = fitBox(dims.w, dims.h, 580, singleHalf ? 380 : 820);
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data: bytes, transformation: fit })]
        }));
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 100 },
          children: [new TextRun({ text: 'Chứng từ 1', font: FONT, size: SIZE })]
        }));
      } else if (count === 2) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
        for (let idx = 0; idx < 2; idx++) {
          const att = attachments[idx];
          const bytes = U.dataUrlToUint8Array(att.dataUrl);
          const dims = await getImageDimensions(att.dataUrl);
          const fit = fitBox(dims.w, dims.h, 560, 380);
          children.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: idx === 1 ? 180 : 0 },
            children: [new ImageRun({ data: bytes, transformation: fit })]
          }));
          children.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 80 },
            children: [new TextRun({ text: `Chứng từ ${idx + 1}`, font: FONT, size: SIZE })]
          }));
        }
      } else {
        const totalPages = Math.ceil(count / 9);
        for (let p = 0; p < totalPages; p++) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
          const tableRows = [];
          for (let r = 0; r < 3; r++) {
            const cells = [];
            for (let c = 0; c < 3; c++) {
              const idx = p * 9 + r * 3 + c;
              const att = attachments[idx];
              const cellChildren = [];
              if (att) {
                const bytes = U.dataUrlToUint8Array(att.dataUrl);
                const dims = await getImageDimensions(att.dataUrl);
                const fit = fitBox(dims.w, dims.h, 175, 225);
                cellChildren.push(new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 40, after: 40 },
                  children: [new ImageRun({ data: bytes, transformation: fit })]
                }));
              } else {
                cellChildren.push(new Paragraph({ spacing: { before: 1800 }, children: [new TextRun({ text: ' ' })] }));
              }
              cellChildren.push(new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 40, after: 40 },
                children: [new TextRun({ text: `Chứng từ ${idx + 1}`, font: FONT, size: 22 })]
              }));
              cells.push(new TableCell({
                width: { size: 33.33, type: WidthType.PERCENTAGE },
                borders: THIN_BORDERS,
                verticalAlign: VerticalAlign.BOTTOM,
                children: cellChildren
              }));
            }
            tableRows.push(new TableRow({ children: cells }));
          }
          children.push(new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: tableRows
          }));
        }
      }
    }

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 520, bottom: 520, left: 820, right: 820 }
          }
        },
        children
      }]
    });

    const blob = await Packer.toBlob(doc);
    triggerDownload(blob, safeFilename(fileNameBase, 'docx'));
  }

  async function exportScheduleToDocx(month, year, rows, fileNameBase) {
    if (!window.docx) throw new Error('Thư viện xuất Word chưa sẵn sàng.');
    const {
      Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      WidthType, AlignmentType, BorderStyle, PageOrientation, VerticalAlign
    } = window.docx;

    const FONT = 'Times New Roman';
    const BORDERS = {
      top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
      right: { style: BorderStyle.SINGLE, size: 6, color: '000000' }
    };
    const headers = ['TT', 'Ngày', 'Thứ', 'Đơn vị công tác', 'Tên giảng viên', 'Nội dung giảng dạy', 'Pháp nhân đại diện', 'Công tác phí', 'Ghi chú'];
    const widths = [4, 6, 6, 18, 16, 24, 9, 9, 8];

    const tableRows = [
      new TableRow({
        tableHeader: true,
        children: headers.map((h, i) => new TableCell({
          width: { size: widths[i], type: WidthType.PERCENTAGE },
          borders: BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: h, bold: true, font: FONT, size: 22 })]
          })]
        }))
      })
    ];

    (rows.length ? rows : [{}]).forEach((r, idx) => {
      const vals = [
        String(idx + 1), r.day || '', r.weekday || '', r.unit || '',
        r.lecturer || '', r.content || '', r.legalEntity || '', r.allowance || '', r.note || ''
      ];
      const aligns = [
        AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER,
        AlignmentType.BOTH, AlignmentType.BOTH, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.LEFT
      ];
      tableRows.push(new TableRow({
        children: vals.map((v, i) => new TableCell({
          width: { size: widths[i], type: WidthType.PERCENTAGE },
          borders: BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({
            alignment: aligns[i],
            spacing: { before: 40, after: 40 },
            children: [new TextRun({ text: v, font: FONT, size: 22 })]
          })]
        }))
      }));
    });

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: { width: 16838, height: 11906, orientation: PageOrientation.LANDSCAPE },
            margin: { top: 720, bottom: 720, left: 720, right: 720 }
          }
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [new TextRun({ text: `LỊCH CÔNG TÁC THÁNG ${String(month).padStart(2, '0')}/${year}`, bold: true, font: FONT, size: 28 })]
          }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows })
        ]
      }]
    });

    const blob = await Packer.toBlob(doc);
    triggerDownload(blob, safeFilename(fileNameBase, 'docx'));
  }

  // ==================== 3. EXPORT EXCEL (.xlsx) — V3.4 TỰ MỞ RỘNG HÀNG KHI NHIỀU CHỮ + BẢNG CHI TIẾT + CHIA ĐÔI A4 ====================
  function calcExcelRowHeight(text, colChars, linePt = 18.5, padPt = 10) {
    const s = String(text || '').trim();
    if (!s) return Math.max(22, linePt + padPt * 0.6);
    const safeCap = Math.max(8, Math.floor(colChars * 0.78));
    const totalLines = s.split(/\r?\n/).reduce((sum, seg) => {
      return sum + Math.max(1, Math.ceil(seg.length / safeCap));
    }, 0);
    return Math.max(23, Math.ceil(totalLines * linePt + padPt));
  }

  function excelColLetter(n) {
    let s = '';
    let idx = n;
    while (idx > 0) {
      const m = (idx - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      idx = Math.floor((idx - 1) / 26);
    }
    return s;
  }

  async function exportFormsToXlsx(tabId, formsList, layoutMode, signatureDataUrl, attachments, fileNameBase) {
    if (!window.ExcelJS) throw new Error('Thư viện xuất Excel (.xlsx) chưa sẵn sàng.');
    const U = window.AppUtils;
    const wb = new window.ExcelJS.Workbook();
    const ws = wb.addWorksheet('Biểu mẫu', {
      pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });

    // Kiểm tra số cột lớn nhất trên tất cả các bảng chi tiết (1, 2, 3, 4...)
    let maxCols = 4;
    formsList.forEach((f) => {
      U.getActiveReasonTables(f).forEach((t) => {
        if (t.columns && t.columns.length > maxCols) maxCols = t.columns.length;
      });
    });
    const colWidths = maxCols === 4
      ? [15, 33, 21, 23]
      : Array.from({ length: maxCols }, (_, i) => (i === 0 ? 12 : (i === 1 ? 30 : 18)));
    ws.columns = colWidths.map((w) => ({ width: w }));
    const totalSheetChars = colWidths.reduce((a, b) => a + b, 0);
    const lastColLetter = excelColLetter(maxCols);

    let rowIdx = 1;
    const fontBase = { name: 'Times New Roman', size: 12 };
    const thinBorder = {
      top: { style: 'thin' }, bottom: { style: 'thin' },
      left: { style: 'thin' }, right: { style: 'thin' }
    };
    const pageGroups = window.DocTemplates.buildFormPageGroups(tabId, formsList, layoutMode);

    function renderFormIntoSheet(form) {
      const startRow = rowIdx;
      let usedHeightPt = 0;

      const unitLines = window.DocTemplates.getUnitLines(form);
      const amountNum = U.formatNumberVN(form.amount);
      const currency = form.currency || 'VNĐ';
      const amountWords = U.numberToVietnameseWords(form.amount, currency);
      const docTitle = tabId === 'tab3'
        ? 'GIẤY BIÊN NHẬN\nNHẬN TIỀN CÔNG TÁC PHÍ'
        : (tabId === 'tab4' ? 'GIẤY ĐỀ NGHỊ TẠM ỨNG' : 'GIẤY ĐỀ XUẤT THANH TOÁN');

      ws.mergeCells(`A${rowIdx}:B${rowIdx + 2}`);
      ws.getCell(`A${rowIdx}`).value = unitLines.join('\n').toUpperCase();
      ws.getCell(`A${rowIdx}`).font = { ...fontBase, bold: true, size: 10.5 };
      ws.getCell(`A${rowIdx}`).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };

      ws.mergeCells(`C${rowIdx}:${lastColLetter}${rowIdx + 2}`);
      ws.getCell(`C${rowIdx}`).value = docTitle;
      ws.getCell(`C${rowIdx}`).font = { ...fontBase, bold: true, size: 14 };
      ws.getCell(`C${rowIdx}`).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      ws.getRow(rowIdx).height = 20;
      ws.getRow(rowIdx + 1).height = 20;
      ws.getRow(rowIdx + 2).height = 20;
      ws.getRow(rowIdx + 3).height = 10;
      usedHeightPt += 70;
      rowIdx += 4;

      const addMergedRow = (text, bold = false, italic = false, hAlign = 'left') => {
        ws.mergeCells(`A${rowIdx}:${lastColLetter}${rowIdx}`);
        const cell = ws.getCell(`A${rowIdx}`);
        cell.value = text;
        cell.font = { ...fontBase, bold, italic };
        cell.alignment = { horizontal: hAlign, vertical: 'middle', wrapText: true };
        const rh = calcExcelRowHeight(text, totalSheetChars, 18.5, 10);
        ws.getRow(rowIdx).height = rh;
        usedHeightPt += rh;
        rowIdx++;
      };

      const renderReasonDetailExcelTable = (tbl) => {
        if (!U.isReasonTableActive(tbl)) return;
        const cols = tbl.columns || ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'];
        const costIdx = U.getReasonTableCostColIndex(cols);
        const activeRows = (tbl.rows || []).filter((r) =>
          Array.isArray(r) && r.some((cell, ci) => ci > 0 && String(cell || '').trim() !== '')
        );
        if (activeRows.length === 0) return;

        const hasTrailingSpan = cols.length < maxCols;
        const lastColSpanWidth = hasTrailingSpan
          ? colWidths.slice(cols.length - 1).reduce((a, b) => a + b, 0)
          : (colWidths[cols.length - 1] || 18);

        // Header row
        let headMaxH = 24;
        cols.forEach((h, ci) => {
          const isLastCol = ci === cols.length - 1;
          if (isLastCol && hasTrailingSpan) {
            ws.mergeCells(`${excelColLetter(ci + 1)}${rowIdx}:${lastColLetter}${rowIdx}`);
          }
          const c = ws.getCell(`${excelColLetter(ci + 1)}${rowIdx}`);
          c.value = String(h || '');
          c.font = { ...fontBase, bold: true, size: 11.5 };
          c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
          c.border = thinBorder;
          if (isLastCol && hasTrailingSpan) {
            for (let sc = ci + 1; sc < maxCols; sc++) {
              const scCell = ws.getCell(`${excelColLetter(sc + 1)}${rowIdx}`);
              scCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
              scCell.border = thinBorder;
            }
          }
          const rh = calcExcelRowHeight(h, isLastCol ? lastColSpanWidth : (colWidths[ci] || 18), 17, 8);
          if (rh > headMaxH) headMaxH = rh;
        });
        ws.getRow(rowIdx).height = headMaxH;
        usedHeightPt += headMaxH;
        rowIdx++;

        // Data rows: TT & Chi phí centered; Nội dung & all other columns justified + auto-expanded row height!
        activeRows.forEach((row, ri) => {
          let rowMaxH = 23;
          cols.forEach((_, ci) => {
            const isLastCol = ci === cols.length - 1;
            if (isLastCol && hasTrailingSpan) {
              ws.mergeCells(`${excelColLetter(ci + 1)}${rowIdx}:${lastColLetter}${rowIdx}`);
            }
            const rawVal = ci === 0 ? String(ri + 1) : (row[ci] || '');
            const val = ci === costIdx && rawVal ? U.formatNumberVN(rawVal) : rawVal;
            const c = ws.getCell(`${excelColLetter(ci + 1)}${rowIdx}`);
            c.value = val;
            c.font = { ...fontBase, size: 11.5 };
            c.alignment = {
              horizontal: (ci === 0 || ci === costIdx) ? 'center' : 'justify',
              vertical: 'middle',
              wrapText: true
            };
            c.border = thinBorder;
            if (isLastCol && hasTrailingSpan) {
              for (let sc = ci + 1; sc < maxCols; sc++) {
                ws.getCell(`${excelColLetter(sc + 1)}${rowIdx}`).border = thinBorder;
              }
            }
            const rh = calcExcelRowHeight(val, isLastCol ? lastColSpanWidth : (colWidths[ci] || 18), 17.5, 10);
            if (rh > rowMaxH) rowMaxH = rh;
          });
          ws.getRow(rowIdx).height = rowMaxH;
          usedHeightPt += rowMaxH;
          rowIdx++;
        });

        // Tổng cộng row
        const totalStr = U.formatNumberVN(U.computeReasonTableTotal(tbl)) || '0';
        if (costIdx >= 1) {
          ws.mergeCells(`A${rowIdx}:${excelColLetter(costIdx)}${rowIdx}`);
          const lblCell = ws.getCell(`A${rowIdx}`);
          lblCell.value = 'Tổng cộng';
          lblCell.font = { ...fontBase, bold: true, size: 11.5 };
          lblCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          const totIsLast = costIdx === cols.length - 1;
          if (totIsLast && hasTrailingSpan) {
            ws.mergeCells(`${excelColLetter(costIdx + 1)}${rowIdx}:${lastColLetter}${rowIdx}`);
          } else if (hasTrailingSpan && cols.length > costIdx + 1) {
            ws.mergeCells(`${excelColLetter(cols.length)}${rowIdx}:${lastColLetter}${rowIdx}`);
          }
          const totCell = ws.getCell(`${excelColLetter(costIdx + 1)}${rowIdx}`);
          totCell.value = totalStr;
          totCell.font = { ...fontBase, bold: true, size: 11.5 };
          totCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          for (let ci = 0; ci < maxCols; ci++) {
            ws.getCell(`${excelColLetter(ci + 1)}${rowIdx}`).border = thinBorder;
          }
        } else {
          ws.mergeCells(`A${rowIdx}:${lastColLetter}${rowIdx}`);
          const c = ws.getCell(`A${rowIdx}`);
          c.value = `Tổng cộng: ${totalStr}`;
          c.font = { ...fontBase, bold: true, size: 11.5 };
          c.alignment = { horizontal: 'center', vertical: 'middle' };
          for (let ci = 0; ci < maxCols; ci++) {
            ws.getCell(`${excelColLetter(ci + 1)}${rowIdx}`).border = thinBorder;
          }
        }
        ws.getRow(rowIdx).height = 24;
        usedHeightPt += 24;
        rowIdx++;

        ws.getRow(rowIdx).height = 6;
        usedHeightPt += 6;
        rowIdx++;
      };

      const renderReasonSegmentsToExcel = (labelPrefix) => {
        const segments = U.parseReasonSegments(form);
        if (!segments.length) {
          addMergedRow(labelPrefix, false, false, 'justify');
          return;
        }
        let labelDone = false;
        segments.forEach((seg) => {
          if (seg.type === 'text') {
            seg.lines.forEach((lineText) => {
              if (!labelDone) {
                labelDone = true;
                addMergedRow(`${labelPrefix} ${lineText || ''}`.trimEnd(), false, false, 'justify');
              } else {
                addMergedRow(lineText || '', false, false, 'justify');
              }
            });
          } else if (seg.type === 'table') {
            if (!labelDone) {
              labelDone = true;
              addMergedRow(labelPrefix, false, false, 'justify');
            }
            renderReasonDetailExcelTable(seg.table);
          }
        });
      };

      if (tabId === 'tab3') {
        const timeText = form.tripMode === 'single'
          ? `Ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'}`
          : `Từ ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'} đến hết ngày ${form.toDay || '...'} tháng ${form.toMonth || '...'} năm ${form.toYear || '...'}`;
        addMergedRow(`Họ và tên người nhận: ${form.fullName || ''}`);
        addMergedRow(`Chức danh: ${form.position || 'Chuyên viên đào tạo'}`);
        addMergedRow(`Nơi đến: ${form.destination || ''}`);
        renderReasonSegmentsToExcel('Lý do đi công tác:');
        addMergedRow(`Thời gian: ${timeText}`);
        addMergedRow(`Số tiền (bằng số): ${amountNum ? `${amountNum} ${currency}` : ''}`, true);
        addMergedRow(`Bằng chữ: ${amountWords}`, false, false);
      } else if (tabId === 'tab4') {
        addMergedRow(`Họ và tên: ${form.fullName || ''}`);
        renderReasonSegmentsToExcel('Lý do tạm ứng:');
        addMergedRow(`Số tiền (bằng số): ${amountNum ? `${amountNum} ${currency}` : ''}   Bằng chữ: ${amountWords}`);
      } else {
        addMergedRow(`Họ và tên: ${form.fullName || ''}`);
        addMergedRow(`Chức vụ: ${form.position || 'Chuyên viên đào tạo'}`);
        renderReasonSegmentsToExcel('Lý do thanh toán:');
        addMergedRow(`Số tiền (Bằng số): ${amountNum ? `${amountNum} ${currency}` : ''}   Bằng chữ: ${amountWords}`);
      }

      ws.getRow(rowIdx).height = 8;
      usedHeightPt += 8;
      rowIdx++;

      ws.mergeCells(`C${rowIdx}:${lastColLetter}${rowIdx}`);
      ws.getCell(`C${rowIdx}`).value = tabId === 'tab3'
        ? `Hà Nội, ngày ${form.dateDay || '...'} tháng ${form.dateMonth || '...'} năm ${form.dateYear || '...'}`
        : `Ngày ${form.dateDay || '...'} tháng ${form.dateMonth || '...'} năm ${form.dateYear || '...'}`;
      ws.getCell(`C${rowIdx}`).font = { ...fontBase, italic: true };
      ws.getCell(`C${rowIdx}`).alignment = { horizontal: 'center' };
      ws.getRow(rowIdx).height = 20;
      usedHeightPt += 20;
      rowIdx++;

      const sigSlots = tabId === 'tab4'
        ? [
            { key: 'accountant', colLetter: 'A', colNum: 0, title: 'Kế toán', name: form.signerAccountant || '' },
            { key: 'treasurer', colLetter: 'B', colNum: 1, title: 'Thủ quỹ', name: form.signerTreasurer || '' },
            { key: 'proposer', colLetter: lastColLetter, colNum: maxCols - 1, title: 'Người đề nghị', name: form.signerProposer || form.fullName || '' }
          ]
        : [
            { key: 'director', colLetter: 'A', colNum: 0, title: form.directorRole || 'Giám đốc', name: form.signerDirector || '' },
            { key: 'accountant', colLetter: 'B', colNum: 1, title: 'Kế toán', name: form.signerAccountant || '' },
            { key: 'treasurer', colLetter: 'C', colNum: 2, title: 'Thủ quỹ', name: form.signerTreasurer || '' },
            { key: 'proposer', colLetter: lastColLetter, colNum: maxCols - 1, title: tabId === 'tab3' ? 'Người nhận' : 'Người đề nghị', name: form.signerProposer || form.fullName || '' }
          ];

      ws.getRow(rowIdx).height = 20;
      usedHeightPt += 20;
      sigSlots.forEach((slot) => {
        ws.getCell(`${slot.colLetter}${rowIdx}`).value = slot.title;
        ws.getCell(`${slot.colLetter}${rowIdx}`).font = { ...fontBase, bold: true };
        ws.getCell(`${slot.colLetter}${rowIdx}`).alignment = { horizontal: 'center' };
        const sigDataUrl = window.DocTemplates.resolveSlotSignature(form, slot.key, signatureDataUrl);
        if (sigDataUrl) {
          const imgId = wb.addImage({ base64: sigDataUrl, extension: 'png' });
          const sigW = slot.colNum === 0 ? 104 : 118;
          ws.addImage(imgId, { tl: { col: slot.colNum + 0.08, row: rowIdx + 0.15 }, ext: { width: sigW, height: 60 } });
        }
      });

      for (let k = 1; k <= 4; k++) {
        ws.getRow(rowIdx + k).height = 17;
        usedHeightPt += 17;
      }
      rowIdx += 5;

      if (form.showSignerNames) {
        ws.getRow(rowIdx).height = 20;
        usedHeightPt += 20;
        sigSlots.forEach((slot) => {
          ws.getCell(`${slot.colLetter}${rowIdx}`).value = slot.name;
          ws.getCell(`${slot.colLetter}${rowIdx}`).font = { ...fontBase, bold: true };
          ws.getCell(`${slot.colLetter}${rowIdx}`).alignment = { horizontal: 'center' };
        });
        rowIdx++;
      }

      return { startRow, endRow: rowIdx - 1, usedHeightPt };
    }

    const HALF_A4_PT = 386;
    pageGroups.forEach((grp, gIdx) => {
      if (grp.mode === 'two' && grp.forms.length === 2) {
        const topMeta = renderFormIntoSheet(grp.forms[0]);
        const remainPt = Math.max(12, HALF_A4_PT - topMeta.usedHeightPt);
        ws.getRow(rowIdx).height = remainPt;
        const dashedBorder = { bottom: { style: 'dashed', color: { argb: 'FF64748B' } } };
        for (let ci = 1; ci <= maxCols; ci++) {
          ws.getCell(`${excelColLetter(ci)}${rowIdx}`).border = dashedBorder;
        }
        rowIdx++;
        ws.getRow(rowIdx).height = 14;
        rowIdx++;
        renderFormIntoSheet(grp.forms[1]);
      } else {
        renderFormIntoSheet(grp.forms[0]);
      }

      if (gIdx < pageGroups.length - 1) {
        ws.getRow(rowIdx - 1).addPageBreak();
      }
    });

    if (attachments && attachments.length > 0) {
      const wsAtt = wb.addWorksheet('Chứng từ đính kèm', {
        pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
      });
      wsAtt.columns = [{ width: 32 }, { width: 32 }, { width: 32 }];
      attachments.forEach((att, idx) => {
        const colIdx = attachments.length >= 3 ? (idx % 3) : 0;
        const blockRow = attachments.length >= 3 ? Math.floor(idx / 3) * 14 : idx * 18;
        const ext = (att.mime || '').includes('png') ? 'png' : 'jpeg';
        const imgId = wb.addImage({ base64: att.dataUrl, extension: ext });
        wsAtt.addImage(imgId, {
          tl: { col: colIdx + 0.1, row: blockRow + 0.3 },
          ext: attachments.length >= 3 ? { width: 190, height: 220 } : { width: 420, height: 300 }
        });
        const labelRow = blockRow + (attachments.length >= 3 ? 13 : 17);
        const colLetter = ['A', 'B', 'C'][colIdx];
        wsAtt.getCell(`${colLetter}${labelRow}`).value = `Chứng từ ${idx + 1}`;
        wsAtt.getCell(`${colLetter}${labelRow}`).font = { name: 'Times New Roman', size: 11, bold: true };
        wsAtt.getCell(`${colLetter}${labelRow}`).alignment = { horizontal: 'center' };
      });
    }

    const buf = await wb.xlsx.writeBuffer();
    triggerDownload(
      new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      safeFilename(fileNameBase, 'xlsx')
    );
  }

  async function exportScheduleToXlsx(month, year, rows, fileNameBase) {
    if (!window.ExcelJS) throw new Error('Thư viện xuất Excel chưa sẵn sàng.');
    const wb = new window.ExcelJS.Workbook();
    const ws = wb.addWorksheet(`Tháng ${String(month).padStart(2, '0')}-${year}`, {
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });
    const schedWidths = [6, 8, 8, 26, 24, 36, 14, 15, 18];
    ws.columns = schedWidths.map((w) => ({ width: w }));

    ws.mergeCells('A1:I1');
    ws.getCell('A1').value = `LỊCH CÔNG TÁC THÁNG ${String(month).padStart(2, '0')}/${year}`;
    ws.getCell('A1').font = { name: 'Times New Roman', size: 14, bold: true };
    ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 28;

    const headers = ['TT', 'Ngày', 'Thứ', 'Đơn vị công tác', 'Tên giảng viên', 'Nội dung giảng dạy', 'Pháp nhân đại diện', 'Công tác phí', 'Ghi chú'];
    const headerRow = ws.getRow(3);
    headerRow.height = 30;
    const thinBorder = {
      top: { style: 'thin' }, bottom: { style: 'thin' },
      left: { style: 'thin' }, right: { style: 'thin' }
    };
    headers.forEach((h, i) => {
      const c = headerRow.getCell(i + 1);
      c.value = h;
      c.font = { name: 'Times New Roman', size: 12, bold: true };
      c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F1FB' } };
      c.border = thinBorder;
    });

    (rows.length ? rows : [{}]).forEach((r, idx) => {
      const rr = ws.getRow(4 + idx);
      const numFee = window.AppUtils.parseNumberVN(r.allowance);
      const vals = [idx + 1, r.day || '', r.weekday || '', r.unit || '', r.lecturer || '', r.content || '', r.legalEntity || '', numFee || '', r.note || ''];
      const aligns = ['center', 'center', 'center', 'center', 'justify', 'justify', 'center', 'center', 'left'];
      let maxH = 26;
      vals.forEach((v, i) => {
        const c = rr.getCell(i + 1);
        c.value = v;
        c.font = { name: 'Times New Roman', size: 12 };
        c.alignment = { horizontal: aligns[i], vertical: 'middle', wrapText: true };
        if (i === 7 && numFee) c.numFmt = '#,##0';
        c.border = thinBorder;
        const rh = calcExcelRowHeight(String(v || ''), schedWidths[i], 18, 10);
        if (rh > maxH) maxH = rh;
      });
      // V3.4: Tự động mở rộng chiều cao hàng theo ô dài nhất!
      rr.height = maxH;
    });

    const totalRowIdx = 4 + (rows.length || 1);
    ws.mergeCells(`A${totalRowIdx}:G${totalRowIdx}`);
    ws.getCell(`A${totalRowIdx}`).value = 'TỔNG CỘNG CÔNG TÁC PHÍ';
    ws.getCell(`A${totalRowIdx}`).font = { name: 'Times New Roman', size: 12, bold: true };
    ws.getCell(`A${totalRowIdx}`).alignment = { horizontal: 'right', vertical: 'middle' };
    ws.getCell(`H${totalRowIdx}`).value = { formula: `SUM(H4:H${totalRowIdx - 1})` };
    ws.getCell(`H${totalRowIdx}`).font = { name: 'Times New Roman', size: 12, bold: true };
    ws.getCell(`H${totalRowIdx}`).numFmt = '#,##0';
    ws.getCell(`H${totalRowIdx}`).alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(totalRowIdx).height = 26;
    for (let i = 1; i <= 9; i++) {
      ws.getRow(totalRowIdx).getCell(i).border = thinBorder;
    }

    const buf = await wb.xlsx.writeBuffer();
    triggerDownload(
      new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      safeFilename(fileNameBase, 'xlsx')
    );
  }

  return {
    exportFormsToPdf,
    exportFormsToDocx,
    exportFormsToXlsx,
    exportScheduleToPdf,
    exportScheduleToDocx,
    exportScheduleToXlsx
  };
})();
