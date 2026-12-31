window.CertificateBuilder = (() => {
  const BLUE_INK = '#2F5496'; // Màu xanh chuẩn theo file mẫu Word (RGB 47, 84, 150)
  const STYLES_STORAGE_KEY = 'qtdt_cert_styles_v2';
  const CUSTOM_FONTS_DB_KEY = 'customCertFonts';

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

  // CHÚ Ý: TUYỆT ĐỐI CHỈ DÙNG DẤU NHÁY ĐƠN (') TRONG cssFamily ĐỂ KHÔNG BAO GIỜ PHÁ THUỘC TÍNH style="..." CỦA HTML!
  const BUILTIN_FONT_OPTIONS = [
    // 1. Font viết tay thư pháp & kiểu .Vn* (Unicode chuẩn — đủ dấu tiếng Việt trên mọi PC & điện thoại)
    { id: 'vn_script', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: '.VnCommercial Script (Thư pháp cổ điển)', cssFamily: "'Great Vibes', 'Dancing Script', cursive", loadName: 'Great Vibes', defaultWeight: 400, sizeScale: 1.32, singleWeight400: true },
    { id: 'imperial_script', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Imperial Script (Thư pháp nghiêng kiểu .Vn)', cssFamily: "'Imperial Script', 'Great Vibes', cursive", loadName: 'Imperial Script', defaultWeight: 400, sizeScale: 1.38, singleWeight400: true },
    { id: 'corinthia', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Corinthia (Thư pháp thanh thoát)', cssFamily: "'Corinthia', 'Great Vibes', cursive", loadName: 'Corinthia', defaultWeight: 700, sizeScale: 1.36 },
    { id: 'montecarlo', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'MonteCarlo (Thư pháp giấy khen trang trọng)', cssFamily: "'MonteCarlo', 'Great Vibes', cursive", loadName: 'MonteCarlo', defaultWeight: 400, sizeScale: 1.34, singleWeight400: true },
    { id: 'beau_rivage', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Beau Rivage (Thư pháp bút máy nghiêng)', cssFamily: "'Beau Rivage', 'Great Vibes', cursive", loadName: 'Beau Rivage', defaultWeight: 400, sizeScale: 1.32, singleWeight400: true },
    { id: 'allura', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Allura (Thư pháp bay bổng mềm mại)', cssFamily: "'Allura', 'Great Vibes', cursive", loadName: 'Allura', defaultWeight: 400, sizeScale: 1.34, singleWeight400: true },
    { id: 'style_script', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Style Script (Viết tay nghiêng rõ dấu)', cssFamily: "'Style Script', 'Dancing Script', cursive", loadName: 'Style Script', defaultWeight: 400, sizeScale: 1.24, singleWeight400: true },
    { id: 'dancing_script', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Dancing Script (Viết tay mềm mại)', cssFamily: "'Dancing Script', cursive", loadName: 'Dancing Script', defaultWeight: 700, sizeScale: 1.18 },
    { id: 'charm', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Charm (Viết tay nghiêng cổ điển)', cssFamily: "'Charm', 'Dancing Script', cursive", loadName: 'Charm', defaultWeight: 700, sizeScale: 1.12 },
    { id: 'pacifico', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Pacifico (Viết tay nét cọ đậm)', cssFamily: "'Pacifico', 'Dancing Script', cursive", loadName: 'Pacifico', defaultWeight: 400, sizeScale: 0.94, singleWeight400: true },
    { id: 'sriracha', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: 'Sriracha (Viết tay bút dạ rõ chữ)', cssFamily: "'Sriracha', 'Dancing Script', cursive", loadName: 'Sriracha', defaultWeight: 400, sizeScale: 0.98, singleWeight400: true },
    { id: 'vn_time', group: 'Font viết tay thư pháp kiểu VN (Unicode — chuẩn tiếng Việt)', label: '.VnTime (Có chân cổ điển)', cssFamily: "'Tinos', 'Times New Roman', Times, serif", loadName: 'Tinos', defaultWeight: 700, sizeScale: 1.0 },

    // 2. Font gốc máy tính Windows TCVN3 (tự nhận diện nếu máy đang cài)
    { id: 'vn_script_local', group: 'Font gốc Windows TCVN3 (cần đã cài trên PC)', label: '.VnCommercial Script (Gốc máy tính)', localFontName: '.VnCommercial Script', isLegacyTcvn3: true, cssFamily: "'.VnCommercial Script', 'Great Vibes', 'Dancing Script', cursive", fallbackCssFamily: "'Great Vibes', 'Dancing Script', cursive", loadName: 'Great Vibes', defaultWeight: 400, sizeScale: 1.08, fallbackSizeScale: 1.32 },
    { id: 'vn_time_local', group: 'Font gốc Windows TCVN3 (cần đã cài trên PC)', label: '.VnTime (Gốc máy tính)', localFontName: '.VnTime', isLegacyTcvn3: true, cssFamily: "'.VnTime', 'Tinos', 'Times New Roman', Times, serif", fallbackCssFamily: "'Tinos', 'Times New Roman', Times, serif", loadName: 'Tinos', defaultWeight: 400, sizeScale: 1.04, fallbackSizeScale: 1.0 },

    // 3. Font văn phòng chuẩn (như trên Microsoft Word)
    { id: 'arial', group: 'Font văn phòng chuẩn (như trên Word)', label: 'Arial', cssFamily: "Arial, 'Be Vietnam Pro', Helvetica, sans-serif", loadName: 'Be Vietnam Pro', defaultWeight: 700, sizeScale: 1.0 },
    { id: 'times', group: 'Font văn phòng chuẩn (như trên Word)', label: 'Times New Roman', cssFamily: "'Times New Roman', 'Tinos', Times, serif", loadName: 'Tinos', defaultWeight: 700, sizeScale: 1.04 },
    { id: 'tahoma', group: 'Font văn phòng chuẩn (như trên Word)', label: 'Tahoma', cssFamily: "Tahoma, 'Be Vietnam Pro', sans-serif", loadName: 'Be Vietnam Pro', defaultWeight: 700, sizeScale: 0.96 },
    { id: 'verdana', group: 'Font văn phòng chuẩn (như trên Word)', label: 'Verdana', cssFamily: "Verdana, 'Be Vietnam Pro', sans-serif", loadName: 'Be Vietnam Pro', defaultWeight: 700, sizeScale: 0.92 },
    { id: 'georgia', group: 'Font văn phòng chuẩn (như trên Word)', label: 'Georgia', cssFamily: "Georgia, 'Noto Serif', serif", loadName: 'Noto Serif', defaultWeight: 700, sizeScale: 0.98 },
    { id: 'courier', group: 'Font văn phòng chuẩn (như trên Word)', label: 'Courier New', cssFamily: "'Courier New', monospace", loadName: '', defaultWeight: 700, sizeScale: 0.94 },

    // 4. Font hiện đại & thiết kế chứng chỉ (đủ dấu tiếng Việt)
    { id: 'be_vietnam', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Be Vietnam Pro', cssFamily: "'Be Vietnam Pro', Arial, sans-serif", loadName: 'Be Vietnam Pro', defaultWeight: 700, sizeScale: 0.96 },
    { id: 'roboto', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Roboto', cssFamily: "'Roboto', Arial, sans-serif", loadName: 'Roboto', defaultWeight: 700, sizeScale: 0.98 },
    { id: 'open_sans', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Open Sans', cssFamily: "'Open Sans', Arial, sans-serif", loadName: 'Open Sans', defaultWeight: 700, sizeScale: 0.96 },
    { id: 'montserrat', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Montserrat', cssFamily: "'Montserrat', Arial, sans-serif", loadName: 'Montserrat', defaultWeight: 700, sizeScale: 0.95 },
    { id: 'noto_serif', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Noto Serif', cssFamily: "'Noto Serif', 'Times New Roman', serif", loadName: 'Noto Serif', defaultWeight: 700, sizeScale: 0.98 },
    { id: 'playfair', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Playfair Display', cssFamily: "'Playfair Display', 'Noto Serif', serif", loadName: 'Playfair Display', defaultWeight: 700, sizeScale: 1.02 },
    { id: 'lora', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Lora', cssFamily: "'Lora', 'Noto Serif', serif", loadName: 'Lora', defaultWeight: 700, sizeScale: 1.0 },
    { id: 'merriweather', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'Merriweather', cssFamily: "'Merriweather', 'Noto Serif', serif", loadName: 'Merriweather', defaultWeight: 700, sizeScale: 0.92 },
    { id: 'eb_garamond', group: 'Font thiết kế & chứng chỉ (đủ dấu tiếng Việt)', label: 'EB Garamond', cssFamily: "'EB Garamond', 'Noto Serif', serif", loadName: 'EB Garamond', defaultWeight: 700, sizeScale: 1.08 }
  ];

  // 9 thành phần chữ trong biểu mẫu — mọi dòng đều tuỳ chỉnh độc lập như trên Microsoft Word!
  const TEXT_BLOCKS = [
    { key: 'org', label: 'Tên đơn vị', short: 'Đơn vị' },
    { key: 'heading', label: 'Tiêu đề (CHỨNG NHẬN)', short: 'Tiêu đề' },
    { key: 'prefix', label: 'Xưng hô (Ông/bà:)', short: 'Xưng hô' },
    { key: 'student', label: 'Tên học viên', short: 'Tên HV' },
    { key: 'lead', label: 'Dòng dẫn hoàn thành', short: 'Dòng dẫn' },
    { key: 'course', label: 'Nội dung khoá học', short: 'Khoá học' },
    { key: 'date', label: 'Ngày tháng năm', short: 'Ngày cấp' },
    { key: 'signerTitle', label: 'Chức danh ký', short: 'Chức danh' },
    { key: 'signerName', label: 'Tên người ký', short: 'Người ký' }
  ];

  const DEFAULT_BLOCK_STYLES = {
    org:         { fontId: 'arial',     sizePt: 13.5, bold: true,  italic: false, underline: false, uppercase: true,  color: BLUE_INK,  align: 'center' },
    heading:     { fontId: 'arial',     sizePt: 24,   bold: true,  italic: false, underline: false, uppercase: true,  color: BLUE_INK,  align: 'center' },
    prefix:      { fontId: 'vn_script', sizePt: 27,   bold: false, italic: false, underline: false, uppercase: false, color: BLUE_INK,  align: 'center' },
    student:     { fontId: 'vn_script', sizePt: 27,   bold: false, italic: false, underline: false, uppercase: false, color: BLUE_INK,  align: 'center' },
    lead:        { fontId: 'arial',     sizePt: 14,   bold: true,  italic: false, underline: false, uppercase: false, color: '#111111', align: 'center' },
    course:      { fontId: 'arial',     sizePt: 14,   bold: true,  italic: false, underline: false, uppercase: false, color: BLUE_INK,  align: 'center' },
    date:        { fontId: 'arial',     sizePt: 12,   bold: true,  italic: true,  underline: false, uppercase: false, color: BLUE_INK,  align: 'center' },
    signerTitle: { fontId: 'arial',     sizePt: 12.5, bold: true,  italic: false, underline: false, uppercase: false, color: BLUE_INK,  align: 'center' },
    signerName:  { fontId: 'arial',     sizePt: 12.5, bold: true,  italic: false, underline: false, uppercase: true,  color: BLUE_INK,  align: 'center' }
  };

  function cloneDefaultStyles() {
    return JSON.parse(JSON.stringify(DEFAULT_BLOCK_STYLES));
  }

  function mergeStylesWithDefaults(raw) {
    const base = cloneDefaultStyles();
    if (!raw || typeof raw !== 'object') return base;
    TEXT_BLOCKS.forEach(({ key }) => {
      if (raw[key] && typeof raw[key] === 'object') {
        base[key] = {
          ...base[key],
          ...raw[key],
          sizePt: Math.max(8, Math.min(72, Number(raw[key].sizePt) || base[key].sizePt)),
          align: ['left', 'center', 'right'].includes(raw[key].align) ? raw[key].align : base[key].align
        };
      }
    });
    return base;
  }

  function loadSavedStylesLocal() {
    try {
      const raw = localStorage.getItem(STYLES_STORAGE_KEY);
      if (raw) return mergeStylesWithDefaults(JSON.parse(raw));
    } catch (_) {}
    return cloneDefaultStyles();
  }

  function saveStylesLocal() {
    try {
      localStorage.setItem(STYLES_STORAGE_KEY, JSON.stringify(certState.styles));
    } catch (_) {}
  }

  // ==================== BỘ CHUYỂN ĐỔI HAI CHIỀU TCVN3 (.VnTime / .VnCommercial Script) <-> UNICODE & VNI -> UNICODE ====================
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
  const UNI_TO_TCVN3 = {};
  Object.keys(TCVN3_MAP).forEach((k) => { UNI_TO_TCVN3[TCVN3_MAP[k]] = k; });
  const UPPER_ACCENT_FALLBACK = {
    'À': 'A', 'Á': 'A', 'Ả': 'A', 'Ã': 'A', 'Ạ': 'A',
    'Ằ': '¡', 'Ắ': '¡', 'Ẳ': '¡', 'Ẵ': '¡', 'Ặ': '¡',
    'Ầ': '¢', 'Ấ': '¢', 'Ẩ': '¢', 'Ẫ': '¢', 'Ậ': '¢',
    'È': 'E', 'É': 'E', 'Ẻ': 'E', 'Ẽ': 'E', 'Ẹ': 'E',
    'Ề': '£', 'Ế': '£', 'Ể': '£', 'Ễ': '£', 'Ệ': '£',
    'Ì': 'I', 'Í': 'I', 'Ỉ': 'I', 'Ĩ': 'I', 'Ị': 'I',
    'Ò': 'O', 'Ó': 'O', 'Ỏ': 'O', 'Õ': 'O', 'Ọ': 'O',
    'Ồ': '¤', 'Ố': '¤', 'Ổ': '¤', 'Ỗ': '¤', 'Ộ': '¤',
    'Ờ': '¥', 'Ớ': '¥', 'Ở': '¥', 'Ỡ': '¥', 'Ợ': '¥',
    'Ù': 'U', 'Ú': 'U', 'Ủ': 'U', 'Ũ': 'U', 'Ụ': 'U',
    'Ừ': '¦', 'Ứ': '¦', 'Ử': '¦', 'Ữ': '¦', 'Ự': '¦',
    'Ỳ': 'Y', 'Ý': 'Y', 'Ỷ': 'Y', 'Ỹ': 'Y', 'Ỵ': 'Y'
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

  function looksLikeTcvn3(str) {
    if (!str) return false;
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
  function convertUnicodeToTcvn3(str) {
    let out = '';
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      out += UNI_TO_TCVN3[ch] || UPPER_ACCENT_FALLBACK[ch] || ch;
    }
    return out;
  }
  function convertVniToUnicode(str) {
    let out = '';
    for (let i = 0; i < str.length;) {
      const two = i + 1 < str.length ? str.slice(i, i + 2) : '';
      if (two && VNI_MAP_2[two]) { out += VNI_MAP_2[two]; i += 2; }
      else { out += VNI_MAP_1[str[i]] || str[i]; i += 1; }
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

  // ==================== CUSTOM UPLOADED FONTS (.ttf / .otf / .woff2) & LOCAL FONT DETECTION ====================
  const localFontCache = new Map();
  let customFonts = []; // [{ id, label, familyRaw, isLegacyTcvn3, dataUrl }]
  let customFontsLoaded = false;

  function sanitizeCssFontFamily(raw) {
    return String(raw || 'Arial, sans-serif').replace(/"/g, "'");
  }

  function isLocalFontInstalled(fontName) {
    if (!fontName) return false;
    if (localFontCache.has(fontName)) return localFontCache.get(fontName);
    let installed = false;
    try {
      const c = document.createElement('canvas');
      const ctx = c.getContext('2d');
      const sample = 'mmmmmmmmmmWWWWWWWWWW0123456789';
      installed = ['monospace', 'serif', 'sans-serif'].some((base) => {
        ctx.font = `72px ${base}`;
        const baseW = ctx.measureText(sample).width;
        ctx.font = `72px '${fontName}', ${base}`;
        return Math.abs(ctx.measureText(sample).width - baseW) > 1.0;
      });
    } catch (_) {}
    localFontCache.set(fontName, installed);
    return installed;
  }

  function getAllFontOptions() {
    const customs = customFonts.map((cf) => ({
      id: cf.id,
      group: 'Font bạn đã tải lên (.ttf / .otf / .woff2)',
      label: cf.label + (cf.isLegacyTcvn3 ? ' [TCVN3]' : ''),
      cssFamily: `'${cf.familyRaw.replace(/'/g, '')}', 'Be Vietnam Pro', Arial, sans-serif`,
      familyRaw: cf.familyRaw,
      isCustom: true,
      isLegacyTcvn3: !!cf.isLegacyTcvn3,
      defaultWeight: 400,
      sizeScale: cf.isLegacyTcvn3 ? 1.08 : 1.0
    }));
    return [...BUILTIN_FONT_OPTIONS, ...customs];
  }

  function getFontOptionById(fontId) {
    const all = getAllFontOptions();
    return all.find((f) => f.id === fontId) || BUILTIN_FONT_OPTIONS[0];
  }

  // Trả về cssFamily an toàn (dùng nháy đơn!), sizeScale thực tế, và text đã mã hoá (Unicode hay TCVN3 nếu là font .Vn* thật)
  function resolveRenderStyle(styleObj, rawText) {
    const fObj = getFontOptionById(styleObj.fontId);
    let useLegacy = false;
    let cssFamily = fObj.cssFamily;
    let sizeScale = fObj.sizeScale || 1;
    let fallbackNotice = '';

    if (fObj.isLegacyTcvn3) {
      if (fObj.isCustom) {
        useLegacy = true;
      } else if (isLocalFontInstalled(fObj.localFontName)) {
        useLegacy = true;
      } else {
        cssFamily = fObj.fallbackCssFamily || "'Great Vibes', 'Dancing Script', cursive";
        sizeScale = fObj.fallbackSizeScale || 1.25;
        fallbackNotice = `Máy này chưa cài ${fObj.localFontName} gốc — đang hiển thị bản Unicode tương đương.`;
      }
    }

    let text = String(rawText ?? '');
    if (styleObj.uppercase) text = text.toLocaleUpperCase('vi-VN');
    if (useLegacy) text = convertUnicodeToTcvn3(text);

    return {
      fObj,
      cssFamily: sanitizeCssFontFamily(cssFamily),
      fontWeight: styleObj.bold ? '700' : '400',
      fontStyle: styleObj.italic ? 'italic' : 'normal',
      textDecoration: styleObj.underline ? 'underline' : 'none',
      color: styleObj.color || BLUE_INK,
      align: ['left', 'center', 'right'].includes(styleObj.align) ? styleObj.align : 'center',
      effectivePt: Math.round((Number(styleObj.sizePt) || 14) * sizeScale * 10) / 10,
      text,
      useLegacy,
      fallbackNotice
    };
  }

  function buildInlineTextStyle(resolved, overridePt = null) {
    const pt = overridePt !== null ? overridePt : resolved.effectivePt;
    return [
      `font-family:${resolved.cssFamily}`,
      `font-weight:${resolved.fontWeight}`,
      `font-style:${resolved.fontStyle}`,
      `text-decoration:${resolved.textDecoration}`,
      `font-size:${pt}pt`,
      `color:${resolved.color}`,
      `text-align:${resolved.align}`
    ].join(';');
  }

  async function registerFontFaceFromDataUrl(familyRaw, dataUrl) {
    if (!window.FontFace || !document.fonts) return false;
    try {
      const ff = new FontFace(familyRaw, `url(${dataUrl})`);
      const loaded = await ff.load();
      document.fonts.add(loaded);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function loadCustomFontsFromDB() {
    if (customFontsLoaded) return;
    customFontsLoaded = true;
    try {
      const DB = window.AppDB;
      if (!DB || !DB.get) return;
      const saved = await DB.get(CUSTOM_FONTS_DB_KEY, []);
      if (Array.isArray(saved) && saved.length > 0) {
        customFonts = saved;
        await Promise.allSettled(
          customFonts.map((cf) => registerFontFaceFromDataUrl(cf.familyRaw, cf.dataUrl))
        );
      }
    } catch (_) {}
  }

  async function ensureFontsLoadedForCert() {
    await loadCustomFontsFromDB();
    if (!document.fonts || !document.fonts.load) return false;
    const loads = [];
    const seen = new Set();
    Object.values(certState.styles).forEach((s) => {
      const fObj = getFontOptionById(s.fontId);
      const target = fObj.isCustom ? fObj.familyRaw : (fObj.loadName || '');
      if (!target || seen.has(target)) return;
      seen.add(target);
      const alreadyReady = document.fonts.check ? document.fonts.check(`400 28px '${target}'`) : false;
      if (!alreadyReady) {
        loads.push(document.fonts.load(`400 28px '${target}'`).catch(() => null));
        if (!fObj.singleWeight400) {
          loads.push(document.fonts.load(`700 28px '${target}'`).catch(() => null));
          loads.push(document.fonts.load(`italic 700 28px '${target}'`).catch(() => null));
        }
      }
    });
    if (loads.length === 0) return false;
    await Promise.race([
      Promise.allSettled(loads),
      new Promise((res) => setTimeout(res, 3500))
    ]);
    return true;
  }

  // ==================== STATE & DEFAULT DATE PIN ====================
  function loadPinnedDate() {
    try {
      const raw = localStorage.getItem('qtdt_cert_pinned_date');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.enabled && parsed.day && parsed.month && parsed.year) return parsed;
      }
    } catch (_) {}
    return null;
  }

  function savePinnedDate(enabled, place, day, month, year) {
    try {
      if (enabled) localStorage.setItem('qtdt_cert_pinned_date', JSON.stringify({ enabled: true, place, day, month, year }));
      else localStorage.removeItem('qtdt_cert_pinned_date');
    } catch (_) {}
  }

  function getInitialDateFields() {
    const pinned = loadPinnedDate();
    if (pinned) {
      return { place: pinned.place || 'Hà Nội', day: pinned.day, month: pinned.month, year: pinned.year, pinDateDefault: true };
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
    perPage: 1,
    showCutLine: false,
    unitKey: 'CDMS',
    unitLine1: DEFAULT_UNIT_META.CDMS.unitLine1,
    unitLine2: DEFAULT_UNIT_META.CDMS.unitLine2,
    certHeading: 'CHỨNG NHẬN',
    namePrefix: 'Ông/bà:',
    syncPrefixWithStudent: true,
    activeStyleBlock: 'student',
    styles: loadSavedStylesLocal(),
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

  // ==================== ĐỌC & LƯU TÀI NGUYÊN THEO TỪNG ĐƠN VỊ ====================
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
      stamp: saved.stamp || '',
      styles: saved.styles || null
    };
  }

  function applyUnitDefaultsToState(unitKey) {
    const asset = getUnitSavedAsset(unitKey);
    certState.unitKey = unitKey;
    certState.unitLine1 = asset.unitLine1;
    certState.unitLine2 = asset.unitLine2;
    certState.signerTitle = asset.signerTitle || 'Giám đốc';
    certState.signerName = asset.signerName || '';
    if (asset.styles && typeof asset.styles === 'object') {
      certState.styles = mergeStylesWithDefaults(asset.styles);
      saveStylesLocal();
    }
    certState.unitHydrated = true;
  }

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
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;
          let hasAlphaZero = false;
          for (let i = 3; i < d.length; i += 16) {
            if (d[i] < 20) { hasAlphaZero = true; break; }
          }
          if (!hasAlphaZero) {
            // Lấy mẫu màu nền giấy thực tế từ 4 viền ngoài (xử lý sạch cả nền trắng tinh lẫn ảnh chụp giấy hơi ngả vàng/xám!)
            const padX = Math.max(4, Math.round(w * 0.08));
            const padY = Math.max(4, Math.round(h * 0.08));
            const stepX = Math.max(1, Math.floor(w / 40));
            const stepY = Math.max(1, Math.floor(h / 40));
            const sR = [], sG = [], sB = [];
            for (let y = 0; y < h; y += stepY) {
              for (let x = 0; x < w; x += stepX) {
                if (x < padX || x >= w - padX || y < padY || y >= h - padY) {
                  const p = (y * w + x) * 4;
                  sR.push(d[p]); sG.push(d[p + 1]); sB.push(d[p + 2]);
                }
              }
            }
            const pct75 = (arr) => {
              if (!arr.length) return 255;
              arr.sort((a, b) => a - b);
              return arr[Math.floor(arr.length * 0.75)];
            };
            const bgR = pct75(sR), bgG = pct75(sG), bgB = pct75(sB);
            const bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;

            if (bgLum > 145) {
              if (kind === 'stamp') {
                // Con dấu đỏ: bảo vệ tuyệt đối nét mực đỏ/hồng đậm, xoá sạch nền trắng/giấy kể cả vùng trắng bên trong vòng tròn dấu!
                const lumFloor = Math.min(bgLum - 28, 210);
                const softFloor = Math.min(bgLum - 45, 195);
                for (let i = 0; i < d.length; i += 4) {
                  const r = d[i], g = d[i + 1], b = d[i + 2];
                  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                  const sat = Math.max(r, g, b) - Math.min(r, g, b);
                  const redness = r - Math.max(g, b);
                  const distBg = Math.hypot(r - bgR, g - bgG, b - bgB);
                  if (redness < 14 && (distBg < 42 || (lum > lumFloor && sat < 34))) {
                    d[i + 3] = 0;
                  } else if (redness < 32 && lum > softFloor && distBg < 68) {
                    const tRed = Math.max(0, Math.min(1, (redness - 10) / 24));
                    const tDist = Math.max(0, Math.min(1, (distBg - 30) / 42));
                    d[i + 3] = Math.round(Math.max(tRed, tDist) * d[i + 3]);
                  }
                }
              } else {
                // Chữ ký: bảo vệ toàn bộ nét mực xanh/đen gốc, tự xoá nền giấy trắng/xám/hơi tối với biên khử răng cưa mượt!
                const lumCut = Math.max(145, Math.min(220, bgLum - 24));
                for (let i = 0; i < d.length; i += 4) {
                  const r = d[i], g = d[i + 1], b = d[i + 2];
                  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                  const sat = Math.max(r, g, b) - Math.min(r, g, b);
                  const distBg = Math.hypot(r - bgR, g - bgG, b - bgB);
                  if ((distBg < 36 && lum > lumCut - 10) || (lum > lumCut + 8 && sat < 30)) {
                    d[i + 3] = 0;
                  } else if (lum > lumCut - 36 && sat < 36 && distBg < 72) {
                    const tLum = Math.max(0, Math.min(1, (lumCut + 8 - lum) / 44));
                    const tDist = Math.max(0, Math.min(1, (distBg - 28) / 44));
                    d[i + 3] = Math.round(Math.max(tLum, tDist) * d[i + 3]);
                  }
                }
              }
              ctx.putImageData(imgData, 0, 0);
            }
          }

          const fd = ctx.getImageData(0, 0, w, h).data;
          let minX = w, minY = h, maxX = 0, maxY = 0, found = false;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (fd[(y * w + x) * 4 + 3] > 18) {
                if (x < minX) minX = x; if (x > maxX) maxX = x;
                if (y < minY) minY = y; if (y > maxY) maxY = y;
                found = true;
              }
            }
          }
          if (!found) return resolve(c.toDataURL('image/png'));

          const pad = 6;
          const sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
          const sw = Math.min(w - sx, (maxX - minX) + pad * 2);
          const sh = Math.min(h - sy, (maxY - minY) + pad * 2);
          let outW = Math.max(1, sw), outH = Math.max(1, sh), outUrl = '';
          for (let step = 0; step < 5; step++) {
            const outC = document.createElement('canvas');
            outC.width = outW; outC.height = outH;
            const oCtx = outC.getContext('2d');
            oCtx.imageSmoothingEnabled = true; oCtx.imageSmoothingQuality = 'high';
            oCtx.drawImage(c, sx, sy, sw, sh, 0, 0, outW, outH);
            outUrl = outC.toDataURL('image/png');
            if (outUrl.length <= 42000 || Math.max(outW, outH) <= 220) break;
            outW = Math.round(outW * 0.82); outH = Math.round(outH * 0.82);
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
        rows.push(line.split(/[,\t;]/).map((c) => c.replace(/^"|"$/g, '').trim()));
      });
    } else if (ext.endsWith('.xlsx')) {
      if (!window.ExcelJS) throw new Error('Thư viện đọc Excel (.xlsx) chưa tải xong. Vui lòng thử lại sau giây lát.');
      const buf = await file.arrayBuffer();
      const wb = new window.ExcelJS.Workbook();
      await wb.xlsx.load(buf);
      const ws = wb.worksheets[0];
      if (!ws) throw new Error('Tệp Excel không có trang tính nào.');
      ws.eachRow({ includeEmpty: false }, (row) => {
        const vals = [];
        for (let c = 1; c <= Math.max(row.cellCount, 12); c++) vals.push(extractExcelCellText(row.getCell(c).value));
        if (vals.some((v) => v !== '')) rows.push(vals);
      });
    } else {
      throw new Error('Vui lòng chọn tệp Excel (.xlsx) hoặc (.csv / .txt). Nếu tệp đang là .xls cũ, hãy lưu lại dạng .xlsx trong Excel.');
    }
    if (rows.length === 0) throw new Error('Không tìm thấy dữ liệu nào trong tệp.');

    let headerRowIdx = -1, fullNameCol = -1, firstCol = -1, lastCol = -1;
    for (let r = 0; r < Math.min(rows.length, 15); r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const norm = U().normalizeText(smartConvertToUnicode(row[c])).trim();
        if (!norm) continue;
        if (norm.includes('ho va ten') || norm.includes('ho ten') || norm.includes('ten hoc vien') || norm.startsWith('ho_va_ten')) {
          headerRowIdx = r; fullNameCol = c; break;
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
        const nm = cleanStudentName(`${rows[r][firstCol] || ''} ${rows[r][lastCol] || ''}`);
        if (nm && !/^\d+$/.test(nm)) names.push(nm);
      }
    } else {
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
    if (names.length === 0) throw new Error('Không tìm thấy cột Họ và tên học viên hợp lệ trong tệp Excel.');
    return names;
  }

  function getStudentList() {
    const out = [];
    String(certState.studentsText || '').split(/\r?\n/).forEach((ln) => {
      const cleaned = cleanStudentName(ln);
      if (cleaned) out.push(cleaned);
    });
    return out.length > 0 ? out : ['Nguyễn Thành Tâm'];
  }

  // ==================== ĐỘ LỆCH TỰ NHIÊN CON DẤU ĐỎ ĐÈ 1/3 CHỮ KÝ ====================
  function seededRandom(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
    return x - Math.floor(x);
  }
  function getNaturalStampVariation(studentIdx) {
    const base = certState.stampSeed + (studentIdx + 1) * 97;
    return {
      dxMm: Number(((seededRandom(base + 1) * 2 - 1) * 2.2).toFixed(2)),
      dyMm: Number(((seededRandom(base + 2) * 2 - 1) * 1.8).toFixed(2)),
      rotDeg: Number(((seededRandom(base + 3) * 2 - 1) * 6.8).toFixed(2)),
      opacity: Number((0.89 + seededRandom(base + 4) * 0.08).toFixed(3))
    };
  }

  function formatCertDateLine() {
    const pl = (certState.place || 'Hà Nội').trim();
    const d = (certState.day || '...').trim();
    const m = (certState.month || '...').trim();
    const y = (certState.year || '....').trim();
    return pl ? `${pl}, ngày ${d} tháng ${m} năm ${y}` : `Ngày ${d} tháng ${m} năm ${y}`;
  }

  // ==================== DỰNG HTML XEM TRƯỚC TRANG A4 (KHỚP 100% STYLE TỪNG PHẦN TỬ) ====================
  function renderSingleCertBlockHtml(studentName, studentIdx, halfHeight, interactive = false) {
    const asset = getUnitSavedAsset(certState.unitKey);
    const st = certState.styles;
    const activeKey = interactive ? certState.activeStyleBlock : '';

    const clsFor = (base, key) => `${base}${interactive ? ' cert-editable' : ''}${activeKey === key ? ' is-selected-block' : ''}`;
    const pickAttr = (key) => interactive ? ` data-cert-pick="${key}" title="Bấm để chỉnh font & kiểu chữ mục này"` : '';

    const rOrg1 = resolveRenderStyle(st.org, certState.unitLine1 || '');
    const rOrg2 = resolveRenderStyle(st.org, certState.unitLine2 || '');
    const rHead = resolveRenderStyle(st.heading, certState.certHeading || 'CHỨNG NHẬN');
    const rPref = resolveRenderStyle(st.prefix, certState.namePrefix || '');
    const rStud = resolveRenderStyle(st.student, studentName);
    const rLead = resolveRenderStyle(st.lead, certState.leadText || 'Đã hoàn thành khoá tập huấn');
    const rDate = resolveRenderStyle(st.date, formatCertDateLine());
    const rTitle = resolveRenderStyle(st.signerTitle, certState.signerTitle || 'Giám đốc');
    const rSName = resolveRenderStyle(st.signerName, certState.signerName || '');

    const combinedLen = (certState.namePrefix ? certState.namePrefix.length + 1 : 0) + studentName.length;
    const lenFactor = combinedLen > 36 ? 0.78 : (combinedLen > 28 ? 0.88 : 1);
    const prefPt = Math.round(rPref.effectivePt * lenFactor * 10) / 10;
    const studPt = Math.round(rStud.effectivePt * lenFactor * 10) / 10;

    const courseLines = String(certState.courseContent || '').split(/\r?\n/);
    const v = getNaturalStampVariation(studentIdx);
    const stampMm = Number(certState.stampDiameterMm) || 36;
    const stampLeftOffsetMm = -(stampMm * 0.42) + v.dxMm;
    const stampTopOffsetMm = v.dyMm;

    const rCourseSample = resolveRenderStyle(st.course, '');

    return `
      <div class="cert-unit-block ${halfHeight ? 'is-half' : 'is-single'}">
        <div class="${clsFor('cert-org-block', 'org')}"${pickAttr('org')} style="width:100%;text-align:${rOrg1.align};">
          ${certState.unitLine1 ? `<div class="cert-org-line" style="${buildInlineTextStyle(rOrg1)}">${U().escapeHtml(rOrg1.text)}</div>` : ''}
          ${certState.unitLine2 ? `<div class="cert-org-line" style="${buildInlineTextStyle(rOrg2)}">${U().escapeHtml(rOrg2.text)}</div>` : ''}
        </div>

        <div class="${clsFor('cert-main-heading', 'heading')}"${pickAttr('heading')} style="width:100%;${buildInlineTextStyle(rHead)}">
          ${U().escapeHtml(rHead.text)}
        </div>

        <div class="cert-student-row" style="width:100%;text-align:${rStud.align};">
          ${certState.namePrefix ? `<span class="${clsFor('cert-prefix-span', 'prefix')}"${pickAttr('prefix')} style="${buildInlineTextStyle(rPref, prefPt)}">${U().escapeHtml(rPref.text)}</span> ` : ''}<span class="${clsFor('cert-student-name', 'student')}"${pickAttr('student')} style="${buildInlineTextStyle(rStud, studPt)}">${U().escapeHtml(rStud.text)}</span>
        </div>

        <div class="${clsFor('cert-lead-line', 'lead')}"${pickAttr('lead')} style="width:100%;${buildInlineTextStyle(rLead)}">
          ${U().escapeHtml(rLead.text)}
        </div>

        <div class="${clsFor('cert-course-block', 'course')}"${pickAttr('course')} style="width:100%;text-align:${rCourseSample.align};">
          ${courseLines.map((ln) => {
            const rc = resolveRenderStyle(st.course, ln);
            return `<div class="cert-course-line" style="${buildInlineTextStyle(rc)}">${rc.text.trim() ? U().escapeHtml(rc.text) : '&nbsp;'}</div>`;
          }).join('')}
        </div>

        <div class="cert-sign-zone-wrap">
          <div class="cert-sign-col">
            <div class="${clsFor('cert-date-text', 'date')}"${pickAttr('date')} style="width:100%;${buildInlineTextStyle(rDate)}">${U().escapeHtml(rDate.text)}</div>
            <div class="${clsFor('cert-signer-title', 'signerTitle')}"${pickAttr('signerTitle')} style="width:100%;${buildInlineTextStyle(rTitle)}">${U().escapeHtml(rTitle.text)}</div>
            <div class="cert-sig-stamp-stage">
              ${asset.signature ? `<img class="cert-sig-img" src="${asset.signature}" alt="Chữ ký" />` : '<span class="cert-sig-placeholder">Chưa gắn chữ ký</span>'}
              ${asset.stamp ? `<img class="cert-stamp-img" src="${asset.stamp}" alt="Con dấu đỏ" style="width:${stampMm}mm;height:${stampMm}mm;transform:translate(calc(-50% + ${stampLeftOffsetMm}mm), calc(-50% + ${stampTopOffsetMm}mm)) rotate(${v.rotDeg}deg);opacity:${v.opacity};" />` : ''}
            </div>
            <div class="${clsFor('cert-signer-name', 'signerName')}"${pickAttr('signerName')} style="width:100%;${buildInlineTextStyle(rSName)}">${U().escapeHtml(rSName.text)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCertificatePageHtml(pageIndex = 0, interactive = false) {
    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const totalPages = Math.max(1, Math.ceil(students.length / perPage));
    const safePage = Math.max(0, Math.min(pageIndex, totalPages - 1));
    certState.previewPageIdx = safePage;

    if (perPage === 1) {
      return `
        <div class="a4-page cert-a4-page mode-single">
          ${renderSingleCertBlockHtml(students[safePage], safePage, false, interactive)}
        </div>
      `;
    }
    const idx1 = safePage * 2;
    const idx2 = idx1 + 1;
    return `
      <div class="a4-page cert-a4-page mode-two">
        <div class="cert-half-slot">${renderSingleCertBlockHtml(students[idx1], idx1, true, interactive)}</div>
        ${certState.showCutLine ? '<div class="cert-cut-divider"></div>' : '<div class="cert-cut-spacer"></div>'}
        <div class="cert-half-slot">${idx2 < students.length ? renderSingleCertBlockHtml(students[idx2], idx2, true, interactive) : ''}</div>
      </div>
    `;
  }

  // ==================== XUẤT PDF HÀNG LOẠT ĐỘ PHÂN GIẢI CAO (CANVAS 2D -> jsPDF, ĐÚNG FONT/CỠ/KIỂU/MÀU/DẤU ĐỎ) ====================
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

  function canvasFontSpec(resolved, px) {
    return `${resolved.fontStyle} ${resolved.fontWeight} ${px}px ${resolved.cssFamily}`;
  }

  function drawLineWithUnderline(ctx, text, x, y, fontPx, color, underline, align, baseline = 'top') {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(text, x, y);
    if (underline && text) {
      const w = ctx.measureText(text).width;
      let startX = x;
      if (align === 'center') startX = x - w / 2;
      else if (align === 'right') startX = x - w;
      const uY = baseline === 'alphabetic' ? (y + fontPx * 0.14) : (y + fontPx * 1.08);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.3, fontPx * 0.055);
      ctx.beginPath();
      ctx.moveTo(startX, uY);
      ctx.lineTo(startX + w, uY);
      ctx.stroke();
      ctx.restore();
    }
  }

  function anchorXForAlign(align, leftX, rightX) {
    if (align === 'left') return leftX;
    if (align === 'right') return rightX;
    return (leftX + rightX) / 2;
  }

  function drawSingleCertToCanvas(ctx, pageWpx, slotTopPx, slotHeightPx, mmToPx, studentName, studentIdx, sigImg, stampImg) {
    const ptToPx = (pt) => mmToPx(pt * 0.352778);
    const st = certState.styles;
    const leftEdge = mmToPx(18);
    const rightEdge = pageWpx - mmToPx(18);
    const contentW = rightEdge - leftEdge;

    const rOrg1 = resolveRenderStyle(st.org, certState.unitLine1 || '');
    const rOrg2 = resolveRenderStyle(st.org, certState.unitLine2 || '');
    const rHead = resolveRenderStyle(st.heading, certState.certHeading || 'CHỨNG NHẬN');
    const rPref = resolveRenderStyle(st.prefix, certState.namePrefix || '');
    const rStud = resolveRenderStyle(st.student, studentName);
    const rLead = resolveRenderStyle(st.lead, certState.leadText || 'Đã hoàn thành khoá tập huấn');
    const rCourseRaw = resolveRenderStyle(st.course, certState.courseContent || '');
    const rDate = resolveRenderStyle(st.date, formatCertDateLine());
    const rTitle = resolveRenderStyle(st.signerTitle, certState.signerTitle || 'Giám đốc');
    const rSName = resolveRenderStyle(st.signerName, certState.signerName || '');

    // 1. Đo trước tổng chiều cao khối để canh GIỮA TUYỆT ĐỐI
    const orgFontPx = ptToPx(rOrg1.effectivePt);
    const orgLineH = orgFontPx * 1.32;
    const orgItems = [rOrg1, rOrg2].filter((o) => o.text.trim() !== '');
    const orgH = orgItems.length * orgLineH;

    const headFontPx = ptToPx(rHead.effectivePt);
    const headH = headFontPx * 1.24;

    let prefPx = ptToPx(rPref.effectivePt);
    let studPx = ptToPx(rStud.effectivePt);
    ctx.font = canvasFontSpec(rPref, prefPx);
    let prefW = certState.namePrefix ? ctx.measureText(rPref.text).width : 0;
    const spaceW = certState.namePrefix ? mmToPx(2.2) : 0;
    ctx.font = canvasFontSpec(rStud, studPx);
    let studW = ctx.measureText(rStud.text).width;
    const totalNameW = prefW + spaceW + studW;
    if (totalNameW > contentW && totalNameW > 0) {
      const shrink = (contentW / totalNameW) * 0.98;
      prefPx *= shrink;
      studPx *= shrink;
      ctx.font = canvasFontSpec(rPref, prefPx);
      prefW = certState.namePrefix ? ctx.measureText(rPref.text).width : 0;
      ctx.font = canvasFontSpec(rStud, studPx);
      studW = ctx.measureText(rStud.text).width;
    }
    const maxNamePx = Math.max(prefPx, studPx);
    const nameH = maxNamePx * 1.26;

    const leadFontPx = ptToPx(rLead.effectivePt);
    const leadH = leadFontPx * 1.35;

    const courseFontPx = ptToPx(rCourseRaw.effectivePt);
    const courseLineH = courseFontPx * 1.36;
    ctx.font = canvasFontSpec(rCourseRaw, courseFontPx);
    const courseLines = wrapLinesCanvas(ctx, rCourseRaw.text, contentW);
    const courseH = Math.max(1, courseLines.length) * courseLineH;

    const dateFontPx = ptToPx(rDate.effectivePt);
    const titleFontPx = ptToPx(rTitle.effectivePt);
    const sigBoxH = mmToPx(26);
    const signerNamePx = ptToPx(rSName.effectivePt);
    const signBlockH = dateFontPx * 1.45 + titleFontPx * 1.4 + sigBoxH + signerNamePx * 1.35;

    const gap1 = mmToPx(5.5), gap2 = mmToPx(4.0), gap3 = mmToPx(4.0), gap4 = mmToPx(2.6), gap5 = mmToPx(5.5);
    const totalBlockH = orgH + gap1 + headH + gap2 + nameH + gap3 + leadH + gap4 + courseH + gap5 + signBlockH;
    let y = slotTopPx + Math.max(mmToPx(6), (slotHeightPx - totalBlockH) / 2);

    // 2. Tên đơn vị
    ctx.font = canvasFontSpec(rOrg1, orgFontPx);
    const orgX = anchorXForAlign(rOrg1.align, leftEdge, rightEdge);
    orgItems.forEach((o) => {
      drawLineWithUnderline(ctx, o.text, orgX, y, orgFontPx, o.color, st.org.underline, o.align);
      y += orgLineH;
    });
    y += gap1;

    // 3. Tiêu đề chính
    ctx.font = canvasFontSpec(rHead, headFontPx);
    drawLineWithUnderline(ctx, rHead.text, anchorXForAlign(rHead.align, leftEdge, rightEdge), y, headFontPx, rHead.color, st.heading.underline, rHead.align);
    y += headH + gap2;

    // 4. Xưng hô + Tên học viên (căn cùng đường cơ sở alphabetic để cỡ chữ khác nhau vẫn thẳng hàng đẹp!)
    const finalNameW = prefW + (certState.namePrefix ? mmToPx(2.2) : 0) + studW;
    let curX;
    if (rStud.align === 'left') curX = leftEdge;
    else if (rStud.align === 'right') curX = rightEdge - finalNameW;
    else curX = (leftEdge + rightEdge - finalNameW) / 2;
    const baseLineY = y + maxNamePx * 0.92;

    if (certState.namePrefix) {
      ctx.font = canvasFontSpec(rPref, prefPx);
      drawLineWithUnderline(ctx, rPref.text, curX, baseLineY, prefPx, rPref.color, st.prefix.underline, 'left', 'alphabetic');
      curX += prefW + mmToPx(2.2);
    }
    ctx.font = canvasFontSpec(rStud, studPx);
    drawLineWithUnderline(ctx, rStud.text, curX, baseLineY, studPx, rStud.color, st.student.underline, 'left', 'alphabetic');
    y += nameH + gap3;

    // 5. Dòng dẫn
    ctx.font = canvasFontSpec(rLead, leadFontPx);
    drawLineWithUnderline(ctx, rLead.text, anchorXForAlign(rLead.align, leftEdge, rightEdge), y, leadFontPx, rLead.color, st.lead.underline, rLead.align);
    y += leadH + gap4;

    // 6. Nội dung khoá học
    ctx.font = canvasFontSpec(rCourseRaw, courseFontPx);
    const courseX = anchorXForAlign(rCourseRaw.align, leftEdge, rightEdge);
    courseLines.forEach((ln) => {
      if (ln) drawLineWithUnderline(ctx, ln, courseX, y, courseFontPx, rCourseRaw.color, st.course.underline, rCourseRaw.align);
      y += courseLineH;
    });
    y += gap5;

    // 7. Khối ký bên phải (cột rộng 96mm, lề phải 22mm)
    const signRightEdge = pageWpx - mmToPx(22);
    const signLeftEdge = signRightEdge - mmToPx(96);
    const signCenterX = (signLeftEdge + signRightEdge) / 2;

    ctx.font = canvasFontSpec(rDate, dateFontPx);
    drawLineWithUnderline(ctx, rDate.text, anchorXForAlign(rDate.align, signLeftEdge, signRightEdge), y, dateFontPx, rDate.color, st.date.underline, rDate.align);
    y += dateFontPx * 1.45;

    ctx.font = canvasFontSpec(rTitle, titleFontPx);
    drawLineWithUnderline(ctx, rTitle.text, anchorXForAlign(rTitle.align, signLeftEdge, signRightEdge), y, titleFontPx, rTitle.color, st.signerTitle.underline, rTitle.align);
    y += titleFontPx * 1.4;

    const sigCenterY = y + sigBoxH * 0.52;
    if (sigImg) {
      const maxSigW = mmToPx(44), maxSigH = mmToPx(24);
      const ratio = Math.min(maxSigW / (sigImg.naturalWidth || 1), maxSigH / (sigImg.naturalHeight || 1));
      const dw = (sigImg.naturalWidth || 1) * ratio;
      const dh = (sigImg.naturalHeight || 1) * ratio;
      ctx.drawImage(sigImg, signCenterX - dw / 2, sigCenterY - dh / 2, dw, dh);
    }

    if (stampImg) {
      const v = getNaturalStampVariation(studentIdx);
      const stampPx = mmToPx(Number(certState.stampDiameterMm) || 36);
      const stampCx = signCenterX - stampPx * 0.42 + mmToPx(v.dxMm);
      const stampCy = sigCenterY + mmToPx(v.dyMm);

      ctx.save();
      ctx.globalAlpha = v.opacity;
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(stampCx, stampCy);
      ctx.rotate((v.rotDeg * Math.PI) / 180);
      ctx.drawImage(stampImg, -stampPx / 2, -stampPx / 2, stampPx, stampPx);
      ctx.restore();
    }

    y += sigBoxH;
    ctx.font = canvasFontSpec(rSName, signerNamePx);
    drawLineWithUnderline(ctx, rSName.text, anchorXForAlign(rSName.align, signLeftEdge, signRightEdge), y, signerNamePx, rSName.color, st.signerName.underline, rSName.align);
  }

  async function exportCertificatesPdf() {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFCtor) throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');

    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const totalPages = Math.max(1, Math.ceil(students.length / perPage));
    const asset = getUnitSavedAsset(certState.unitKey);

    const ov = document.createElement('div');
    ov.className = 'pdf-progress-overlay';
    ov.innerHTML = `<div class="pdf-progress-card"><div class="pdf-spinner"></div><div id="certPdfProgLbl">Đang tải font chữ & chuẩn bị xuất ${students.length} chứng chỉ...</div></div>`;
    document.body.appendChild(ov);

    try {
      await ensureFontsLoadedForCert();
      const [sigImg, stampImg] = await Promise.all([
        loadImageSafe(asset.signature),
        loadImageSafe(asset.stamp)
      ]);

      const DPI = 240;
      const mmToPx = (mm) => (mm / 25.4) * DPI;
      const pageWpx = Math.round(mmToPx(210));
      const pageHpx = Math.round(mmToPx(297));

      const canvas = document.createElement('canvas');
      canvas.width = pageWpx; canvas.height = pageHpx;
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
          const idx1 = p * 2, idx2 = idx1 + 1;
          drawSingleCertToCanvas(ctx, pageWpx, 0, halfH, mmToPx, students[idx1], idx1, sigImg, stampImg);
          if (certState.showCutLine) {
            ctx.save();
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]);
            ctx.beginPath(); ctx.moveTo(mmToPx(15), halfH); ctx.lineTo(pageWpx - mmToPx(15), halfH); ctx.stroke();
            ctx.restore();
          }
          if (idx2 < students.length) {
            drawSingleCertToCanvas(ctx, pageWpx, halfH, halfH, mmToPx, students[idx2], idx2, sigImg, stampImg);
          }
        }
        if (p > 0) pdf.addPage('a4', 'portrait');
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
    for (let p = 0; p < maxPreviewPages; p++) html += renderCertificatePageHtml(p, false);
    hostCallbacks.openScaledA4Modal({
      title: `Xem phóng to Chứng chỉ (${students.length} học viên • ${totalPages} trang A4)`,
      htmlPages: html,
      tabId: null,
      interactive: false
    });
  }

  // ==================== BUILD WORD-STYLE FONT SELECT & TOOLBAR ====================
  function renderFontSelectOptionsHtml(selectedId) {
    const all = getAllFontOptions();
    const groups = new Map();
    all.forEach((f) => {
      if (!groups.has(f.group)) groups.set(f.group, []);
      groups.get(f.group).push(f);
    });
    let html = '';
    groups.forEach((items, groupLabel) => {
      html += `<optgroup label="${U().escapeHtml(groupLabel)}">`;
      items.forEach((f) => {
        html += `<option value="${U().escapeHtml(f.id)}" ${selectedId === f.id ? 'selected' : ''}>${U().escapeHtml(f.label)}</option>`;
      });
      html += `</optgroup>`;
    });
    return html;
  }

  function getStyleSummaryBadge(blockKey) {
    const s = certState.styles[blockKey] || DEFAULT_BLOCK_STYLES.student;
    const fObj = getFontOptionById(s.fontId);
    const shortName = fObj.label.replace(/\s*\(.*\)$/, '');
    const flags = [s.bold ? 'B' : '', s.italic ? 'I' : '', s.underline ? 'U' : ''].filter(Boolean).join('');
    return `${shortName} • ${s.sizePt}pt${flags ? ` • ${flags}` : ''}`;
  }

  function renderWordToolbarInnerHtml() {
    const activeKey = certState.activeStyleBlock || 'student';
    const cur = certState.styles[activeKey] || DEFAULT_BLOCK_STYLES.student;
    const fObj = getFontOptionById(cur.fontId);
    const localMissing = fObj.isLegacyTcvn3 && !fObj.isCustom && !isLocalFontInstalled(fObj.localFontName);
    const swatches = [BLUE_INK, '#111111', '#dc2626', '#1d4ed8', '#047857'];

    return `
        <div class="cert-wt-head">
          <strong>🅰 Định dạng chữ (như trên Word)</strong>
          <div style="display:inline-flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs btn-glass" id="certUploadFontBtn" title="Tải file font .ttf / .otf / .woff2 từ máy tính (hỗ trợ cả VnComs.ttf)">➕ Tải font</button>
            <input type="file" id="certFontFileInp" accept=".ttf,.otf,.woff,.woff2" class="hidden" />
            <button type="button" class="btn btn-xs btn-glass" id="certResetStylesBtn" title="Đưa tất cả định dạng chữ về mẫu chuẩn CDMS">↺ Mặc định</button>
          </div>
        </div>

        <div class="cert-wt-blocks">
          ${TEXT_BLOCKS.map((b) => `
            <button type="button" class="cert-wt-chip ${activeKey === b.key ? 'active' : ''}" data-wt-block="${b.key}" title="Chỉnh định dạng: ${U().escapeHtml(b.label)}">${U().escapeHtml(b.short)}</button>
          `).join('')}
        </div>

        <div class="cert-wt-controls">
          <select class="select-ctl cert-wt-font-sel" id="certWtFontSel" title="Chọn kiểu font chữ cho mục đang chọn">
            ${renderFontSelectOptionsHtml(cur.fontId)}
          </select>

          <div class="cert-wt-size-box" title="Cỡ chữ (pt)">
            <button type="button" class="cert-wt-step" id="certWtSizeMinus">−</button>
            <input type="number" id="certWtSizeInp" min="8" max="72" step="0.5" value="${cur.sizePt}" />
            <span class="cert-wt-pt">pt</span>
            <button type="button" class="cert-wt-step" id="certWtSizePlus">+</button>
          </div>
        </div>

        <div class="cert-wt-row2">
          <div class="cert-wt-btngrp">
            <button type="button" class="cert-wt-tog ${cur.bold ? 'active' : ''}" id="certWtBoldBtn" title="In đậm (Bold)"><strong>B</strong></button>
            <button type="button" class="cert-wt-tog ${cur.italic ? 'active' : ''}" id="certWtItalicBtn" title="In nghiêng (Italic)"><em>I</em></button>
            <button type="button" class="cert-wt-tog ${cur.underline ? 'active' : ''}" id="certWtUnderlineBtn" title="Gạch chân (Underline)"><u>U</u></button>
            <button type="button" class="cert-wt-tog ${cur.uppercase ? 'active' : ''}" id="certWtUpperBtn" title="Chữ IN HOA">AA</button>
          </div>

          <div class="cert-wt-btngrp">
            <button type="button" class="cert-wt-tog ${cur.align === 'left' ? 'active' : ''}" data-wt-align="left" title="Căn trái">≡</button>
            <button type="button" class="cert-wt-tog ${cur.align === 'center' ? 'active' : ''}" data-wt-align="center" title="Căn giữa">≣</button>
            <button type="button" class="cert-wt-tog ${cur.align === 'right' ? 'active' : ''}" data-wt-align="right" title="Căn phải">≢</button>
          </div>

          <div class="cert-wt-colors">
            <input type="color" id="certWtColorInp" value="${U().escapeHtml(cur.color || BLUE_INK)}" title="Chọn màu chữ tuỳ ý" />
            ${swatches.map((hex) => `<button type="button" class="cert-wt-swatch ${String(cur.color).toLowerCase() === hex.toLowerCase() ? 'active' : ''}" data-wt-color="${hex}" style="background:${hex};" title="${hex}"></button>`).join('')}
          </div>
        </div>

        <div class="cert-wt-foot">
          <button type="button" class="btn btn-xs btn-primary" id="certWtApplyFontAllBtn" title="Áp dụng kiểu font chữ này cho toàn bộ 9 mục chữ trên chứng chỉ (như Ctrl+A trong Word)">Áp dụng font cho tất cả</button>
          ${customFonts.length > 0 ? `<button type="button" class="btn btn-xs btn-danger" id="certManageCustomFontsBtn">Quản lý font (${customFonts.length})</button>` : ''}
        </div>
        ${localMissing ? `<div class="cert-wt-warn">ℹ️ Thiết bị này chưa cài <strong>${U().escapeHtml(fObj.localFontName)}</strong> gốc — đang tự dùng bản Unicode tương đương để không lỗi chữ.</div>` : ''}
    `;
  }

  function renderWordToolbarHtml() {
    return `<div class="cert-word-toolbar" id="certWordToolbar">${renderWordToolbarInnerHtml()}</div>`;
  }

  // ==================== GIAO DIỆN 2 CỘT ====================
  function renderLeftControls() {
    if (!certState.unitHydrated) applyUnitDefaultsToState(certState.unitKey);
    const asset = getUnitSavedAsset(certState.unitKey);
    const students = getStudentList();
    const totalPages = Math.max(1, Math.ceil(students.length / certState.perPage));

    return `
      <div class="ext-section-note">
        Tạo hàng loạt <strong>Chứng chỉ chiêu sinh / Chứng nhận</strong> xuất file <strong>PDF</strong> chuẩn A4. <strong>Bấm trực tiếp vào bất kỳ dòng chữ nào</strong> trên biểu mẫu bên phải (hoặc chọn trên thanh <em>Định dạng chữ</em>) để đổi font, cỡ chữ, đậm/nghiêng/gạch chân, màu &amp; căn lề như trên Word.
      </div>

      ${renderWordToolbarHtml()}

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
        <label class="field-label">
          <span>2. Chọn tên đơn vị</span>
          <button type="button" class="cert-style-link-btn" data-wt-jump="org">🅰 ${U().escapeHtml(getStyleSummaryBadge('org'))}</button>
        </label>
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
        <div class="field-hint" style="margin:-4px 0 8px;">✓ Tự động tách nền trắng (cả ảnh scan lẫn ảnh chụp giấy) &amp; giữ nguyên màu mực chữ ký, con dấu đỏ</div>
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
          <div>
            <input class="input-ctl" id="certSignerTitleInp" placeholder="Chức danh ký (VD: Giám đốc)" value="${U().escapeHtml(certState.signerTitle)}" />
            <button type="button" class="cert-style-link-btn" style="margin-top:3px;" data-wt-jump="signerTitle">🅰 ${U().escapeHtml(getStyleSummaryBadge('signerTitle'))}</button>
          </div>
          <div>
            <input class="input-ctl" id="certSignerNameInp" placeholder="Họ tên người ký (VD: TS. NGUYỄN THỊ HIỀN)" value="${U().escapeHtml(certState.signerName)}" />
            <button type="button" class="cert-style-link-btn" style="margin-top:3px;" data-wt-jump="signerName">🅰 ${U().escapeHtml(getStyleSummaryBadge('signerName'))}</button>
          </div>
        </div>
        <div class="ext-opt-row" style="margin:8px 0 0;">
          <label for="certStampSizeRange" style="font-size:12px;">Cỡ con dấu: <strong id="certStampSizeVal">${certState.stampDiameterMm} mm</strong></label>
          <div style="display:inline-flex;align-items:center;gap:8px;">
            <input type="range" id="certStampSizeRange" min="28" max="44" step="1" value="${certState.stampDiameterMm}" style="width:110px;accent-color:#dc2626;" />
            <button type="button" class="btn btn-xs btn-glass" id="certShuffleStampBtn" title="Tạo độ lệch tự nhiên mới cho vị trí & góc đóng dấu">🎲 Đổi vị trí dấu</button>
          </div>
        </div>
      </div>

      <!-- 3. Tên học viên & Đính kèm Excel -->
      <div class="field-group">
        <label class="field-label">
          <span>3. Danh sách học viên (<strong id="certStudentCountLbl">${students.length}</strong> người • ${totalPages} trang)</span>
          <span style="display:inline-flex;gap:5px;align-items:center;">
            <button type="button" class="btn btn-xs btn-primary" id="certImportExcelBtn">📊 Đính kèm Excel (.xlsx/.csv)</button>
            <input type="file" id="certExcelFileInp" accept=".xlsx,.csv,.txt" class="hidden" />
          </span>
        </label>
        <div class="form-row-2" style="gap:7px;margin-bottom:7px;">
          <select class="select-ctl" id="certQuickStudentFontSel" title="Chọn nhanh kiểu font chữ tên học viên">
            ${renderFontSelectOptionsHtml(certState.styles.student.fontId)}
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
            <input type="checkbox" id="certAutoConvCb" ${certState.autoConvertLegacy ? 'checked' : ''} /> Tự đổi font VNI / TCVN3 sang Unicode
          </label>
          <label style="font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="certSyncPrefixCb" ${certState.syncPrefixWithStudent ? 'checked' : ''} /> Xưng hô cùng font tên
          </label>
        </div>
      </div>

      <!-- 4. Tiêu đề & Nội dung khoá học -->
      <div class="field-group">
        <label class="field-label">
          <span>4. Tiêu đề &amp; Nội dung khoá học</span>
          <button type="button" class="cert-style-link-btn" data-wt-jump="course">🅰 ${U().escapeHtml(getStyleSummaryBadge('course'))}</button>
        </label>
        <div class="form-row-2" style="gap:7px;margin-bottom:7px;">
          <div>
            <input class="input-ctl" id="certHeadingInp" placeholder="CHỨNG NHẬN" value="${U().escapeHtml(certState.certHeading)}" />
            <button type="button" class="cert-style-link-btn" style="margin-top:3px;" data-wt-jump="heading">🅰 ${U().escapeHtml(getStyleSummaryBadge('heading'))}</button>
          </div>
          <div>
            <input class="input-ctl" id="certLeadInp" placeholder="Đã hoàn thành khoá tập huấn" value="${U().escapeHtml(certState.leadText)}" />
            <button type="button" class="cert-style-link-btn" style="margin-top:3px;" data-wt-jump="lead">🅰 ${U().escapeHtml(getStyleSummaryBadge('lead'))}</button>
          </div>
        </div>
        <textarea class="textarea-ctl" id="certCourseTextarea" rows="3" placeholder="Nhập tên khoá học & nội dung (nhấn Enter để xuống dòng tương ứng trên chứng chỉ)...">${U().escapeHtml(certState.courseContent)}</textarea>
      </div>

      <!-- 5. Ngày tháng năm cấp chứng chỉ -->
      <div class="field-group">
        <label class="field-label">
          <span>5. Ngày tháng năm cấp chứng chỉ</span>
          <span style="display:inline-flex;gap:8px;align-items:center;">
            <button type="button" class="cert-style-link-btn" data-wt-jump="date">🅰 ${U().escapeHtml(getStyleSummaryBadge('date'))}</button>
            <label style="font-size:12px;font-weight:700;color:var(--primary);display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
              <input type="checkbox" id="certPinDateCb" ${certState.pinDateDefault ? 'checked' : ''} /> Mặc định
            </label>
          </span>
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
      <div class="cert-a4-preview-wrap" id="certLivePreviewHost" title="Bấm vào từng dòng chữ để chọn định dạng font — bấm khoảng trắng để phóng to">
        ${renderCertificatePageHtml(certState.previewPageIdx, true)}
      </div>
      <div class="ext-preview-caption">Mẹo: Bấm thẳng vào từng dòng chữ trên biểu mẫu để chỉnh Font / Cỡ / Màu / B-I-U như Word</div>
    `;
  }

  function refreshLiveCertPreview(containerEl) {
    const rightBox = document.getElementById('extRightPreviewScroll');
    const leftPane = document.getElementById('splitLeftPane');
    const savedRightTop = rightBox ? rightBox.scrollTop : 0;
    const savedLeftTop = leftPane ? leftPane.scrollTop : 0;
    const savedWinY = window.scrollY || document.documentElement.scrollTop || 0;

    const host = containerEl.querySelector('#certLivePreviewHost');
    if (host) {
      const prevH = host.offsetHeight;
      if (prevH > 0) host.style.minHeight = `${prevH}px`;
      host.innerHTML = renderCertificatePageHtml(certState.previewPageIdx, true);
      bindPreviewBlockClicks(host, containerEl);
      if (rightBox && savedRightTop > 0) rightBox.scrollTop = savedRightTop;
      requestAnimationFrame(() => {
        host.style.minHeight = '';
        if (rightBox && savedRightTop > 0) rightBox.scrollTop = savedRightTop;
        if (leftPane && savedLeftTop > 0) leftPane.scrollTop = savedLeftTop;
        if (savedWinY > 0 && window.innerWidth <= 1120) window.scrollTo(0, savedWinY);
      });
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
    containerEl.querySelectorAll('[data-wt-jump]').forEach((b) => {
      b.textContent = `🅰 ${getStyleSummaryBadge(b.dataset.wtJump)}`;
    });
  }

  function updateToolbarDomOnly(containerEl) {
    const leftPane = document.getElementById('splitLeftPane');
    const savedLeftTop = leftPane ? leftPane.scrollTop : 0;
    const savedWinY = window.scrollY || document.documentElement.scrollTop || 0;
    const tb = containerEl.querySelector('#certWordToolbar');
    if (tb) {
      tb.innerHTML = renderWordToolbarInnerHtml();
      bindWordToolbarEvents(containerEl);
    }
    const qSel = containerEl.querySelector('#certQuickStudentFontSel');
    if (qSel) qSel.value = certState.styles.student.fontId;
    if (leftPane && savedLeftTop > 0) leftPane.scrollTop = savedLeftTop;
    if (savedWinY > 0 && window.innerWidth <= 1120) window.scrollTo(0, savedWinY);
  }

  function bindPreviewBlockClicks(host, containerEl) {
    if (!host) return;
    host.querySelectorAll('[data-cert-pick]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        certState.activeStyleBlock = el.dataset.certPick;
        updateToolbarDomOnly(containerEl);
        refreshLiveCertPreview(containerEl);
      };
    });
  }

  function bindWordToolbarEvents(containerEl) {
    const refresh = () => refreshLiveCertPreview(containerEl);
    const activeKey = certState.activeStyleBlock || 'student';
    const cur = certState.styles[activeKey];

    const commitStyleChange = (shouldReloadFont = false) => {
      saveStylesLocal();
      refresh();
      if (shouldReloadFont) {
        ensureFontsLoadedForCert().then((didLoad) => { if (didLoad) refresh(); });
      }
    };

    containerEl.querySelectorAll('[data-wt-block]').forEach((btn) => {
      btn.onclick = () => {
        certState.activeStyleBlock = btn.dataset.wtBlock;
        updateToolbarDomOnly(containerEl);
        refresh();
      };
    });

    const fontSel = containerEl.querySelector('#certWtFontSel');
    if (fontSel) {
      fontSel.onchange = () => {
        const nextId = fontSel.value;
        const fObj = getFontOptionById(nextId);
        cur.fontId = nextId;
        // Khi đổi sang font thư pháp 1 nét (400-only), tự tắt In đậm để nét chữ uốn mềm chuẩn không bị nhoè
        if (fObj.singleWeight400 || nextId === 'vn_script_local') {
          cur.bold = false;
        }
        if (activeKey === 'student' && certState.syncPrefixWithStudent) {
          certState.styles.prefix.fontId = nextId;
          certState.styles.prefix.bold = cur.bold;
        }
        updateToolbarDomOnly(containerEl);
        commitStyleChange(true);
      };
    }

    const sizeInp = containerEl.querySelector('#certWtSizeInp');
    const applySize = (val) => {
      const n = Math.max(8, Math.min(72, Number(val) || 14));
      cur.sizePt = Math.round(n * 2) / 2;
      if (sizeInp) sizeInp.value = String(cur.sizePt);
      if (activeKey === 'student' && certState.syncPrefixWithStudent) {
        certState.styles.prefix.sizePt = cur.sizePt;
      }
      commitStyleChange(false);
    };
    if (sizeInp) sizeInp.oninput = () => applySize(sizeInp.value);
    const minusBtn = containerEl.querySelector('#certWtSizeMinus');
    if (minusBtn) minusBtn.onclick = () => applySize((Number(cur.sizePt) || 14) - 1);
    const plusBtn = containerEl.querySelector('#certWtSizePlus');
    if (plusBtn) plusBtn.onclick = () => applySize((Number(cur.sizePt) || 14) + 1);

    const toggleFlag = (sel, prop) => {
      const b = containerEl.querySelector(sel);
      if (!b) return;
      b.onclick = () => {
        cur[prop] = !cur[prop];
        if (activeKey === 'student' && certState.syncPrefixWithStudent && prop !== 'uppercase') {
          certState.styles.prefix[prop] = cur[prop];
        }
        b.classList.toggle('active', cur[prop]);
        commitStyleChange(prop === 'bold' || prop === 'italic');
      };
    };
    toggleFlag('#certWtBoldBtn', 'bold');
    toggleFlag('#certWtItalicBtn', 'italic');
    toggleFlag('#certWtUnderlineBtn', 'underline');
    toggleFlag('#certWtUpperBtn', 'uppercase');

    containerEl.querySelectorAll('[data-wt-align]').forEach((b) => {
      b.onclick = () => {
        cur.align = b.dataset.wtAlign;
        if (activeKey === 'student' && certState.syncPrefixWithStudent) {
          certState.styles.prefix.align = cur.align;
        }
        containerEl.querySelectorAll('[data-wt-align]').forEach((x) => x.classList.toggle('active', x.dataset.wtAlign === cur.align));
        commitStyleChange(false);
      };
    });

    const colorInp = containerEl.querySelector('#certWtColorInp');
    if (colorInp) {
      colorInp.oninput = () => {
        cur.color = colorInp.value;
        if (activeKey === 'student' && certState.syncPrefixWithStudent) {
          certState.styles.prefix.color = cur.color;
        }
        containerEl.querySelectorAll('[data-wt-color]').forEach((sw) => sw.classList.toggle('active', sw.dataset.wtColor.toLowerCase() === cur.color.toLowerCase()));
        commitStyleChange(false);
      };
    }
    containerEl.querySelectorAll('[data-wt-color]').forEach((sw) => {
      sw.onclick = () => {
        cur.color = sw.dataset.wtColor;
        if (colorInp) colorInp.value = cur.color;
        if (activeKey === 'student' && certState.syncPrefixWithStudent) {
          certState.styles.prefix.color = cur.color;
        }
        containerEl.querySelectorAll('[data-wt-color]').forEach((x) => x.classList.toggle('active', x === sw));
        commitStyleChange(false);
      };
    });

    const applyAllBtn = containerEl.querySelector('#certWtApplyFontAllBtn');
    if (applyAllBtn) {
      applyAllBtn.onclick = () => {
        const chosenFontId = cur.fontId;
        const fObj = getFontOptionById(chosenFontId);
        TEXT_BLOCKS.forEach(({ key }) => {
          certState.styles[key].fontId = chosenFontId;
        });
        updateToolbarDomOnly(containerEl);
        commitStyleChange(true);
        hostCallbacks.showToast(`Đã áp dụng font "${fObj.label}" cho toàn bộ biểu mẫu!`, 'success', 2200);
      };
    }

    const resetBtn = containerEl.querySelector('#certResetStylesBtn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        certState.styles = cloneDefaultStyles();
        updateToolbarDomOnly(containerEl);
        commitStyleChange(true);
        hostCallbacks.showToast('Đã đặt lại kiểu chữ về mẫu chuẩn CDMS!', 'info', 2000);
      };
    }

    // Tải file font (.ttf / .otf / .woff / .woff2) từ máy tính!
    const upFontBtn = containerEl.querySelector('#certUploadFontBtn');
    const upFontInp = containerEl.querySelector('#certFontFileInp');
    if (upFontBtn && upFontInp) {
      upFontBtn.onclick = () => upFontInp.click();
      upFontInp.onchange = async () => {
        const f = upFontInp.files && upFontInp.files[0];
        if (!f) return;
        upFontInp.value = '';
        try {
          if (f.size > 4 * 1024 * 1024) {
            return hostCallbacks.showToast('Tệp font quá lớn (vui lòng chọn tệp dưới 4 MB).', 'error', 3500);
          }
          const dataUrl = await new Promise((resolve, reject) => {
            const rd = new FileReader();
            rd.onload = () => resolve(rd.result);
            rd.onerror = () => reject(new Error('Không đọc được tệp font'));
            rd.readAsDataURL(f);
          });
          const baseName = f.name.replace(/\.(ttf|otf|woff2?)$/i, '').replace(/[_-]+/g, ' ').trim();
          const familyRaw = `UserFont_${Date.now().toString(36)}`;
          const ok = await registerFontFaceFromDataUrl(familyRaw, dataUrl);
          if (!ok) throw new Error('Trình duyệt không giải mã được tệp font này.');

          const lower = f.name.toLowerCase();
          const isVnLegacy = lower.startsWith('.vn') || lower.startsWith('vn') && (lower.includes('com') || lower.includes('time') || lower.includes('ari') || lower.includes('helv'));
          const newFont = {
            id: `custom_${Date.now().toString(36)}`,
            label: baseName || 'Font tuỳ chỉnh',
            familyRaw,
            isLegacyTcvn3: isVnLegacy,
            dataUrl
          };
          customFonts.push(newFont);
          if (window.AppDB && window.AppDB.set) {
            await window.AppDB.set(CUSTOM_FONTS_DB_KEY, customFonts);
          }
          cur.fontId = newFont.id;
          if (activeKey === 'student' && certState.syncPrefixWithStudent) {
            certState.styles.prefix.fontId = newFont.id;
          }
          updateToolbarDomOnly(containerEl);
          commitStyleChange(true);
          hostCallbacks.showToast(`Đã thêm & áp dụng font "${newFont.label}"${isVnLegacy ? ' (tự bật mã TCVN3)' : ''}!`, 'success', 2800);
        } catch (err) {
          hostCallbacks.showToast('Lỗi tải font: ' + err.message, 'error', 3800);
        }
      };
    }

    const manageFontsBtn = containerEl.querySelector('#certManageCustomFontsBtn');
    if (manageFontsBtn) {
      manageFontsBtn.onclick = () => {
        if (!window.ExtendedTools || !document.getElementById('modalRoot')) return;
        const bodyHtml = customFonts.map((cf, idx) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid var(--input-border);margin-bottom:7px;background:var(--glass-strong);">
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:13.5px;">${U().escapeHtml(cf.label)}</div>
              <label style="font-size:12px;display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                <input type="checkbox" data-cf-tcvn="${idx}" ${cf.isLegacyTcvn3 ? 'checked' : ''} /> Mã font TCVN3 (.Vn*)
              </label>
            </div>
            <button type="button" class="btn btn-xs btn-danger" data-cf-del="${idx}">Xoá</button>
          </div>
        `).join('');
        // Reuse openModal safely via DOM if available, fallback simple confirm
        const appModal = document.querySelector('#modalRoot');
        if (!appModal) return;
        appModal.innerHTML = `
          <div class="modal-backdrop" id="cfModalBd">
            <div class="modal-box modal-sm">
              <div class="modal-header">
                <h3 class="modal-title">Quản lý Font đã tải lên (${customFonts.length})</h3>
                <button type="button" class="modal-close" id="cfCloseBtn">&times;</button>
              </div>
              <div class="modal-body">${bodyHtml || '<div class="field-hint">Chưa có font nào.</div>'}</div>
              <div class="modal-footer"><button type="button" class="btn btn-sm btn-primary" id="cfDoneBtn">Xong</button></div>
            </div>
          </div>
        `;
        const closeCf = () => { appModal.innerHTML = ''; updateToolbarDomOnly(containerEl); refresh(); };
        appModal.querySelector('#cfCloseBtn').onclick = closeCf;
        appModal.querySelector('#cfDoneBtn').onclick = closeCf;
        appModal.querySelector('#cfModalBd').onclick = (e) => { if (e.target.id === 'cfModalBd') closeCf(); };
        appModal.querySelectorAll('[data-cf-tcvn]').forEach((cb) => {
          cb.onchange = async () => {
            const cf = customFonts[Number(cb.dataset.cfTcvn)];
            if (cf) {
              cf.isLegacyTcvn3 = cb.checked;
              if (window.AppDB && window.AppDB.set) await window.AppDB.set(CUSTOM_FONTS_DB_KEY, customFonts);
              refresh();
            }
          };
        });
        appModal.querySelectorAll('[data-cf-del]').forEach((b) => {
          b.onclick = async () => {
            const idx = Number(b.dataset.cfDel);
            const [removed] = customFonts.splice(idx, 1);
            if (removed) {
              TEXT_BLOCKS.forEach(({ key }) => {
                if (certState.styles[key].fontId === removed.id) {
                  certState.styles[key].fontId = DEFAULT_BLOCK_STYLES[key].fontId;
                }
              });
              saveStylesLocal();
              if (window.AppDB && window.AppDB.set) await window.AppDB.set(CUSTOM_FONTS_DB_KEY, customFonts);
            }
            closeCf();
            hostCallbacks.showToast('Đã xoá font tuỳ chỉnh', 'info', 1800);
          };
        });
      };
    }
  }

  function bindEvents(containerEl, rerenderAll) {
    const refresh = () => refreshLiveCertPreview(containerEl);

    // Tải sẵn custom fonts & Google Fonts đang dùng (chỉ vẽ lại preview nếu có font mới vừa tải xong)
    ensureFontsLoadedForCert().then((didLoadNew) => {
      if (didLoadNew && document.getElementById('certLivePreviewHost')) refresh();
    });

    bindWordToolbarEvents(containerEl);

    const hostPreview = containerEl.querySelector('#certLivePreviewHost');
    if (hostPreview) {
      bindPreviewBlockClicks(hostPreview, containerEl);
      hostPreview.onclick = () => openZoomedCertPreview();
    }

    containerEl.querySelectorAll('[data-wt-jump]').forEach((b) => {
      b.onclick = () => {
        certState.activeStyleBlock = b.dataset.wtJump;
        updateToolbarDomOnly(containerEl);
        refresh();
        const tb = containerEl.querySelector('#certWordToolbar');
        if (tb) tb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    });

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
    if (unitSel) unitSel.onchange = () => { applyUnitDefaultsToState(unitSel.value); rerenderAll(); };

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

    const syncDatePin = () => {
      if (certState.pinDateDefault) savePinnedDate(true, certState.place, certState.day, certState.month, certState.year);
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
          certState.day = today.day; certState.month = today.month; certState.year = today.year;
          rerenderAll();
          hostCallbacks.showToast('Đã bỏ ghim — tự động dùng ngày hôm nay', 'info', 1800);
        }
      };
    }

    const quickStudFontSel = containerEl.querySelector('#certQuickStudentFontSel');
    if (quickStudFontSel) {
      quickStudFontSel.onchange = () => {
        const fid = quickStudFontSel.value;
        const fObj = getFontOptionById(fid);
        certState.styles.student.fontId = fid;
        if (fObj.singleWeight400 || fid === 'vn_script_local') {
          certState.styles.student.bold = false;
        }
        if (certState.syncPrefixWithStudent) {
          certState.styles.prefix.fontId = fid;
          certState.styles.prefix.bold = certState.styles.student.bold;
        }
        certState.activeStyleBlock = 'student';
        saveStylesLocal();
        updateToolbarDomOnly(containerEl);
        refresh();
        ensureFontsLoadedForCert().then((didLoad) => { if (didLoad) refresh(); });
      };
    }
    const prefSel = containerEl.querySelector('#certPrefixSel');
    if (prefSel) prefSel.onchange = () => { certState.namePrefix = prefSel.value; refresh(); };
    const convCb = containerEl.querySelector('#certAutoConvCb');
    if (convCb) convCb.onchange = () => { certState.autoConvertLegacy = convCb.checked; refresh(); };
    const syncPrefCb = containerEl.querySelector('#certSyncPrefixCb');
    if (syncPrefCb) syncPrefCb.onchange = () => { certState.syncPrefixWithStudent = syncPrefCb.checked; };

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

    const persistUnitAssetPatch = async (patch) => {
      const cur = getUnitSavedAsset(certState.unitKey);
      const next = {
        ...cur,
        unitLine1: certState.unitLine1,
        unitLine2: certState.unitLine2,
        signerTitle: certState.signerTitle,
        signerName: certState.signerName,
        styles: JSON.parse(JSON.stringify(certState.styles)),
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
        hostCallbacks.showToast(`Đã lưu & đồng bộ thông tin, font chữ, chữ ký & con dấu đơn vị ${certState.unitKey} lên máy chủ!`, 'success', 2600);
      };
    }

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
    loadCustomFontsFromDB();
  }

  function onRemoteAssetsSynced() {
    applyUnitDefaultsToState(certState.unitKey);
  }

  function refreshAssetsInPlace(containerEl) {
    if (!containerEl) return;
    const asset = getUnitSavedAsset(certState.unitKey);
    const sigBox = containerEl.querySelector('#certSigPreviewBox');
    if (sigBox) {
      sigBox.innerHTML = asset.signature
        ? `<img src="${asset.signature}" alt="Chữ ký" />`
        : `<span class="field-hint">Chưa có chữ ký</span>`;
    }
    const stampBox = containerEl.querySelector('#certStampPreviewBox');
    if (stampBox) {
      stampBox.innerHTML = asset.stamp
        ? `<img src="${asset.stamp}" alt="Con dấu đỏ" />`
        : `<span class="field-hint">Chưa có con dấu đỏ</span>`;
    }
    const syncFieldIfIdle = (sel, val) => {
      const el = containerEl.querySelector(sel);
      if (el && document.activeElement !== el && el.value !== val) el.value = val;
    };
    syncFieldIfIdle('#certUnitLine1Inp', certState.unitLine1 || '');
    syncFieldIfIdle('#certUnitLine2Inp', certState.unitLine2 || '');
    syncFieldIfIdle('#certSignerTitleInp', certState.signerTitle || '');
    syncFieldIfIdle('#certSignerNameInp', certState.signerName || '');
    refreshLiveCertPreview(containerEl);
  }

  return {
    init,
    onRemoteAssetsSynced,
    refreshAssetsInPlace,
    renderLeftControls,
    renderRightPreview,
    bindEvents,
    openZoomedCertPreview,
    smartConvertToUnicode,
    convertUnicodeToTcvn3
  };
})();
