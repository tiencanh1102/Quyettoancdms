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
    const clean = String(base || 'ho_so_quyet_toan')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60);
    return `${clean || 'quyet_toan'}.${ext}`;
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

  // ==================== 1. EXPORT PDF (.pdf) ====================
  async function exportFormsToPdf(tabId, formsList, layoutMode, signatureDataUrl, attachments, singleHalf, fileNameBase) {
    if (!window.html2pdf) {
      throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    }
    const html = window.DocTemplates.renderDocumentPagesHtml(
      tabId, formsList, layoutMode, signatureDataUrl, attachments, singleHalf
    );
    const holder = document.createElement('div');
    holder.className = 'pdf-export-mount';
    holder.innerHTML = html;
    document.body.appendChild(holder);

    try {
      const opt = {
        margin: 0,
        filename: safeFilename(fileNameBase, 'pdf'),
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'] }
      };
      await window.html2pdf().set(opt).from(holder).save();
    } finally {
      document.body.removeChild(holder);
    }
  }

  async function exportScheduleToPdf(month, year, rows, fileNameBase) {
    if (!window.html2pdf) {
      throw new Error('Thư viện xuất PDF chưa sẵn sàng.');
    }
    const html = window.DocTemplates.renderWorkScheduleHtml(month, year, rows);
    const holder = document.createElement('div');
    holder.className = 'pdf-export-mount landscape-mount';
    holder.innerHTML = html;
    document.body.appendChild(holder);

    try {
      const opt = {
        margin: 0,
        filename: safeFilename(fileNameBase, 'pdf'),
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
        pagebreak: { mode: ['css', 'legacy'] }
      };
      await window.html2pdf().set(opt).from(holder).save();
    } finally {
      document.body.removeChild(holder);
    }
  }

  // ==================== 2. EXPORT WORD (.docx) ====================
  async function exportFormsToDocx(tabId, formsList, layoutMode, signatureDataUrl, attachments, singleHalf, fileNameBase) {
    if (!window.docx) {
      throw new Error('Thư viện xuất Word (.docx) chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    }
    const {
      Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      WidthType, AlignmentType, BorderStyle, ImageRun, PageBreak, VerticalAlign
    } = window.docx;

    const FONT = 'Times New Roman';
    const SIZE = 24; // 12pt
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

    const sigBytes = signatureDataUrl ? window.AppUtils.dataUrlToUint8Array(signatureDataUrl) : null;
    const sigDims = signatureDataUrl ? await getImageDimensions(signatureDataUrl) : null;
    const sigFit = sigDims ? fitBox(sigDims.w, sigDims.h, 110, 48) : { width: 90, height: 42 };

    function buildFormBlocks(form) {
      const blocks = [];
      const unitLines = window.DocTemplates.getUnitLines(form);
      const amountNum = window.AppUtils.formatNumberVN(form.amount);
      const currency = form.currency || 'VNĐ';
      const amountWords = window.AppUtils.numberToVietnameseWords(form.amount, currency);
      const directorTitle = form.directorRole || 'Giám đốc';

      let titleLines = ['GIẤY ĐỀ XUẤT THANH TOÁN'];
      if (tabId === 'tab3') titleLines = ['GIẤY BIÊN NHẬN', 'NHẬN TIỀN CÔNG TÁC PHÍ'];
      else if (tabId === 'tab4') titleLines = ['GIẤY ĐỀ NGHỊ TẠM ỨNG'];

      // Header Table (Left: Unit 3 lines; Right: Document Title)
      blocks.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { ...NO_BORDERS, insideHorizontal: NO_BORDERS.top, insideVertical: NO_BORDERS.top },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 48, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: unitLines.map((line) => new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 20 },
                  children: [new TextRun({ text: line.toUpperCase(), bold: true, font: FONT, size: 22 })]
                }))
              }),
              new TableCell({
                width: { size: 52, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                verticalAlign: VerticalAlign.CENTER,
                children: titleLines.map((tLine) => new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 30 },
                  children: [new TextRun({ text: tLine, bold: true, font: FONT, size: 28 })]
                }))
              })
            ]
          })
        ]
      }));

      const makeLine = (label, value, extraRuns = []) => new Paragraph({
        spacing: { before: 80, after: 40 },
        children: [
          new TextRun({ text: label, font: FONT, size: SIZE }),
          new TextRun({ text: value || '', font: FONT, size: SIZE }),
          ...extraRuns
        ]
      });

      if (tabId === 'tab3') {
        const timeText = form.tripMode === 'single'
          ? `Ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'}`
          : `Từ ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'} đến hết ngày ${form.toDay || '...'} tháng ${form.toMonth || '...'} năm ${form.toYear || '...'}`;
        blocks.push(makeLine('Họ và tên người nhận: ', form.fullName));
        blocks.push(makeLine('Chức danh: ', form.position || 'Chuyên viên đào tạo'));
        blocks.push(makeLine('Nơi đến: ', form.destination));
        blocks.push(makeLine('Lý do đi công tác: ', form.reason));
        blocks.push(makeLine('Thời gian: ', timeText));
        blocks.push(new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: 'Số tiền (bằng số): ', font: FONT, size: SIZE }),
            new TextRun({ text: amountNum ? `${amountNum} ${currency}` : '', bold: true, font: FONT, size: SIZE })
          ]
        }));
        blocks.push(new Paragraph({
          spacing: { before: 60, after: 40 },
          children: [
            new TextRun({ text: 'Bằng chữ: ', font: FONT, size: SIZE }),
            new TextRun({ text: amountWords, italics: true, font: FONT, size: SIZE })
          ]
        }));
      } else if (tabId === 'tab4') {
        blocks.push(makeLine('Họ và tên: ', form.fullName));
        blocks.push(makeLine('Lý do tạm ứng: ', form.reason));
        blocks.push(new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: 'Số tiền (bằng số): ', font: FONT, size: SIZE }),
            new TextRun({ text: amountNum ? `${amountNum} ${currency}` : '', bold: true, font: FONT, size: SIZE }),
            new TextRun({ text: '   Bằng chữ: ', font: FONT, size: SIZE }),
            new TextRun({ text: amountWords, italics: true, font: FONT, size: SIZE })
          ]
        }));
      } else {
        blocks.push(makeLine('Họ và tên: ', form.fullName));
        blocks.push(makeLine('Chức vụ: ', form.position || 'Chuyên viên đào tạo'));
        blocks.push(makeLine('Lý do thanh toán: ', form.reason));
        blocks.push(new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: 'Số tiền (Bằng số): ', font: FONT, size: SIZE }),
            new TextRun({ text: amountNum ? `${amountNum} ${currency}` : '', bold: true, font: FONT, size: SIZE }),
            new TextRun({ text: '   Bằng chữ: ', font: FONT, size: SIZE }),
            new TextRun({ text: amountWords, italics: true, font: FONT, size: SIZE })
          ]
        }));
      }

      // Date Line
      const dateStr = tabId === 'tab3'
        ? `Hà Nội, ngày ${form.dateDay || '......'} tháng ${form.dateMonth || '......'} năm ${form.dateYear || '20......'}`
        : `Ngày ${form.dateDay || '......'} tháng ${form.dateMonth || '......'} năm ${form.dateYear || '20......'}`;
      blocks.push(new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { before: 100, after: 80 },
        children: [new TextRun({ text: dateStr, italics: true, font: FONT, size: SIZE })]
      }));

      // Signature Table (3 cols for Tab 4, 4 cols for Tabs 1, 2, 3)
      const cols = tabId === 'tab4'
        ? [
            { title: 'Kế toán', name: form.signerAccountant || '' },
            { title: 'Thủ quỹ', name: form.signerTreasurer || '' },
            { title: 'Người đề nghị', name: form.signerProposer || form.fullName || '', isProposer: true }
          ]
        : [
            { title: directorTitle, name: form.signerDirector || '' },
            { title: 'Kế toán', name: form.signerAccountant || '' },
            { title: 'Thủ quỹ', name: form.signerTreasurer || '' },
            { title: tabId === 'tab3' ? 'Người nhận' : 'Người đề nghị', name: form.signerProposer || form.fullName || '', isProposer: true }
          ];

      const colPct = Math.floor(100 / cols.length);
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
        new TableRow({
          children: cols.map((c) => new TableCell({
            width: { size: colPct, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [
              c.isProposer && sigBytes
                ? new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 40, after: 40 },
                    children: [new ImageRun({ data: sigBytes, transformation: sigFit })]
                  })
                : new Paragraph({ spacing: { before: 340, after: 200 }, children: [new TextRun({ text: ' ', font: FONT, size: SIZE })] })
            ]
          }))
        })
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
    const perPage = layoutMode === 'one' ? 1 : 2;
    for (let i = 0; i < formsList.length; i++) {
      if (i > 0 && i % perPage === 0) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      } else if (i > 0 && perPage === 2) {
        // Subtle spacing + dashed cut line between 2 forms on 1 A4 page
        children.push(new Paragraph({
          spacing: { before: 240, after: 240 },
          border: { bottom: { style: BorderStyle.DASHED, size: 6, color: '999999' } },
          children: [new TextRun({ text: '' })]
        }));
      }
      children.push(...buildFormBlocks(formsList[i]));
    }

    // Attachments on separate A4 pages
    if (attachments && attachments.length > 0) {
      const count = attachments.length;
      if (count === 1) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
        const att = attachments[0];
        const bytes = window.AppUtils.dataUrlToUint8Array(att.dataUrl);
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
          const bytes = window.AppUtils.dataUrlToUint8Array(att.dataUrl);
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
                const bytes = window.AppUtils.dataUrlToUint8Array(att.dataUrl);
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
            size: { width: 11906, height: 16838 }, // A4 Portrait
            margin: { top: 720, bottom: 720, left: 850, right: 850 }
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
    const SIZE = 24;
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

  // ==================== 3. EXPORT EXCEL (.xlsx) ====================
  async function exportFormsToXlsx(tabId, formsList, layoutMode, signatureDataUrl, attachments, fileNameBase) {
    if (!window.ExcelJS) throw new Error('Thư viện xuất Excel (.xlsx) chưa sẵn sàng.');
    const wb = new window.ExcelJS.Workbook();
    const ws = wb.addWorksheet('Biểu mẫu', {
      pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
    });
    ws.columns = [
      { width: 22 }, { width: 22 }, { width: 22 }, { width: 24 }
    ];

    let rowIdx = 1;
    const fontBase = { name: 'Times New Roman', size: 12 };

    formsList.forEach((form, fIndex) => {
      if (fIndex > 0) rowIdx += 2;
      const unitLines = window.DocTemplates.getUnitLines(form);
      const amountNum = window.AppUtils.formatNumberVN(form.amount);
      const currency = form.currency || 'VNĐ';
      const amountWords = window.AppUtils.numberToVietnameseWords(form.amount, currency);
      const docTitle = tabId === 'tab3'
        ? 'GIẤY BIÊN NHẬN\nNHẬN TIỀN CÔNG TÁC PHÍ'
        : (tabId === 'tab4' ? 'GIẤY ĐỀ NGHỊ TẠM ỨNG' : 'GIẤY ĐỀ XUẤT THANH TOÁN');

      ws.mergeCells(`A${rowIdx}:B${rowIdx + 2}`);
      ws.getCell(`A${rowIdx}`).value = unitLines.join('\n').toUpperCase();
      ws.getCell(`A${rowIdx}`).font = { ...fontBase, bold: true, size: 11 };
      ws.getCell(`A${rowIdx}`).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };

      ws.mergeCells(`C${rowIdx}:D${rowIdx + 2}`);
      ws.getCell(`C${rowIdx}`).value = docTitle;
      ws.getCell(`C${rowIdx}`).font = { ...fontBase, bold: true, size: 14 };
      ws.getCell(`C${rowIdx}`).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      ws.getRow(rowIdx).height = 20;
      ws.getRow(rowIdx + 1).height = 20;
      ws.getRow(rowIdx + 2).height = 20;
      rowIdx += 4;

      const addMergedRow = (text, bold = false, italic = false) => {
        ws.mergeCells(`A${rowIdx}:D${rowIdx}`);
        const cell = ws.getCell(`A${rowIdx}`);
        cell.value = text;
        cell.font = { ...fontBase, bold, italic };
        cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        ws.getRow(rowIdx).height = 22;
        rowIdx++;
      };

      if (tabId === 'tab3') {
        const timeText = form.tripMode === 'single'
          ? `Ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'}`
          : `Từ ngày ${form.fromDay || '...'} tháng ${form.fromMonth || '...'} năm ${form.fromYear || '...'} đến hết ngày ${form.toDay || '...'} tháng ${form.toMonth || '...'} năm ${form.toYear || '...'}`;
        addMergedRow(`Họ và tên người nhận: ${form.fullName || ''}`);
        addMergedRow(`Chức danh: ${form.position || 'Chuyên viên đào tạo'}`);
        addMergedRow(`Nơi đến: ${form.destination || ''}`);
        addMergedRow(`Lý do đi công tác: ${form.reason || ''}`);
        addMergedRow(`Thời gian: ${timeText}`);
        addMergedRow(`Số tiền (bằng số): ${amountNum ? `${amountNum} ${currency}` : ''}`, true);
        addMergedRow(`Bằng chữ: ${amountWords}`, false, true);
      } else if (tabId === 'tab4') {
        addMergedRow(`Họ và tên: ${form.fullName || ''}`);
        addMergedRow(`Lý do tạm ứng: ${form.reason || ''}`);
        addMergedRow(`Số tiền (bằng số): ${amountNum ? `${amountNum} ${currency}` : ''}   Bằng chữ: ${amountWords}`);
      } else {
        addMergedRow(`Họ và tên: ${form.fullName || ''}`);
        addMergedRow(`Chức vụ: ${form.position || 'Chuyên viên đào tạo'}`);
        addMergedRow(`Lý do thanh toán: ${form.reason || ''}`);
        addMergedRow(`Số tiền (Bằng số): ${amountNum ? `${amountNum} ${currency}` : ''}   Bằng chữ: ${amountWords}`);
      }

      rowIdx++;
      ws.mergeCells(`C${rowIdx}:D${rowIdx}`);
      ws.getCell(`C${rowIdx}`).value = tabId === 'tab3'
        ? `Hà Nội, ngày ${form.dateDay || '...'} tháng ${form.dateMonth || '...'} năm ${form.dateYear || '...'}`
        : `Ngày ${form.dateDay || '...'} tháng ${form.dateMonth || '...'} năm ${form.dateYear || '...'}`;
      ws.getCell(`C${rowIdx}`).font = { ...fontBase, italic: true };
      ws.getCell(`C${rowIdx}`).alignment = { horizontal: 'center' };
      rowIdx++;

      if (tabId === 'tab4') {
        ['Kế toán', 'Thủ quỹ', 'Người đề nghị'].forEach((t, idx) => {
          const colLetter = ['A', 'B', 'D'][idx];
          ws.getCell(`${colLetter}${rowIdx}`).value = t;
          ws.getCell(`${colLetter}${rowIdx}`).font = { ...fontBase, bold: true };
          ws.getCell(`${colLetter}${rowIdx}`).alignment = { horizontal: 'center' };
        });
      } else {
        [form.directorRole || 'Giám đốc', 'Kế toán', 'Thủ quỹ', tabId === 'tab3' ? 'Người nhận' : 'Người đề nghị'].forEach((t, idx) => {
          const colLetter = ['A', 'B', 'C', 'D'][idx];
          ws.getCell(`${colLetter}${rowIdx}`).value = t;
          ws.getCell(`${colLetter}${rowIdx}`).font = { ...fontBase, bold: true };
          ws.getCell(`${colLetter}${rowIdx}`).alignment = { horizontal: 'center' };
        });
      }
      const sigRowTop = rowIdx + 1;
      if (signatureDataUrl) {
        const imgId = wb.addImage({ base64: signatureDataUrl, extension: 'png' });
        ws.addImage(imgId, { tl: { col: 3.15, row: sigRowTop - 0.8 }, ext: { width: 110, height: 50 } });
      }
      rowIdx += 4;
      if (form.showSignerNames) {
        if (tabId === 'tab4') {
          ws.getCell(`A${rowIdx}`).value = form.signerAccountant || '';
          ws.getCell(`B${rowIdx}`).value = form.signerTreasurer || '';
          ws.getCell(`D${rowIdx}`).value = form.signerProposer || form.fullName || '';
        } else {
          ws.getCell(`A${rowIdx}`).value = form.signerDirector || '';
          ws.getCell(`B${rowIdx}`).value = form.signerAccountant || '';
          ws.getCell(`C${rowIdx}`).value = form.signerTreasurer || '';
          ws.getCell(`D${rowIdx}`).value = form.signerProposer || form.fullName || '';
        }
        ['A', 'B', 'C', 'D'].forEach((col) => {
          ws.getCell(`${col}${rowIdx}`).font = { ...fontBase, bold: true };
          ws.getCell(`${col}${rowIdx}`).alignment = { horizontal: 'center' };
        });
        rowIdx++;
      }
    });

    // Separate Sheet for Attachments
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
    ws.columns = [
      { width: 6 }, { width: 8 }, { width: 8 }, { width: 26 },
      { width: 24 }, { width: 36 }, { width: 14 }, { width: 15 }, { width: 16 }
    ];

    ws.mergeCells('A1:I1');
    ws.getCell('A1').value = `LỊCH CÔNG TÁC THÁNG ${String(month).padStart(2, '0')}/${year}`;
    ws.getCell('A1').font = { name: 'Times New Roman', size: 14, bold: true };
    ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 28;

    const headers = ['TT', 'Ngày', 'Thứ', 'Đơn vị công tác', 'Tên giảng viên', 'Nội dung giảng dạy', 'Pháp nhân đại diện', 'Công tác phí', 'Ghi chú'];
    const headerRow = ws.getRow(3);
    headerRow.height = 28;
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
      rr.height = 24;
      const numFee = window.AppUtils.parseNumberVN(r.allowance);
      const vals = [idx + 1, r.day || '', r.weekday || '', r.unit || '', r.lecturer || '', r.content || '', r.legalEntity || '', numFee || '', r.note || ''];
      const aligns = ['center', 'center', 'center', 'center', 'justify', 'justify', 'center', 'center', 'left'];
      vals.forEach((v, i) => {
        const c = rr.getCell(i + 1);
        c.value = v;
        c.font = { name: 'Times New Roman', size: 12 };
        c.alignment = { horizontal: aligns[i], vertical: 'middle', wrapText: true };
        if (i === 7 && numFee) c.numFmt = '#,##0';
        c.border = thinBorder;
      });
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
