window.CertificateBuilder = (() => {
  const BLUE_INK = '#2F5496'; // Màu xanh chuẩn theo file mẫu Word (RGB 47, 84, 150)

  const DEFAULT_UNIT_META = {
    CDMS: {
      unitLine1: 'TRUNG TÂM NGHIÊN CỨU ĐÀO TẠO',
      unitLine2: 'VÀ PHÁT TRIỂN KỸ NĂNG QUẢN LÝ',
      signerTitle: 'Giám đốc',
      signerName: 'TS. NGUYỄN THỊ HIỀN'
    },
    AMSCT: {
      unitLine1: 'CÔNG TY CỔ PHẦN TƯ VẤN',
      unitLine2: 'VÀ ĐÀO TẠO KỸ NĂNG QUẢN LÝ NÂNG CAO',
      signerTitle: 'Giám đốc',
      signerName: ''
    },
    OTHER: {
      unitLine1: '',
      unitLine2: '',
      signerTitle: 'Giám đốc',
      signerName: ''
    }
  };

  const FONT_OPTIONS = [
    {
      id: 'vn_script',
      label: '.VnCommercial Script',
      cssFamily: '"Great Vibes", "Dancing Script", cursive',
      canvasWeight: '400',
      sizeScale: 1.38
    },
    {
      id: 'vn_time',
      label: '.VnTime',
      cssFamily: '"Noto Serif", "Times New Roman", Times, serif',
      canvasWeight: '700',
      sizeScale: 1.0
    },
    {
      id: 'arial',
      label: 'Arial',
      cssFamily: 'Arial, "Be Vietnam Pro", Helvetica, sans-serif',
      canvasWeight: '700',
      sizeScale: 0.96
    },
    {
      id: 'times',
      label: 'Times New Roman',
      cssFamily: '"Times New Roman", Times, serif',
      canvasWeight: '700',
      sizeScale: 1.02
    }
  ];

  // ==================== BỘ CHUYỂN ĐỔI BẢNG MÃ TCVN3 (.VnTime / .VnCommercial Script) & VNI-WINDOWS -> UNICODE ====================
  const TCVN3_MAP = {
    'µ': 'à', '¸': 'á', '¶': 'ả', '·': 'ã', '¹': 'ạ',
    '¨': 'ă', '»': 'ằ', '¾': 'ắ', '¼': 'ẳ', '½': 'ẵ', 'Æ': 'ặ',
    '©': 'â', 'Ç': 'ầ', 'Ê': 'ấ', 'È': 'ẩ', 'É': 'ẫ', 'Ë': 'ậ',
    '®': 'đ',
    'Ì': 'è', 'Ð': 'é', 'Î': 'ẻ', 'Ï': 'ẽ', 'Ñ': 'ẹ',
    'ª': 'ê', 'Ò': 'ề', 'Õ': 'ế', 'Ó': 'ể', 'Ô': 'ễ', 'Ö': 'ệ',
    '×': 'ì', 'Ý': 'í', 'Ø': 'ỉ', 'Ü': 'ĩ', 'Þ': 'ị',
    'ß': 'ò', 'ã': 'ó', 'á': 'ỏ', 'â': 'õ', 'ä': 'ọ',
    '«': 'ô', 'å': 'ồ', 'è': 'ố', 'æ': 'ổ', 'ç': 'ỗ', 'é': 'ộ',
    '¬': 'ơ', 'ê': 'ờ', 'í': 'ớ', 'ë': 'ở', 'ì': 'ỡ', 'î': 'ợ',
    'ï': 'ù', 'ó': 'ú', 'ñ': 'ủ', 'ò': 'ũ', 'ô': 'ụ',
    '\u00AD': 'ư', 'õ': 'ừ', 'ø': 'ứ', 'ö': 'ử', '÷': 'ữ', 'ù': 'ự',
    'ú': 'ỳ', 'ý': 'ý', 'û': 'ỷ', 'ü': 'ỹ', 'þ': 'ỵ',
    '¡': 'Ă', '¢': 'Â', '§': 'Đ', '£': 'Ê', '¤': 'Ô', '¥': 'Ơ', '¦': 'Ư'
  };

  const VNI_MAP_2 = {
    'aø': 'à', 'aù': 'á', 'aû': 'ả', 'aõ': 'ã', 'aï': 'ạ',
    'AØ': 'À', 'AÙ': 'Á', 'AÛ': 'Ả', 'AÕ': 'Ã', 'AÏ': 'Ạ',
    'aê': 'ă', 'aè': 'ằ', 'aé': 'ắ', 'aú': 'ẳ', 'aü': 'ẵ', 'aë': 'ặ',
    'AÊ': 'Ă', 'AÈ': 'Ằ', 'AÉ': 'Ắ', 'AÚ': 'Ẳ', 'AÜ': 'Ẵ', 'AË': 'Ặ',
    'aâ': 'â', 'aà': 'ầ', 'aá': 'ấ', 'aå': 'ẩ', 'aã': 'ẫ', 'aä': 'ậ',
    'AÂ': 'Â', 'AÀ': 'Ầ', 'AÁ': 'Ấ', 'AÅ': 'Ẩ', 'AÃ': 'Ẫ', 'AÄ': 'Ậ',
    'eø': 'è', 'eù': 'é', 'eû': 'ẻ', 'eõ': 'ẽ', 'eï': 'ẹ',
    'EØ': 'È', 'EÙ': 'É', 'EÛ': 'Ẻ', 'EÕ': 'Ẽ', 'EÏ': 'Ẹ',
    'eâ': 'ê', 'eà': 'ề', 'eá': 'ế', 'eå': 'ể', 'eã': 'ễ', 'eä': 'ệ',
    'EÂ': 'Ê', 'EÀ': 'Ề', 'EÁ': 'Ế', 'EÅ': 'Ể', 'EÃ': 'Ễ', 'EÄ': 'Ệ',
    'oø': 'ò', 'où': 'ó', 'oû': 'ỏ', 'oõ': 'õ', 'oï': 'ọ',
    'OØ': 'Ò', 'OÙ': 'Ó', 'OÛ': 'Ỏ', 'OÕ': 'Õ', 'OÏ': 'Ọ',
    'oâ': 'ô', 'oà': 'ồ', 'oá': 'ố', 'oå': 'ổ', 'oã': 'ỗ', 'oä': 'ộ',
    'OÂ': 'Ô', 'OÀ': 'Ồ', 'OÁ': 'Ố', 'OÅ': 'Ổ', 'OÃ': 'Ỗ', 'OÄ': 'Ộ',
    'ôø': 'ờ', 'ôù': 'ớ', 'ôû': 'ở', 'ôõ': 'ỡ', 'ôï': 'ợ',
    'ÔØ': 'Ờ', 'ÔÙ': 'Ớ', 'ÔÛ': 'Ở', 'ÔÕ': 'Ỡ', 'ÔÏ': 'Ợ',
    'uø': 'ù', 'uù': 'ú', 'uû': 'ủ', 'uõ': 'ũ', 'uï': 'ụ',
    'UØ': 'Ù', 'UÙ': 'Ú', 'UÛ': 'Ủ', 'UÕ': 'Ũ', 'UÏ': 'Ụ',
    'öø': 'ừ', 'öù': 'ứ', 'öû': 'ử', 'öõ': 'ữ', 'öï': 'ự',
    'ÖØ': 'Ừ', 'ÖÙ': 'Ứ', 'ÖÛ': 'Ử', 'ÖÕ': 'Ữ', 'ÖÏ': 'Ự',
    'yø': 'ỳ', 'yù': 'ý', 'yû': 'ỷ', 'yõ': 'ỹ',
    'YØ': 'Ỳ', 'YÙ': 'Ý', 'YÛ': 'Ỷ', 'YÕ': 'Ỹ'
  };
  const VNI_MAP_1 = {
    'ô': 'ơ', 'Ô': 'Ơ', 'ö': 'ư', 'Ö': 'Ư', 'ñ': 'đ', 'Ñ': 'Đ',
    'æ': 'ỉ', 'ó': 'ĩ', 'ò': 'ị', 'Æ': 'Ỉ', 'Ó': 'Ĩ', 'Ò': 'Ị',
    'î': 'ỵ', 'Î': 'Ỵ'
  };

  function hasVietnameseUnicode(str) {
    return /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(str);
  }

  function looksLikeTcvn3(str) {
    if (!str) return false;
    // Các ký tự đặc trưng chỉ xuất hiện trong TCVN3 (không có trong tiếng Việt Unicode chuẩn)
    if (/[¡¢£¤¥¦§¨©ª«¬®µ¶·¸¹»¼½¾ÆÇÈÉÊËÌÎÏÐÑÒÓÔÕÖ×ØÜÝÞßäåæçëïñõö÷øþ\u00AD]/.test(str)) {
      if (!/[ăâđêơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/i.test(str)) return true;
    }
    return false;
  }

  function looksLikeVni(str) {
    if (!str) return false;
    if (/[ăâđêơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/i.test(str)) return false;
    return /(?:[aeouyAEOUY][øùûõïØÙÛÕÏ]|[aA][êèéúüëÊÈÉÚÜË]|[aeoAEO][âàáåãäÂÀÁÅÃÄ]|[ôöÔÖ][øùûõïØÙÛÕÏ]?|[ñÑ])/.test(str);
  }

  function convertTcvn3ToUnicode(str) {
    let out = '';
    for (let i = 0; i < str.length; i++) out += TCVN3_MAP[str[i]] || str[i];
    return out;
  }

  function convertVniToUnicode(str) {
    let out = '';
    for (let i = 0; i < str.length;) {
      const two = i + 1 < str.length ? str.slice(i, i + 2) : '';
      if (two && VNI_MAP_2[two]) {
        out += VNI_MAP_2[two];
        i += 2;
      } else {
        out += VNI_MAP_1[str[i]] || str[i];
        i += 1;
      }
    }
    return out;
  }

  function smartConvertToUnicode(rawText) {
    const s = String(rawText || '').trim();
    if (!s) return '';
    if (looksLikeTcvn3(s)) return convertTcvn3ToUnicode(s);
    if (looksLikeVni(s)) return convertVniToUnicode(s);
    return s;
  }

  // ==================== STATE & DEFAULT DATE PIN ====================
  function loadPinnedDate() {
    try {
      const raw = localStorage.getItem('qtdt_cert_pinned_date');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.enabled && parsed.day && parsed.month && parsed.year) {
          return parsed;
        }
      }
    } catch (_) {}
    return null;
  }

  function savePinnedDate(enabled, place, day, month, year) {
    try {
      if (enabled) {
        localStorage.setItem('qtdt_cert_pinned_date', JSON.stringify({ enabled: true, place, day, month, year }));
      } else {
        localStorage.removeItem('qtdt_cert_pinned_date');
      }
    } catch (_) {}
  }

  function getInitialDateFields() {
    const pinned = loadPinnedDate();
    if (pinned) {
      return {
        place: pinned.place || 'Hà Nội',
        day: pinned.day,
        month: pinned.month,
        year: pinned.year,
        pinDateDefault: true
      };
    }
    const d = new Date();
    return {
      place: 'Hà Nội',
      day: String(d.getDate()).padStart(2, '0'),
      month: String(d.getMonth() + 1).padStart(2, '0'),
      year: String(d.getFullYear()),
      pinDateDefault: false
    };
  }

  const initDate = getInitialDateFields();

  const certState = {
    perPage: 1, // 1 hoặc 2 chứng chỉ / trang A4
    showCutLine: false, // Đường cắt mảnh ở giữa khi chọn 2 chứng chỉ/trang
    unitKey: 'CDMS', // 'CDMS' | 'AMSCT' | 'OTHER'
    unitLine1: DEFAULT_UNIT_META.CDMS.unitLine1,
    unitLine2: DEFAULT_UNIT_META.CDMS.unitLine2,
    certHeading: 'CHỨNG NHẬN',
    namePrefix: 'Ông/bà:',
    studentFont: 'vn_script', // 'vn_script' | 'vn_time' | 'arial' | 'times'
    studentFontSizePt: 27,
    studentsText: 'Nguyễn Thành Tâm',
    autoConvertLegacy: true,
    leadText: 'Đã hoàn thành khoá tập huấn',
    courseContent: 'Đánh giá viên an toàn năm 2026\n(nội dung “Hướng dẫn đánh giá hệ thống quản lý ISO 9001:2015\nvà ISO 19011:2018”)',
    place: initDate.place,
    day: initDate.day,
    month: initDate.month,
    year: initDate.year,
    pinDateDefault: initDate.pinDateDefault,
    signerTitle: DEFAULT_UNIT_META.CDMS.signerTitle,
    signerName: DEFAULT_UNIT_META.CDMS.signerName,
    stampDiameterMm: 36,
    stampSeed: Math.floor(Date.now() % 100000),
    previewPageIdx: 0,
    unitHydrated: false
  };

  let hostCallbacks = {
    showToast: () => {},
    openScaledA4Modal: null,
    playUploadAnimation: async () => {},
    getCertAssets: () => ({}),
    saveCertUnitAssets: async () => {}
  };

  function U() { return window.AppUtils; }

  // ==================== ĐỌC & LƯU TÀI NGUYÊN THEO TỪNG ĐƠN VỊ (CHỮ KÝ + CON DẤU ĐỒNG BỘ MÁY CHỦ) ====================
  function getUnitSavedAsset(unitKey) {
    const all = (hostCallbacks.getCertAssets && hostCallbacks.getCertAssets()) || {};
    const def = DEFAULT_UNIT_META[unitKey] || DEFAULT_UNIT_META.CDMS;
    const saved = all[unitKey] || {};
    return {
      unitLine1: saved.unitLine1 !== undefined ? saved.unitLine1 : def.unitLine1,
      unitLine2: saved.unitLine2 !== undefined ? saved.unitLine2 : def.unitLine2,
      signerTitle: saved.signerTitle !== undefined ? saved.signerTitle : def.signerTitle,
      signerName: saved.signerName !== undefined ? saved.signerName : def.signerName,
      signature: saved.signature || '',
      stamp: saved.stamp || ''
    };
  }

  function applyUnitDefaultsToState(unitKey) {
    const asset = getUnitSavedAsset(unitKey);
    certState.unitKey = unitKey;
    certState.unitLine1 = asset.unitLine1;
    certState.unitLine2 = asset.unitLine2;
    certState.signerTitle = asset.signerTitle || 'Giám đốc';
    certState.signerName = asset.signerName || '';
    certState.unitHydrated = true;
  }

  // Tách nền trắng thành trong suốt nhưng GIỮ NGUYÊN 100% MÀU SẮC CON DẤU ĐỎ & MÀU MỰC CHỮ KÝ!
  function processStampOrSignaturePng(file, kind = 'stamp') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ'));
        img.onload = () => {
          const maxDim = kind === 'stamp' ? 520 : 540;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (Math.max(w, h) > maxDim) {
            const sc = maxDim / Math.max(w, h);
            w = Math.round(w * sc);
            h = Math.round(h * sc);
          }
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;

          // Kiểm tra ảnh đã có nền trong suốt sẵn chưa
          let hasAlphaZero = false;
          for (let i = 3; i < d.length; i += 16) {
            if (d[i] < 20) { hasAlphaZero = true; break; }
          }

          if (!hasAlphaZero) {
            for (let i = 0; i < d.length; i += 4) {
              const r = d[i], g = d[i + 1], b = d[i + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              const sat = Math.max(r, g, b) - Math.min(r, g, b);
              // Chỉ xoá nền trắng/xám sáng không có màu (sat thấp), tuyệt đối GIỮ NGUYÊN MÀU ĐỎ của con dấu & mực xanh/đen chữ ký!
              if (lum > 218 && sat < 28) {
                d[i + 3] = 0;
              } else if (lum > 180 && sat < 24) {
                const alphaRatio = (218 - lum) / 38;
                d[i + 3] = Math.max(0, Math.min(255, Math.round(alphaRatio * d[i + 3])));
              }
            }
            ctx.putImageData(imgData, 0, 0);
          }

          // Cắt gọn viền trong suốt thừa quanh con dấu / chữ ký để canh đúng 1/3 chữ ký chuẩn xác!
          const fd = ctx.getImageData(0, 0, w, h).data;
          let minX = w, minY = h, maxX = 0, maxY = 0, found = false;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (fd[(y * w + x) * 4 + 3] > 18) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
                found = true;
              }
            }
          }
          if (!found) return resolve(c.toDataURL('image/png'));

          const pad = 6;
          const sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
          const sw = Math.min(w - sx, (maxX - minX) + pad * 2);
          const sh = Math.min(h - sy, (maxY - minY) + pad * 2);

          // Đảm bảo dung lượng PNG vừa đẹp và an toàn đồng bộ Google Sheets (< 44.000 ký tự base64)
          let outW = Math.max(1, sw), outH = Math.max(1, sh);
          let outUrl = '';
          for (let step = 0; step < 5; step++) {
            const outC = document.createElement('canvas');
            outC.width = outW;
            outC.height = outH;
            const oCtx = outC.getContext('2d');
            oCtx.imageSmoothingEnabled = true;
            oCtx.imageSmoothingQuality = 'high';
            oCtx.drawImage(c, sx, sy, sw, sh, 0, 0, outW, outH);
            outUrl = outC.toDataURL('image/png');
            if (outUrl.length <= 42000 || Math.max(outW, outH) <= 220) break;
            outW = Math.round(outW * 0.82);
            outH = Math.round(outH * 0.82);
          }
          resolve(outUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== ĐỌC DANH SÁCH HỌC VIÊN TỪ FILE EXCEL (.xlsx) / CSV ====================
  function extractExcelCellText(val) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string' || typeof val === 'number') return String(val).trim();
    if (typeof val === 'object') {
      if (Array.isArray(val.richText)) return val.richText.map((x) => x.text || '').join('').trim();
      if (val.text !== undefined) return String(val.text).trim();
      if (val.result !== undefined) return String(val.result).trim();
    }
    return String(val).trim();
  }

  function cleanStudentName(raw) {
    let s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (certState.autoConvertLegacy) s = smartConvertToUnicode(s);
    // Loại tiền tố Ông/bà trùng nếu file Excel đã lỡ gõ sẵn
    s = s.replace(/^(?:ông\s*\/\s*bà|ông|bà|anh\s*\/\s*chị|học\s*viên)\s*[:.\-–]?\s+/i, '').trim();
    return s;
  }

  async function parseStudentsFromExcelOrCsv(file) {
    const ext = (file.name || '').toLowerCase();
    const rows = [];

    if (ext.endsWith('.csv') || ext.endsWith('.txt')) {
      const text = await file.text();
      text.split(/\r?\n/).forEach((line) => {
        if (!line.trim()) return;
        const cols = line.split(/[,\t;]/).map((c) => c.replace(/^"|"$/g, '').trim());
        rows.push(cols);
      });
    } else if (ext.endsWith('.xlsx')) {
      if (!window.ExcelJS) {
        throw new Error('Thư viện đọc Excel (.xlsx) chưa tải xong. Vui lòng thử lại sau giây lát.');
      }
      const buf = await file.arrayBuffer();
      const wb = new window.ExcelJS.Workbook();
      await wb.xlsx.load(buf);
      const ws = wb.worksheets[0];
      if (!ws) throw new Error('Tệp Excel không có trang tính nào.');
      ws.eachRow({ includeEmpty: false }, (row) => {
        const vals = [];
        for (let c = 1; c <= Math.max(row.cellCount, 12); c++) {
          vals.push(extractExcelCellText(row.getCell(c).value));
        }
        if (vals.some((v) => v !== '')) rows.push(vals);
      });
    } else {
      throw new Error('Vui lòng chọn tệp Excel (.xlsx) hoặc (.csv / .txt). Nếu tệp đang là .xls cũ, hãy lưu lại dạng .xlsx trong Excel.');
    }

    if (rows.length === 0) throw new Error('Không tìm thấy dữ liệu nào trong tệp.');

    // Tìm hàng tiêu đề chứa "Họ và tên" / "Họ tên" / "Tên học viên" hoặc cặp "Họ đệm" + "Tên"
    let headerRowIdx = -1;
    let fullNameCol = -1;
    let firstCol = -1;
    let lastCol = -1;

    for (let r = 0; r < Math.min(rows.length, 15); r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const norm = U().normalizeText(smartConvertToUnicode(row[c])).trim();
        if (!norm) continue;
        if (norm.includes('ho va ten') || norm.includes('ho ten') || norm.includes('ten hoc vien') || norm === 'ho_va_ten' || norm.startsWith('ho_va_ten')) {
          headerRowIdx = r;
          fullNameCol = c;
          break;
        }
        if (norm === 'ho dem' || norm === 'ho va ten dem' || norm === 'ho') firstCol = c;
        if (norm === 'ten' || norm === 'ten goi') lastCol = c;
      }
      if (fullNameCol >= 0) break;
      if (firstCol >= 0 && lastCol >= 0) { headerRowIdx = r; break; }
    }

    const names = [];
    const startRow = headerRowIdx >= 0 ? headerRowIdx + 1 : 0;

    if (fullNameCol >= 0) {
      for (let r = startRow; r < rows.length; r++) {
        const nm = cleanStudentName(rows[r][fullNameCol]);
        if (nm && !/^\d+$/.test(nm)) names.push(nm);
      }
    } else if (firstCol >= 0 && lastCol >= 0) {
      for (let r = startRow; r < rows.length; r++) {
        const joined = `${rows[r][firstCol] || ''} ${rows[r][lastCol] || ''}`.trim();
        const nm = cleanStudentName(joined);
        if (nm && !/^\d+$/.test(nm)) names.push(nm);
      }
    } else {
      // Tự dò cột chứa nhiều họ tên (2–5 từ chữ cái) nhất
      const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
      let bestCol = 0, bestScore = -1;
      for (let c = 0; c < maxCols; c++) {
        let sc = 0;
        for (let r = 0; r < rows.length; r++) {
          const val = cleanStudentName(rows[r][c]);
          const words = val.split(/\s+/).filter(Boolean);
          if (words.length >= 2 && words.length <= 6 && !/\d/.test(val)) sc++;
        }
        if (sc > bestScore) { bestScore = sc; bestCol = c; }
      }
      for (let r = 0; r < rows.length; r++) {
        const nm = cleanStudentName(rows[r][bestCol]);
        const norm = U().normalizeText(nm);
        if (!nm || /^\d+$/.test(nm) || norm === 'ho va ten' || norm === 'ho ten' || norm.startsWith('danh sach')) continue;
        names.push(nm);
      }
    }

    if (names.length === 0) {
      throw new Error('Không tìm thấy cột Họ và tên học viên hợp lệ trong tệp Excel.');
    }
    return names;
  }

  function getStudentList() {
    const lines = String(certState.studentsText || '').split(/\r?\n/);
    const out = [];
    lines.forEach((ln) => {
      const cleaned = cleanStudentName(ln);
      if (cleaned) out.push(cleaned);
    });
    return out.length > 0 ? out : ['Nguyễn Thành Tâm'];
  }

  // ==================== ĐỘ LỆCH TỰ NHIÊN CON DẤU ĐỎ ĐÈ 1/3 CHỮ KÝ (CHUẨN PHONG CÁCH VĂN THƯ) ====================
  function seededRandom(seed) {
    let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
    return x - Math.floor(x);
  }

  function getNaturalStampVariation(studentIdx) {
    const base = certState.stampSeed + (studentIdx + 1) * 97;
    const r1 = seededRandom(base + 1) * 2 - 1; // [-1..1]
    const r2 = seededRandom(base + 2) * 2 - 1;
    const r3 = seededRandom(base + 3) * 2 - 1;
    const r4 = seededRandom(base + 4);
    return {
      dxMm: Number((r1 * 2.2).toFixed(2)),        // Dịch ngang tự nhiên ±2.2 mm
      dyMm: Number((r2 * 1.8).toFixed(2)),        // Dịch dọc tự nhiên ±1.8 mm
      rotDeg: Number((r3 * 6.8).toFixed(2)),      // Góc xoay tự nhiên ±6.8°
      opacity: Number((0.89 + r4 * 0.08).toFixed(3)) // Độ đậm mực tự nhiên 0.89–0.97
    };
  }

  function getSelectedFontObj() {
    return FONT_OPTIONS.find((f) => f.id === certState.studentFont) || FONT_OPTIONS[0];
  }

  function formatCertDateLine() {
    const pl = (certState.place || 'Hà Nội').trim();
    const d = (certState.day || '...').trim();
    const m = (certState.month || '...').trim();
    const y = (certState.year || '....').trim();
    return pl ? `${pl}, ngày ${d} tháng ${m} năm ${y}` : `Ngày ${d} tháng ${m} năm ${y}`;
  }

  // ==================== DỰNG HTML XEM TRƯỚC TRANG A4 (CHUẨN TỈ LỆ 210 × 297 MM) ====================
  function renderSingleCertBlockHtml(studentName, studentIdx, halfHeight) {
    const asset = getUnitSavedAsset(certState.unitKey);
    const fontObj = getSelectedFontObj();
    const fullDisplayName = certState.namePrefix
      ? `${certState.namePrefix} ${studentName}`
      : studentName;
    const courseLines = String(certState.courseContent || '').split(/\r?\n/);
    const v = getNaturalStampVariation(studentIdx);
    const stampMm = Number(certState.stampDiameterMm) || 36;

    // Điều chỉnh tự động cỡ chữ nếu tên quá dài để luôn đẹp 1 dòng
    const basePt = Number(certState.studentFontSizePt) || 27;
    const lenFactor = fullDisplayName.length > 34 ? 0.78 : (fullDisplayName.length > 26 ? 0.88 : 1);
    const effectivePt = Math.round(basePt * fontObj.sizeScale * lenFactor * 10) / 10;

    // Quy chuẩn văn thư: Con dấu đỏ đè ~1/3 về phía bên trái chữ ký!
    const stampLeftOffsetMm = -(stampMm * 0.42) + v.dxMm;
    const stampTopOffsetMm = v.dyMm;

    return `
      <div class="cert-unit-block ${halfHeight ? 'is-half' : 'is-single'}">
        <div class="cert-org-block">
          ${certState.unitLine1 ? `<div class="cert-org-line">${U().escapeHtml(certState.unitLine1)}</div>` : ''}
          ${certState.unitLine2 ? `<div class="cert-org-line">${U().escapeHtml(certState.unitLine2)}</div>` : ''}
        </div>

        <div class="cert-main-heading">${U().escapeHtml(certState.certHeading || 'CHỨNG NHẬN')}</div>

        <div class="cert-student-name" style="font-family:${fontObj.cssFamily};font-weight:${fontObj.canvasWeight};font-size:${effectivePt}pt;">
          ${U().escapeHtml(fullDisplayName)}
        </div>

        <div class="cert-lead-line">${U().escapeHtml(certState.leadText || 'Đã hoàn thành khoá tập huấn')}</div>

        <div class="cert-course-block">
          ${courseLines.map((ln) => `<div class="cert-course-line">${ln.trim() ? U().escapeHtml(ln) : '&nbsp;'}</div>`).join('')}
        </div>

        <div class="cert-sign-zone-wrap">
          <div class="cert-sign-col">
            <div class="cert-date-text">${U().escapeHtml(formatCertDateLine())}</div>
            <div class="cert-signer-title">${U().escapeHtml(certState.signerTitle || 'Giám đốc')}</div>
            <div class="cert-sig-stamp-stage">
              ${asset.signature ? `<img class="cert-sig-img" src="${asset.signature}" alt="Chữ ký" />` : '<span class="cert-sig-placeholder">Chưa gắn chữ ký</span>'}
              ${asset.stamp ? `<img class="cert-stamp-img" src="${asset.stamp}" alt="Con dấu đỏ" style="width:${stampMm}mm;height:${stampMm}mm;transform:translate(calc(-50% + ${stampLeftOffsetMm}mm), calc(-50% + ${stampTopOffsetMm}mm)) rotate(${v.rotDeg}deg);opacity:${v.opacity};" />` : ''}
            </div>
            <div class="cert-signer-name">${U().escapeHtml(certState.signerName || '')}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCertificatePageHtml(pageIndex = 0) {
    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const totalPages = Math.max(1, Math.ceil(students.length / perPage));
    const safePage = Math.max(0, Math.min(pageIndex, totalPages - 1));
    certState.previewPageIdx = safePage;

    if (perPage === 1) {
      const idx = safePage;
      return `
        <div class="a4-page cert-a4-page mode-single">
          ${renderSingleCertBlockHtml(students[idx], idx, false)}
        </div>
      `;
    }

    const idx1 = safePage * 2;
    const idx2 = idx1 + 1;
    return `
      <div class="a4-page cert-a4-page mode-two">
        <div class="cert-half-slot">${renderSingleCertBlockHtml(students[idx1], idx1, true)}</div>
        ${certState.showCutLine ? '<div class="cert-cut-divider"></div>' : '<div class="cert-cut-spacer"></div>'}
        <div class="cert-half-slot">${idx2 < students.length ? renderSingleCertBlockHtml(students[idx2], idx2, true) : ''}</div>
      </div>
    `;
  }

  // ==================== XUẤT PDF HÀNG LOẠT ĐỘ PHÂN GIẢI CAO (CANVAS 2D -> jsPDF, GIỮ NGUYÊN MÀU DẤU ĐỎ & CHỮ KÝ) ====================
  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  function wrapLinesCanvas(ctx, text, maxW) {
    const out = [];
    String(text || '').split(/\r?\n/).forEach((para) => {
      const trimmed = para.trim();
      if (!trimmed) { out.push(''); return; }
      const words = trimmed.split(/\s+/);
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = `${cur} ${words[i]}`;
        if (ctx.measureText(test).width <= maxW) cur = test;
        else { out.push(cur); cur = words[i]; }
      }
      out.push(cur);
    });
    return out;
  }

  function drawSingleCertToCanvas(ctx, pageWpx, slotTopPx, slotHeightPx, mmToPx, studentName, studentIdx, sigImg, stampImg) {
    const ptToPx = (pt) => mmToPx(pt * 0.352778);
    const fontObj = getSelectedFontObj();
    const contentW = mmToPx(174);
    const centerX = pageWpx / 2;

    const fullDisplayName = certState.namePrefix
      ? `${certState.namePrefix} ${studentName}`
      : studentName;

    // 1. Đo trước tổng chiều cao khối chứng chỉ để canh GIỮA TUYỆT ĐỐI trong vùng (1 chứng chỉ/trang hoặc mỗi nửa tờ A4)!
    const orgFontPx = ptToPx(13.5);
    const orgLineH = orgFontPx * 1.32;
    const orgLines = [certState.unitLine1, certState.unitLine2].filter((x) => String(x || '').trim() !== '');
    const orgH = orgLines.length * orgLineH;

    const headFontPx = ptToPx(24);
    const headH = headFontPx * 1.25;

    const baseNamePt = Number(certState.studentFontSizePt) || 27;
    let nameFontPx = ptToPx(baseNamePt * fontObj.sizeScale);
    ctx.font = `${fontObj.canvasWeight} ${nameFontPx}px ${fontObj.cssFamily}`;
    const measuredNameW = ctx.measureText(fullDisplayName).width;
    if (measuredNameW > contentW) {
      nameFontPx = nameFontPx * (contentW / measuredNameW) * 0.98;
    }
    const nameH = nameFontPx * 1.24;

    const leadFontPx = ptToPx(14);
    const leadH = leadFontPx * 1.35;

    const courseFontPx = ptToPx(14);
    const courseLineH = courseFontPx * 1.36;
    ctx.font = `700 ${courseFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    const courseLines = wrapLinesCanvas(ctx, certState.courseContent || '', contentW);
    const courseH = Math.max(1, courseLines.length) * courseLineH;

    const dateFontPx = ptToPx(12);
    const titleFontPx = ptToPx(12.5);
    const sigBoxH = mmToPx(26);
    const signerNamePx = ptToPx(12.5);
    const signBlockH = dateFontPx * 1.45 + titleFontPx * 1.4 + sigBoxH + signerNamePx * 1.35;

    const gap1 = mmToPx(6.5);
    const gap2 = mmToPx(4.0);
    const gap3 = mmToPx(4.2);
    const gap4 = mmToPx(2.8);
    const gap5 = mmToPx(5.5);

    const totalBlockH = orgH + gap1 + headH + gap2 + nameH + gap3 + leadH + gap4 + courseH + gap5 + signBlockH;
    let y = slotTopPx + Math.max(mmToPx(6), (slotHeightPx - totalBlockH) / 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // 2. Vẽ tên đơn vị
    ctx.fillStyle = BLUE_INK;
    ctx.font = `700 ${orgFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    orgLines.forEach((ln) => {
      ctx.fillText(ln.toUpperCase(), centerX, y);
      y += orgLineH;
    });
    y += gap1;

    // 3. Vẽ CHỨNG NHẬN
    ctx.fillStyle = BLUE_INK;
    ctx.font = `700 ${headFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    ctx.fillText((certState.certHeading || 'CHỨNG NHẬN').toUpperCase(), centerX, y);
    y += headH + gap2;

    // 4. Vẽ Ông/bà: Tên học viên theo đúng font đã chọn
    ctx.fillStyle = BLUE_INK;
    ctx.font = `${fontObj.canvasWeight} ${nameFontPx}px ${fontObj.cssFamily}`;
    ctx.fillText(fullDisplayName, centerX, y);
    y += nameH + gap3;

    // 5. Vẽ dòng dẫn hoàn thành (màu đen đậm)
    ctx.fillStyle = '#111111';
    ctx.font = `700 ${leadFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    ctx.fillText(certState.leadText || 'Đã hoàn thành khoá tập huấn', centerX, y);
    y += leadH + gap4;

    // 6. Vẽ nội dung khoá học (xanh đậm, nhiều dòng)
    ctx.fillStyle = BLUE_INK;
    ctx.font = `700 ${courseFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    courseLines.forEach((ln) => {
      if (ln) ctx.fillText(ln, centerX, y);
      y += courseLineH;
    });
    y += gap5;

    // 7. Vẽ khối Ngày tháng + Chức danh + Chữ ký + Con dấu đỏ đè 1/3 chữ ký + Tên người ký ở phía phải
    const signCenterX = mmToPx(150); // Căn chuẩn bên phải giống hệt mẫu Word

    ctx.fillStyle = BLUE_INK;
    ctx.font = `italic 700 ${dateFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    ctx.fillText(formatCertDateLine(), signCenterX, y);
    y += dateFontPx * 1.45;

    ctx.font = `700 ${titleFontPx}px Arial, "Be Vietnam Pro", sans-serif`;
    ctx.fillText(certState.signerTitle || 'Giám đốc', signCenterX, y);
    y += titleFontPx * 1.4;

    const sigCenterY = y + sigBoxH * 0.52;

    // Vẽ chữ ký gốc (giữ nguyên màu mực thật!)
    if (sigImg) {
      const maxSigW = mmToPx(44);
      const maxSigH = mmToPx(24);
      const ratio = Math.min(maxSigW / (sigImg.naturalWidth || 1), maxSigH / (sigImg.naturalHeight || 1));
      const dw = (sigImg.naturalWidth || 1) * ratio;
      const dh = (sigImg.naturalHeight || 1) * ratio;
      ctx.drawImage(sigImg, signCenterX - dw / 2, sigCenterY - dh / 2, dw, dh);
    }

    // Vẽ con dấu đỏ thật đè 1/3 về bên trái chữ ký + độ lệch nhẹ tự nhiên khác nhau trên từng bản!
    if (stampImg) {
      const v = getNaturalStampVariation(studentIdx);
      const stampPx = mmToPx(Number(certState.stampDiameterMm) || 36);
      const stampCx = signCenterX - stampPx * 0.42 + mmToPx(v.dxMm);
      const stampCy = sigCenterY + mmToPx(v.dyMm);

      ctx.save();
      ctx.globalAlpha = v.opacity;
      ctx.globalCompositeOperation = 'multiply'; // Hoà trộn mực dấu đỏ chồng lên chữ ký y như đóng dấu thật!
      ctx.translate(stampCx, stampCy);
      ctx.rotate((v.rotDeg * Math.PI) / 180);
      ctx.drawImage(stampImg, -stampPx / 2, -stampPx / 2, stampPx, stampPx);
      ctx.restore();
    }

    y += sigBoxH;
    ctx.fillStyle = BLUE_INK;
    ctx.font = `700 ${signerNamePx}px Arial, "Be Vietnam Pro", sans-serif`;
    ctx.fillText((certState.signerName || '').toUpperCase(), signCenterX, y);
  }

  async function exportCertificatesPdf() {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFCtor) throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');

    // Chờ font chữ Google Fonts tải xong hoàn toàn trước khi vẽ Canvas
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }

    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const totalPages = Math.max(1, Math.ceil(students.length / perPage));
    const asset = getUnitSavedAsset(certState.unitKey);

    const ov = document.createElement('div');
    ov.className = 'pdf-progress-overlay';
    ov.innerHTML = `<div class="pdf-progress-card"><div class="pdf-spinner"></div><div id="certPdfProgLbl">Đang chuẩn bị xuất ${students.length} chứng chỉ (${totalPages} trang A4)...</div></div>`;
    document.body.appendChild(ov);

    try {
      const [sigImg, stampImg] = await Promise.all([
        loadImageSafe(asset.signature),
        loadImageSafe(asset.stamp)
      ]);

      const DPI = 240; // ~1984 × 2806 px / trang A4 — sắc nét tuyệt đối cho chữ, chữ ký & con dấu đỏ
      const mmToPx = (mm) => (mm / 25.4) * DPI;
      const pageWpx = Math.round(mmToPx(210));
      const pageHpx = Math.round(mmToPx(297));

      const canvas = document.createElement('canvas');
      canvas.width = pageWpx;
      canvas.height = pageHpx;
      const ctx = canvas.getContext('2d');

      const pdf = new jsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const lbl = ov.querySelector('#certPdfProgLbl');

      for (let p = 0; p < totalPages; p++) {
        if (lbl) lbl.textContent = `Đang tạo PDF chứng chỉ — Trang ${p + 1}/${totalPages}...`;
        await new Promise((r) => requestAnimationFrame(r));

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageWpx, pageHpx);

        if (perPage === 1) {
          drawSingleCertToCanvas(ctx, pageWpx, 0, pageHpx, mmToPx, students[p], p, sigImg, stampImg);
        } else {
          const halfH = pageHpx / 2;
          const idx1 = p * 2;
          const idx2 = idx1 + 1;
          drawSingleCertToCanvas(ctx, pageWpx, 0, halfH, mmToPx, students[idx1], idx1, sigImg, stampImg);
          if (certState.showCutLine) {
            ctx.save();
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.setLineDash([12, 10]);
            ctx.beginPath();
            ctx.moveTo(mmToPx(15), halfH);
            ctx.lineTo(pageWpx - mmToPx(15), halfH);
            ctx.stroke();
            ctx.restore();
          }
          if (idx2 < students.length) {
            drawSingleCertToCanvas(ctx, pageWpx, halfH, halfH, mmToPx, students[idx2], idx2, sigImg, stampImg);
          }
        }

        if (p > 0) pdf.addPage('a4', 'portrait');
        // Nhúng PNG không nén để giữ nguyên 100% màu con dấu đỏ & chữ ký!
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'NONE');
      }

      const today = U().getTodayParts();
      const unitTag = certState.unitKey === 'OTHER' ? 'Chứng chỉ' : `Chứng chỉ ${certState.unitKey}`;
      const fname = `${unitTag} ${today.day}.${today.month}.${today.year}.pdf`;
      pdf.save(fname);
      return { fname, count: students.length, pages: totalPages };
    } finally {
      ov.remove();
    }
  }

  function openZoomedCertPreview() {
    if (typeof hostCallbacks.openScaledA4Modal !== 'function') return;
    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const totalPages = Math.max(1, Math.ceil(students.length / perPage));
    const maxPreviewPages = Math.min(totalPages, 12);
    let html = '';
    for (let p = 0; p < maxPreviewPages; p++) {
      html += renderCertificatePageHtml(p);
    }
    hostCallbacks.openScaledA4Modal({
      title: `Xem phóng to Chứng chỉ (${students.length} học viên • ${totalPages} trang A4)`,
      htmlPages: html,
      tabId: null,
      interactive: false
    });
  }

  // ==================== GIAO DIỆN 2 CỘT (TRÁI: NHẬP LIỆU, PHẢI: XEM TRƯỚC BIỂU MẪU A4) ====================
  function renderLeftControls() {
    if (!certState.unitHydrated) applyUnitDefaultsToState(certState.unitKey);
    const asset = getUnitSavedAsset(certState.unitKey);
    const students = getStudentList();
    const totalPages = Math.max(1, Math.ceil(students.length / certState.perPage));

    return `
      <div class="ext-section-note">
        Tạo hàng loạt <strong>Chứng chỉ chiêu sinh / Chứng nhận</strong> xuất file <strong>PDF</strong> chuẩn A4 (1 hoặc 2 chứng chỉ/trang). Hỗ trợ nhập Excel (cả Unicode, VNI &amp; TCVN3 <code>.VnTime/.VnCommercial Script</code>) và tự động <strong>đóng dấu đỏ đè 1/3 chữ ký có độ lệch tự nhiên</strong> giữa các bản.
      </div>

      <!-- 1. Bố cục 1 hoặc 2 chứng chỉ/trang -->
      <div class="field-group">
        <label class="field-label">
          <span>1. Bố cục trang in A4</span>
          ${certState.perPage === 2 ? `<label style="font-weight:600;font-size:12px;display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" id="certShowCutCb" ${certState.showCutLine ? 'checked' : ''} /> Đường kẻ cắt giữa</label>` : ''}
        </label>
        <div class="seg-control" id="certPerPageSeg" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
          <button type="button" class="seg-btn ${certState.perPage === 1 ? 'active' : ''}" data-perpage="1">📄 1 chứng chỉ / trang (Canh giữa)</button>
          <button type="button" class="seg-btn ${certState.perPage === 2 ? 'active' : ''}" data-perpage="2">📑 2 chứng chỉ / trang (Chia đôi A4)</button>
        </div>
      </div>

      <!-- 2. Chọn đơn vị + Chữ ký & Con dấu đỏ đồng bộ máy chủ -->
      <div class="field-group">
        <label class="field-label">2. Chọn tên đơn vị (Tự nạp Chữ ký &amp; Con dấu đã lưu)</label>
        <select class="select-ctl" id="certUnitSel">
          <option value="CDMS" ${certState.unitKey === 'CDMS' ? 'selected' : ''}>Trung tâm Nghiên cứu Đào tạo và Phát triển Kỹ năng Quản lý (CDMS)</option>
          <option value="AMSCT" ${certState.unitKey === 'AMSCT' ? 'selected' : ''}>Công ty cổ phần Tư vấn và Đào tạo Kỹ năng Quản lý nâng cao (AMSCT)</option>
          <option value="OTHER" ${certState.unitKey === 'OTHER' ? 'selected' : ''}>Tên đơn vị khác (nhập tuỳ ý)</option>
        </select>
        <div class="form-row-2" style="margin-top:7px;gap:7px;">
          <input class="input-ctl" id="certUnitLine1Inp" placeholder="Dòng 1 tên đơn vị..." value="${U().escapeHtml(certState.unitLine1)}" />
          <input class="input-ctl" id="certUnitLine2Inp" placeholder="Dòng 2 tên đơn vị..." value="${U().escapeHtml(certState.unitLine2)}" />
        </div>
      </div>

      <!-- Hộp Chữ ký & Con dấu đỏ lưu theo từng đơn vị -->
      <div class="cert-assets-box">
        <div class="cert-assets-head">
          <strong>🖋 Chữ ký &amp; Con dấu đỏ — Đơn vị ${U().escapeHtml(certState.unitKey)}</strong>
          <button type="button" class="btn btn-xs btn-success" id="certSaveUnitAssetsBtn">☁ Lưu &amp; Đồng bộ máy chủ</button>
        </div>
        <div class="cert-assets-grid">
          <div class="cert-asset-slot">
            <div class="cert-asset-thumb" id="certSigPreviewBox">
              ${asset.signature ? `<img src="${asset.signature}" alt="Chữ ký" />` : `<span class="field-hint">Chưa có chữ ký</span>`}
            </div>
            <input type="file" id="certSigFileInp" accept="image/*" class="hidden" />
            <div style="display:flex;gap:5px;justify-content:center;">
              <button type="button" class="btn btn-xs btn-glass" id="certPickSigBtn">➕ Tải chữ ký</button>
              ${asset.signature ? `<button type="button" class="btn btn-xs btn-danger" id="certDelSigBtn">✕</button>` : ''}
            </div>
          </div>
          <div class="cert-asset-slot">
            <div class="cert-asset-thumb" id="certStampPreviewBox">
              ${asset.stamp ? `<img src="${asset.stamp}" alt="Con dấu đỏ" />` : `<span class="field-hint">Chưa có con dấu đỏ</span>`}
            </div>
            <input type="file" id="certStampFileInp" accept="image/*" class="hidden" />
            <div style="display:flex;gap:5px;justify-content:center;">
              <button type="button" class="btn btn-xs btn-danger" id="certPickStampBtn">➕ Tải con dấu đỏ</button>
              ${asset.stamp ? `<button type="button" class="btn btn-xs btn-glass" id="certDelStampBtn">✕</button>` : ''}
            </div>
          </div>
        </div>
        <div class="form-row-2" style="margin-top:8px;gap:7px;">
          <input class="input-ctl" id="certSignerTitleInp" placeholder="Chức danh ký (VD: Giám đốc)" value="${U().escapeHtml(certState.signerTitle)}" />
          <input class="input-ctl" id="certSignerNameInp" placeholder="Họ tên người ký (VD: TS. NGUYỄN THỊ HIỀN)" value="${U().escapeHtml(certState.signerName)}" />
        </div>
        <div class="ext-opt-row" style="margin:8px 0 0;">
          <label for="certStampSizeRange" style="font-size:12px;">Cỡ con dấu: <strong id="certStampSizeVal">${certState.stampDiameterMm} mm</strong></label>
          <div style="display:inline-flex;align-items:center;gap:8px;">
            <input type="range" id="certStampSizeRange" min="28" max="44" step="1" value="${certState.stampDiameterMm}" style="width:110px;accent-color:#dc2626;" />
            <button type="button" class="btn btn-xs btn-glass" id="certShuffleStampBtn" title="Tạo độ lệch tự nhiên mới cho vị trí & góc đóng dấu">🎲 Đổi vị trí dấu</button>
          </div>
        </div>
      </div>

      <!-- 3. Tên học viên & Đính kèm danh sách Excel + Chọn 4 font chữ -->
      <div class="field-group">
        <label class="field-label">
          <span>3. Danh sách học viên (<strong id="certStudentCountLbl">${students.length}</strong> người • ${totalPages} trang)</span>
          <span style="display:inline-flex;gap:5px;align-items:center;">
            <button type="button" class="btn btn-xs btn-primary" id="certImportExcelBtn">📊 Đính kèm Excel (.xlsx/.csv)</button>
            <input type="file" id="certExcelFileInp" accept=".xlsx,.csv,.txt" class="hidden" />
          </span>
        </label>
        <div class="form-row-2" style="gap:7px;margin-bottom:7px;">
          <select class="select-ctl" id="certFontSel" title="Chọn font chữ tên học viên">
            ${FONT_OPTIONS.map((f) => `<option value="${f.id}" ${certState.studentFont === f.id ? 'selected' : ''}>Font: ${U().escapeHtml(f.label)}</option>`).join('')}
          </select>
          <select class="select-ctl" id="certPrefixSel" title="Xưng hô trước tên học viên">
            <option value="Ông/bà:" ${certState.namePrefix === 'Ông/bà:' ? 'selected' : ''}>Xưng hô: Ông/bà:</option>
            <option value="Ông:" ${certState.namePrefix === 'Ông:' ? 'selected' : ''}>Xưng hô: Ông:</option>
            <option value="Bà:" ${certState.namePrefix === 'Bà:' ? 'selected' : ''}>Xưng hô: Bà:</option>
            <option value="Học viên:" ${certState.namePrefix === 'Học viên:' ? 'selected' : ''}>Xưng hô: Học viên:</option>
            <option value="" ${certState.namePrefix === '' ? 'selected' : ''}>Không hiển thị Ông/bà</option>
          </select>
        </div>
        <textarea class="textarea-ctl" id="certStudentsTextarea" rows="4" placeholder="Nhập hoặc dán danh sách học viên (mỗi dòng 1 người — tự nhận diện cả Unicode, VNI & .VnTime/.VnCommercial Script)...">${U().escapeHtml(certState.studentsText)}</textarea>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-top:5px;">
          <label style="font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="certAutoConvCb" ${certState.autoConvertLegacy ? 'checked' : ''} /> Tự đổi font VNI / TCVN3 (.VnTime) sang tiếng Việt chuẩn
          </label>
          <div style="display:inline-flex;align-items:center;gap:5px;font-size:12px;">
            <span>Cỡ tên:</span>
            <input type="range" id="certNameSizeRange" min="18" max="36" step="1" value="${certState.studentFontSizePt}" style="width:85px;accent-color:var(--primary);" />
            <strong id="certNameSizeVal">${certState.studentFontSizePt}pt</strong>
          </div>
        </div>
      </div>

      <!-- 4. Tiêu đề & Nội dung khoá học -->
      <div class="field-group">
        <label class="field-label">4. Tiêu đề &amp; Nội dung khoá học</label>
        <div class="form-row-2" style="gap:7px;margin-bottom:7px;">
          <input class="input-ctl" id="certHeadingInp" placeholder="CHỨNG NHẬN" value="${U().escapeHtml(certState.certHeading)}" />
          <input class="input-ctl" id="certLeadInp" placeholder="Đã hoàn thành khoá tập huấn" value="${U().escapeHtml(certState.leadText)}" />
        </div>
        <textarea class="textarea-ctl" id="certCourseTextarea" rows="3" placeholder="Nhập tên khoá học & nội dung (nhấn Enter để xuống dòng tương ứng trên chứng chỉ)...">${U().escapeHtml(certState.courseContent)}</textarea>
      </div>

      <!-- 5. Ngày tháng năm cấp chứng chỉ (tự điền + tích dấu mặc định theo ngày sửa) -->
      <div class="field-group">
        <label class="field-label">
          <span>5. Ngày tháng năm cấp chứng chỉ</span>
          <label style="font-size:12px;font-weight:700;color:var(--primary);display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="certPinDateCb" ${certState.pinDateDefault ? 'checked' : ''} /> Mặc định theo ngày này
          </label>
        </label>
        <div class="cert-date-grid">
          <input class="input-ctl" id="certPlaceInp" placeholder="Địa danh" value="${U().escapeHtml(certState.place)}" />
          <input class="input-ctl" id="certDayInp" placeholder="Ngày" value="${U().escapeHtml(certState.day)}" />
          <input class="input-ctl" id="certMonthInp" placeholder="Tháng" value="${U().escapeHtml(certState.month)}" />
          <input class="input-ctl" id="certYearInp" placeholder="Năm" value="${U().escapeHtml(certState.year)}" />
        </div>
      </div>

      <div class="ext-export-bar">
        <button type="button" class="btn btn-glass ext-mob-zoom-btn" id="extMobZoomBtn">👁 Xem chứng chỉ</button>
        <button type="button" class="btn btn-danger" id="certExportPdfBtn">📕 Xuất PDF chứng chỉ (${students.length} bản • ${totalPages} trang)</button>
      </div>
    `;
  }

  function renderRightPreview() {
    if (!certState.unitHydrated) applyUnitDefaultsToState(certState.unitKey);
    const students = getStudentList();
    const totalPages = Math.max(1, Math.ceil(students.length / certState.perPage));
    if (certState.previewPageIdx >= totalPages) certState.previewPageIdx = totalPages - 1;

    return `
      <div class="cert-preview-pager">
        <button type="button" class="btn btn-xs btn-glass" id="certPrevPageBtn" ${certState.previewPageIdx <= 0 ? 'disabled' : ''}>‹ Trang trước</button>
        <span style="font-size:12.5px;font-weight:700;" id="certPageStatusLbl">Trang ${certState.previewPageIdx + 1} / ${totalPages} (${students.length} học viên)</span>
        <button type="button" class="btn btn-xs btn-glass" id="certNextPageBtn" ${certState.previewPageIdx >= totalPages - 1 ? 'disabled' : ''}>Trang sau ›</button>
      </div>
      <div class="cert-a4-preview-wrap" id="certLivePreviewHost" title="Bấm vào chứng chỉ để phóng to & zoom tuỳ ý">
        ${renderCertificatePageHtml(certState.previewPageIdx)}
      </div>
      <div class="ext-preview-caption">Mỗi chứng chỉ tự động lệch nhẹ vị trí &amp; góc dấu đỏ (~1/3 chữ ký) như đóng dấu tay thật</div>
    `;
  }

  function refreshLiveCertPreview(containerEl) {
    const host = containerEl.querySelector('#certLivePreviewHost');
    if (host) {
      host.innerHTML = renderCertificatePageHtml(certState.previewPageIdx);
    }
    const students = getStudentList();
    const totalPages = Math.max(1, Math.ceil(students.length / certState.perPage));
    const cntLbl = containerEl.querySelector('#certStudentCountLbl');
    if (cntLbl) cntLbl.textContent = String(students.length);
    const stLbl = containerEl.querySelector('#certPageStatusLbl');
    if (stLbl) stLbl.textContent = `Trang ${certState.previewPageIdx + 1} / ${totalPages} (${students.length} học viên)`;
    const prevBtn = containerEl.querySelector('#certPrevPageBtn');
    const nextBtn = containerEl.querySelector('#certNextPageBtn');
    if (prevBtn) prevBtn.disabled = certState.previewPageIdx <= 0;
    if (nextBtn) nextBtn.disabled = certState.previewPageIdx >= totalPages - 1;
    const expBtn = containerEl.querySelector('#certExportPdfBtn');
    if (expBtn) expBtn.textContent = `📕 Xuất PDF chứng chỉ (${students.length} bản • ${totalPages} trang)`;
  }

  function bindEvents(containerEl, rerenderAll) {
    const refresh = () => refreshLiveCertPreview(containerEl);

    const hostPreview = containerEl.querySelector('#certLivePreviewHost');
    if (hostPreview) hostPreview.onclick = () => openZoomedCertPreview();

    const prevBtn = containerEl.querySelector('#certPrevPageBtn');
    if (prevBtn) prevBtn.onclick = () => { if (certState.previewPageIdx > 0) { certState.previewPageIdx--; refresh(); } };
    const nextBtn = containerEl.querySelector('#certNextPageBtn');
    if (nextBtn) nextBtn.onclick = () => {
      const total = Math.max(1, Math.ceil(getStudentList().length / certState.perPage));
      if (certState.previewPageIdx < total - 1) { certState.previewPageIdx++; refresh(); }
    };

    containerEl.querySelectorAll('#certPerPageSeg [data-perpage]').forEach((b) => {
      b.onclick = () => {
        certState.perPage = Number(b.dataset.perpage) === 2 ? 2 : 1;
        certState.previewPageIdx = 0;
        rerenderAll();
      };
    });

    const cutCb = containerEl.querySelector('#certShowCutCb');
    if (cutCb) cutCb.onchange = () => { certState.showCutLine = cutCb.checked; refresh(); };

    const unitSel = containerEl.querySelector('#certUnitSel');
    if (unitSel) {
      unitSel.onchange = () => {
        applyUnitDefaultsToState(unitSel.value);
        rerenderAll();
      };
    }

    const bindInput = (sel, key) => {
      const el = containerEl.querySelector(sel);
      if (el) el.oninput = () => { certState[key] = el.value; refresh(); };
    };
    bindInput('#certUnitLine1Inp', 'unitLine1');
    bindInput('#certUnitLine2Inp', 'unitLine2');
    bindInput('#certSignerTitleInp', 'signerTitle');
    bindInput('#certSignerNameInp', 'signerName');
    bindInput('#certHeadingInp', 'certHeading');
    bindInput('#certLeadInp', 'leadText');
    bindInput('#certCourseTextarea', 'courseContent');
    bindInput('#certStudentsTextarea', 'studentsText');

    // Ngày tháng + ghi nhớ ngày mặc định
    const syncDatePin = () => {
      if (certState.pinDateDefault) {
        savePinnedDate(true, certState.place, certState.day, certState.month, certState.year);
      }
      refresh();
    };
    ['#certPlaceInp:place', '#certDayInp:day', '#certMonthInp:month', '#certYearInp:year'].forEach((spec) => {
      const [sel, key] = spec.split(':');
      const el = containerEl.querySelector(sel);
      if (el) el.oninput = () => { certState[key] = el.value; syncDatePin(); };
    });
    const pinCb = containerEl.querySelector('#certPinDateCb');
    if (pinCb) {
      pinCb.onchange = () => {
        certState.pinDateDefault = pinCb.checked;
        if (pinCb.checked) {
          savePinnedDate(true, certState.place, certState.day, certState.month, certState.year);
          hostCallbacks.showToast('Đã ghim mặc định theo ngày cấp chứng chỉ này!', 'success', 2000);
        } else {
          savePinnedDate(false);
          const today = U().getTodayParts();
          certState.day = today.day;
          certState.month = today.month;
          certState.year = today.year;
          rerenderAll();
          hostCallbacks.showToast('Đã bỏ ghim — tự động dùng ngày hôm nay', 'info', 1800);
        }
      };
    }

    const fontSel = containerEl.querySelector('#certFontSel');
    if (fontSel) fontSel.onchange = () => { certState.studentFont = fontSel.value; refresh(); };
    const prefSel = containerEl.querySelector('#certPrefixSel');
    if (prefSel) prefSel.onchange = () => { certState.namePrefix = prefSel.value; refresh(); };
    const convCb = containerEl.querySelector('#certAutoConvCb');
    if (convCb) convCb.onchange = () => { certState.autoConvertLegacy = convCb.checked; refresh(); };

    const nameSizeR = containerEl.querySelector('#certNameSizeRange');
    if (nameSizeR) {
      nameSizeR.oninput = () => {
        certState.studentFontSizePt = Number(nameSizeR.value);
        const lbl = containerEl.querySelector('#certNameSizeVal');
        if (lbl) lbl.textContent = `${certState.studentFontSizePt}pt`;
        refresh();
      };
    }

    const stampSizeR = containerEl.querySelector('#certStampSizeRange');
    if (stampSizeR) {
      stampSizeR.oninput = () => {
        certState.stampDiameterMm = Number(stampSizeR.value);
        const lbl = containerEl.querySelector('#certStampSizeVal');
        if (lbl) lbl.textContent = `${certState.stampDiameterMm} mm`;
        refresh();
      };
    }

    const shuffleBtn = containerEl.querySelector('#certShuffleStampBtn');
    if (shuffleBtn) {
      shuffleBtn.onclick = () => {
        certState.stampSeed = Math.floor(Math.random() * 100000);
        refresh();
        hostCallbacks.showToast('Đã tạo độ lệch đóng dấu tự nhiên mới!', 'info', 1500);
      };
    }

    // Tải ảnh Chữ ký & Con dấu đỏ (tự tách nền giữ nguyên màu + hiệu ứng tải lên + tự lưu & đồng bộ)
    const persistUnitAssetPatch = async (patch) => {
      const cur = getUnitSavedAsset(certState.unitKey);
      const next = {
        ...cur,
        unitLine1: certState.unitLine1,
        unitLine2: certState.unitLine2,
        signerTitle: certState.signerTitle,
        signerName: certState.signerName,
        ...patch,
        updatedAt: Date.now()
      };
      await hostCallbacks.saveCertUnitAssets(certState.unitKey, next);
    };

    const pickSigBtn = containerEl.querySelector('#certPickSigBtn');
    const sigInp = containerEl.querySelector('#certSigFileInp');
    if (pickSigBtn && sigInp) {
      pickSigBtn.onclick = () => sigInp.click();
      sigInp.onchange = async () => {
        const f = sigInp.files && sigInp.files[0];
        if (!f) return;
        try {
          const png = await processStampOrSignaturePng(f, 'signature');
          sigInp.value = '';
          await hostCallbacks.playUploadAnimation(png, f.name, 1, 'Tải & tách nền chữ ký thành công');
          await persistUnitAssetPatch({ signature: png });
          rerenderAll();
          hostCallbacks.showToast(`Đã lưu & đồng bộ chữ ký cho đơn vị ${certState.unitKey}!`, 'success', 2400);
        } catch (err) {
          hostCallbacks.showToast('Lỗi tải chữ ký: ' + err.message, 'error', 3500);
        }
      };
    }
    const delSigBtn = containerEl.querySelector('#certDelSigBtn');
    if (delSigBtn) {
      delSigBtn.onclick = async () => {
        await persistUnitAssetPatch({ signature: '' });
        rerenderAll();
        hostCallbacks.showToast('Đã gỡ chữ ký của đơn vị này', 'info', 1800);
      };
    }

    const pickStampBtn = containerEl.querySelector('#certPickStampBtn');
    const stampInp = containerEl.querySelector('#certStampFileInp');
    if (pickStampBtn && stampInp) {
      pickStampBtn.onclick = () => stampInp.click();
      stampInp.onchange = async () => {
        const f = stampInp.files && stampInp.files[0];
        if (!f) return;
        try {
          const png = await processStampOrSignaturePng(f, 'stamp');
          stampInp.value = '';
          await hostCallbacks.playUploadAnimation(png, f.name, 1, 'Tải & tách nền con dấu đỏ thành công');
          await persistUnitAssetPatch({ stamp: png });
          rerenderAll();
          hostCallbacks.showToast(`Đã lưu & đồng bộ con dấu đỏ cho đơn vị ${certState.unitKey}!`, 'success', 2400);
        } catch (err) {
          hostCallbacks.showToast('Lỗi tải con dấu: ' + err.message, 'error', 3500);
        }
      };
    }
    const delStampBtn = containerEl.querySelector('#certDelStampBtn');
    if (delStampBtn) {
      delStampBtn.onclick = async () => {
        await persistUnitAssetPatch({ stamp: '' });
        rerenderAll();
        hostCallbacks.showToast('Đã gỡ con dấu của đơn vị này', 'info', 1800);
      };
    }

    const saveAssetsBtn = containerEl.querySelector('#certSaveUnitAssetsBtn');
    if (saveAssetsBtn) {
      saveAssetsBtn.onclick = async () => {
        await persistUnitAssetPatch({});
        hostCallbacks.showToast(`Đã lưu & đồng bộ thông tin, chữ ký & con dấu đơn vị ${certState.unitKey} lên máy chủ!`, 'success', 2600);
      };
    }

    // Nhập danh sách học viên từ Excel (.xlsx) / CSV
    const excelBtn = containerEl.querySelector('#certImportExcelBtn');
    const excelInp = containerEl.querySelector('#certExcelFileInp');
    if (excelBtn && excelInp) {
      excelBtn.onclick = () => excelInp.click();
      excelInp.onchange = async () => {
        const f = excelInp.files && excelInp.files[0];
        if (!f) return;
        try {
          const names = await parseStudentsFromExcelOrCsv(f);
          excelInp.value = '';
          await hostCallbacks.playUploadAnimation('', f.name, 1, `Đã nạp ${names.length} học viên từ danh sách Excel`);
          certState.studentsText = names.join('\n');
          certState.previewPageIdx = 0;
          rerenderAll();
          hostCallbacks.showToast(`Đã nạp ${names.length} học viên (tự chuẩn hoá Unicode/VNI/.VnTime)!`, 'success', 2800);
        } catch (err) {
          excelInp.value = '';
          hostCallbacks.showToast('Lỗi đọc danh sách: ' + err.message, 'error', 4200);
        }
      };
    }

    // Xuất PDF hàng loạt
    const expBtn = containerEl.querySelector('#certExportPdfBtn');
    if (expBtn) {
      expBtn.onclick = async () => {
        try {
          const res = await exportCertificatesPdf();
          hostCallbacks.showToast(`Xuất thành công "${res.fname}" (${res.count} chứng chỉ • ${res.pages} trang)!`, 'success', 3200);
        } catch (err) {
          hostCallbacks.showToast('Lỗi xuất PDF: ' + err.message, 'error', 4000);
        }
      };
    }
  }

  function init(callbacks = {}) {
    hostCallbacks = { ...hostCallbacks, ...callbacks };
  }

  function onRemoteAssetsSynced() {
    applyUnitDefaultsToState(certState.unitKey);
  }

  return {
    init,
    onRemoteAssetsSynced,
    renderLeftControls,
    renderRightPreview,
    bindEvents,
    openZoomedCertPreview,
    smartConvertToUnicode
  };
})();
