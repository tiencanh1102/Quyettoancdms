window.AppUtils = (() => {
  const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  const SCALES = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

  /**
   * Đọc 1 nhóm 3 chữ số theo đúng 3 quy tắc kế toán Việt Nam:
   * - Số 1 tận cùng: "một" nếu hàng chục <= 1; "mốt" nếu hàng chục >= 2.
   * - Số 4 tận cùng: "bốn" nếu hàng chục <= 1; "tư" nếu hàng chục >= 2.
   * - Số 5 tận cùng: "lăm" nếu hàng chục từ 1..9; "năm" nếu hàng chục == 0 hoặc đi với "mươi".
   */
  function readThreeDigits(num, readZeroHundred) {
    const h = Math.floor(num / 100);
    const t = Math.floor((num % 100) / 10);
    const u = num % 10;
    const parts = [];

    if (h > 0 || readZeroHundred) {
      parts.push(`${DIGITS[h]} trăm`);
    }

    if (t === 0) {
      if (u > 0) {
        if (h > 0 || readZeroHundred) parts.push('linh');
        parts.push(DIGITS[u]);
      }
    } else if (t === 1) {
      parts.push('mười');
      if (u === 1) parts.push('một');
      else if (u === 4) parts.push('bốn');
      else if (u === 5) parts.push('lăm');
      else if (u > 0) parts.push(DIGITS[u]);
    } else {
      parts.push(`${DIGITS[t]} mươi`);
      if (u === 1) parts.push('mốt');
      else if (u === 4) parts.push('tư');
      else if (u === 5) parts.push('lăm');
      else if (u > 0) parts.push(DIGITS[u]);
    }
    return parts.join(' ').trim();
  }

  function numberToVietnameseWords(rawAmount, currency = 'VNĐ') {
    const rawStr = String(rawAmount ?? '').trim();
    const isNegative = rawStr.startsWith('-');
    const cleaned = rawStr.replace(/[^\d]/g, '');
    if (!cleaned) return '';
    let n = parseInt(cleaned, 10);
    if (isNaN(n)) return '';

    const unitText = (currency || 'VNĐ').trim().toUpperCase() === 'VNĐ' || (currency || '').trim().toUpperCase() === 'VND'
      ? 'đồng'
      : currency.trim();

    if (n === 0) {
      return `Không ${unitText}`;
    }

    const groups = [];
    while (n > 0) {
      groups.push(n % 1000);
      n = Math.floor(n / 1000);
    }

    const words = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i];
      if (g === 0) continue;
      const isFirstGroup = (i === groups.length - 1);
      const groupStr = readThreeDigits(g, !isFirstGroup);
      if (groupStr) {
        words.push(SCALES[i] ? `${groupStr} ${SCALES[i]}` : groupStr);
      }
    }

    let sentence = words.join(' ').replace(/\s+/g, ' ').trim();
    if (!sentence) return '';
    sentence = isNegative ? `Âm ${sentence}` : (sentence.charAt(0).toUpperCase() + sentence.slice(1));
    return `${sentence} ${unitText}`;
  }

  function formatNumberVN(raw) {
    const str = String(raw ?? '').trim();
    if (!str) return '';
    const isNeg = str.startsWith('-');
    const digits = str.replace(/[^\d]/g, '');
    if (!digits) return isNeg ? '-' : '';
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return isNeg && digits !== '0' ? `-${formatted}` : formatted;
  }

  function parseNumberVN(raw) {
    const str = String(raw ?? '').trim();
    if (!str) return 0;
    const isNeg = str.startsWith('-');
    const digits = str.replace(/[^\d]/g, '');
    if (!digits) return 0;
    const val = parseInt(digits, 10);
    return isNeg ? -val : val;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function generateSalt() {
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Pure JS SHA-256 fallback (if opened via file:// without secure context)
  function sha256Fallback(ascii) {
    function rightRotate(v, amount) { return (v >>> amount) | (v << (32 - amount)); }
    const maxWord = Math.pow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    let hash = sha256Fallback.h || [];
    let k = sha256Fallback.k || [];
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    sha256Fallback.h = hash;
    sha256Fallback.k = k;
    hash = hash.slice(0, 8);
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength);
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  async function hashPin(pin, salt) {
    const text = `${salt}:${pin}`;
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return sha256Fallback(unescape(encodeURIComponent(text)));
  }

  function getTodayParts() {
    const d = new Date();
    return {
      day: String(d.getDate()).padStart(2, '0'),
      month: String(d.getMonth() + 1).padStart(2, '0'),
      year: String(d.getFullYear()),
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    };
  }

  function getVietnameseWeekday(year, month, day) {
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    if (isNaN(d.getTime())) return '';
    const map = ['CN', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy'];
    return map[d.getDay()];
  }

  function formatDateTimeVN(ts) {
    const d = new Date(ts || Date.now());
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  // ==================== V3.4: NHẬN DIỆN TÊN GIẢNG VIÊN, NỘI DUNG GIẢNG DẠY & ĐƠN VỊ TỪ LÝ DO ====================
  const VN_SURNAMES = new Set([
    'nguyen', 'tran', 'le', 'pham', 'hoang', 'huynh', 'phan', 'vu', 'vo', 'dang',
    'bui', 'do', 'ho', 'ngo', 'duong', 'ly', 'cao', 'ta', 'mai', 'trinh', 'dao',
    'doan', 'lam', 'phung', 'truong', 'dinh', 'luong', 'thai', 'chau', 'tong',
    'quach', 'lai', 'chu', 'khong', 'kieu', 'vuong', 'tu', 'nghiem', 'than', 'ton',
    'mac', 'diep', 'hua', 'ha', 'luu', 'la', 'tang', 'ninh', 'van', 'trieu',
    'que', 'thach', 'ma', 'dong', 'giap', 'bach', 'can', 'khuat', 'nguy', 'quynh',
    'vi', 'nong', 'lo', 'cam', 'sam', 'au', 'bien', 'banh', 'cu', 'dam', 'khuong',
    'luc', 'man', 'nhan', 'nham', 'on', 'su', 'tieu', 'to', 'uong', 'vong', 'yen',
    'phuong', 'quang', 'quoc', 'ngoc', 'an', 'anh', 'bac', 'bao', 'chi', 'cong',
    'duy', 'gia', 'hai', 'huy', 'khanh', 'kim', 'lien', 'minh', 'nam', 'nhu',
    'oanh', 'phuc', 'son', 'tam', 'tan', 'thanh', 'thao', 'thien', 'thu', 'thuy',
    'tien', 'trung', 'tuan', 'ung', 'xuan', 'nghi', 'nhung', 'hien', 'hoa', 'hung',
    'khang', 'khoa', 'kien', 'lan', 'linh', 'loc', 'long', 'my', 'nga', 'nghia'
  ]);

  const NON_PERSON_WORDS = new Set([
    'cong', 'ty', 'tap', 'doan', 'tong', 'trung', 'tam', 'dien', 'luc', 'chi', 'nhanh',
    'ngan', 'hang', 'co', 'phan', 'trach', 'nhiem', 'huu', 'han', 'tnhh', 'mtv', 'viet',
    'nam', 'ha', 'noi', 'bac', 'giang', 'ninh', 'da', 'nang', 'minh', 'sai', 'gon',
    'hai', 'phong', 'quang', 'thanh', 'hoa', 'nghe', 'tinh', 'phu', 'tho', 'vinh', 'phuc',
    'hung', 'yen', 'thai', 'binh', 'khanh', 'nha', 'trang', 'can', 'hue',
    'toan', 'giang', 'vien', 'day', 'chuyen', 'de', 'khoa', 'hoc', 'ky', 'nang', 'quan',
    'lanh', 'dao', 'nghi', 'tac', 'phi', 'thu', 'lao', 'lop', 'tao', 'boi', 'duong',
    'huan', 'luyen', 'on', 'thuc', 'hanh', 'tu', 'van',
    'cdms', 'amsct', 'evn', 'vnpt', 'datc', 'pvn', 'bidv', 'viettel',
    'agribank', 'mobifone', 'mua', 'ban', 'no', 'thang', 'quy', 'dot', 'ngay', 'tai',
    'so', 'nganh', 'uy', 'nuoc', 'bo', 'cuc', 'vu', 'truong', 'dai',
    'may', 'nhiet', 'thuy', 'truyen', 'mien', 'tay', 'dong', 'don', 'vi'
  ]);

  const NON_PERSON_BIGRAMS = new Set([
    'cong ty', 'tap doan', 'tong cong', 'trung tam', 'dien luc', 'chi nhanh', 'ngan hang',
    'co phan', 'viet nam', 'ha noi', 'bac giang', 'bac ninh', 'da nang', 'ho chi', 'chi minh',
    'hai phong', 'quang ninh', 'thanh hoa', 'nghe an', 'ha tinh', 'phu tho', 'vinh phuc',
    'hung yen', 'thai binh', 'thai nguyen', 'khanh hoa', 'nha trang', 'can tho', 'long bien',
    'noi bai', 'ha dong', 'thanh toan', 'giang vien', 'giang day', 'chuyen de', 'khoa hoc',
    'khoa dao', 'khoa huan', 'khoa boi', 'khoa on', 'khoa thuc', 'huan luyen', 'thuc hanh',
    'ky nang', 'quan ly', 'lanh dao', 'de nghi', 'cong tac', 'thu lao', 'dao tao', 'boi duong',
    'tap huan', 'mua ban', 'ban no', 'phat trien', 'tu van', 'nang cao', 'nhan su', 'tai chinh',
    'ke toan', 'kinh doanh', 'cham soc', 'khach hang', 'an toan', 'lao dong', 'ky thuat',
    'van hanh', 'truyen tai', 'nha may', 'nhiet dien', 'thuy dien', 'dien tu', 'thong tin',
    'vien thong', 'dau khi', 'xang dau', 'buu dien', 'van tai', 'xay dung', 'giao thong',
    'thuong mai', 'dich vu', 'san xuat', 'dau tu', 'quy trinh', 'nghiep vu', 'don vi'
  ]);

  function isVietnameseCapitalWord(word) {
    if (!word || word.length < 2) return false;
    const first = word.charAt(0);
    const rest = word.slice(1);
    const isFirstUpper = first !== first.toLowerCase() && first === first.toUpperCase();
    const isRestLower = rest === rest.toLowerCase() && /[a-zàáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/.test(rest);
    return isFirstUpper && isRestLower;
  }

  function cleanLecturerCandidate(rawPhrase, allowUpToFive = false) {
    const maxW = allowUpToFive ? 5 : 4;
    const words = String(rawPhrase || '').trim().split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 6) return '';

    const leadStop = new Set([
      'thanh', 'toan', 'chi', 'tra', 'cho', 'cua', 'giang', 'vien', 'thay', 'co', 'ong', 'ba',
      'gv', 'ts', 'ths', 'pgs', 'gs', 'lop', 'khoa', 'tai', 'ngay', 'thang', 'phi', 'thu', 'lao'
    ]);
    while (words.length >= 2 && leadStop.has(normalizeText(words[0]))) {
      words.shift();
    }
    const tailStop = new Set(['tai', 'ngay', 'thang', 'nam', 'lop', 'khoa', 'chuyen', 'de', 'cong', 'ty', 'don', 'vi']);
    while (words.length >= 2 && tailStop.has(normalizeText(words[words.length - 1]))) {
      words.pop();
    }
    if (words.length < 2 || words.length > maxW) return '';

    const normWords = words.map((w) => normalizeText(w));
    for (let i = 0; i < normWords.length - 1; i++) {
      if (NON_PERSON_BIGRAMS.has(`${normWords[i]} ${normWords[i + 1]}`)) {
        return '';
      }
    }
    if (normWords.every((w) => NON_PERSON_WORDS.has(w))) {
      return '';
    }
    return words.join(' ');
  }

  function extractLecturerNameFromReason(reasonText) {
    const raw = stripReasonTableMarkers(reasonText).trim();
    if (!raw) return '';

    const found = [];
    const foundNorms = [];
    const pushName = (cand, allow5 = false) => {
      const cleaned = cleanLecturerCandidate(cand, allow5);
      if (!cleaned) return;
      const key = normalizeText(cleaned);
      // Chống trùng lặp & chống lặp tên con khi tên giảng viên dài 5 chữ (VD: "Nguyễn Thị Kim Anh Huyền" vs "Nguyễn Thị Kim Anh")
      for (let idx = 0; idx < foundNorms.length; idx++) {
        const exKey = foundNorms[idx];
        if (exKey === key) return;
        // Nếu ứng viên mới là chuỗi con trọn từ của tên dài hơn đã nhận diện -> bỏ qua
        if (exKey.startsWith(`${key} `) || exKey.endsWith(` ${key}`) || exKey.includes(` ${key} `)) {
          return;
        }
        // Nếu tên mới dài hơn bao trùm tên ngắn đã có -> thay thế tên ngắn bằng tên đầy đủ hơn
        if (key.startsWith(`${exKey} `) || key.endsWith(` ${exKey}`) || key.includes(` ${exKey} `)) {
          found[idx] = cleaned;
          foundNorms[idx] = key;
          return;
        }
      }
      found.push(cleaned);
      foundNorms.push(key);
    };

    // 1. Tầng 1 (Ngữ cảnh): Tìm tiền tố (giảng viên, GV, thầy, cô, ông, bà, PGS.TS, GS.TS, TS., ThS., cho...) rồi đọc nghiêm ngặt 2–5 từ viết hoa Title Case (không bắt nhầm chữ thường như "và" hay viết tắt "ThS")
    const cleanTok = (t) => t.replace(/^[^A-Za-zÀ-ỹĐđ]+|[^A-Za-zÀ-ỹĐđ]+$/g, '');
    const cuePrefixRx = /(?:giảng\s*viên|giang\s*vien|\bgv\b|thầy|thay|cô|co|ông|ong|bà|ba|pgs\.?\s*ts\.?|gs\.?\s*ts\.?|ts\.?|ths\.?|chuyên\s*gia|cho)\s*[:\-–]?\s*/gi;
    const degreeSkip = new Set(['pgs', 'gs', 'ts', 'ths', 'gv', 'thay', 'co', 'ong', 'ba']);

    let m;
    while ((m = cuePrefixRx.exec(raw)) !== null) {
      const afterCue = raw.slice(cuePrefixRx.lastIndex);
      // Cắt tại dấu câu phân tách (dấu phẩy, ngoặc, xuống dòng, dấu chấm phẩy)
      const headSeg = afterCue.split(/[,;\n()[\]–—/|&]/)[0] || '';
      const toks = headSeg.trim().split(/\s+/).filter(Boolean);
      let idx = 0;
      // Bỏ qua học hàm/học vị liền kề (VD: "GV: TS. Nguyễn Thành Trung")
      while (idx < toks.length && degreeSkip.has(normalizeText(cleanTok(toks[idx])))) {
        idx++;
      }
      const run = [];
      while (idx < toks.length && run.length < 5) {
        const w = cleanTok(toks[idx]);
        if (isVietnameseCapitalWord(w)) {
          run.push(w);
          idx++;
        } else {
          break;
        }
      }
      if (run.length >= 2) {
        pushName(run.join(' '), true);
      }
    }

    // 2. Tầng 2 (Cụm tên riêng viết hoa): Quét cụm 2–4 từ viết hoa liên tiếp khớp ~120 họ Việt Nam, loại trừ cơ quan/địa danh/hành chính
    const segments = raw.split(/[,;\n()[\]–—/|&]+|\s+-\s+|\s+và\s+/i);
    for (const seg of segments) {
      const tokens = seg.trim().split(/\s+/).filter(Boolean);
      let i = 0;
      while (i < tokens.length) {
        const cleanTok = (t) => t.replace(/^[^A-Za-zÀ-ỹĐđ]+|[^A-Za-zÀ-ỹĐđ]+$/g, '');
        const run = [];
        let j = i;
        while (j < tokens.length && run.length < 4) {
          const w = cleanTok(tokens[j]);
          if (isVietnameseCapitalWord(w)) {
            run.push(w);
            j++;
          } else {
            break;
          }
        }
        if (run.length >= 2) {
          const trimmed = cleanLecturerCandidate(run.join(' '), false);
          if (trimmed) {
            const firstWordNorm = normalizeText(trimmed.split(/\s+/)[0]);
            if (VN_SURNAMES.has(firstWordNorm)) {
              pushName(trimmed, false);
            }
          }
          i = j;
        } else {
          i++;
        }
      }
    }

    return found.join(', ');
  }

  // V3.4: Trích xuất chuẩn Nội dung giảng dạy (tên khóa học) — nằm sau "Khóa đào tạo / Khóa huấn luyện / Khóa học / Khóa bồi dưỡng / Tư vấn / Khóa ôn tập / Khóa thực hành..."
  // và dừng trước "tại công ty / tại đơn vị / vào ngày / ngày..." — TUYỆT ĐỐI loại bỏ tên giảng viên!
  function stripLecturerFromCourse(courseStr, fullReason) {
    let out = String(courseStr || '').trim();
    if (!out) return '';
    // Bỏ phần tên giảng viên nếu xuất hiện trong chuỗi khóa học
    const detectedLec = extractLecturerNameFromReason(fullReason || out);
    if (detectedLec) {
      detectedLec.split(',').map((s) => s.trim()).filter(Boolean).forEach((lec) => {
        const escLec = lec.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(`(?:[\\(\\[\\-–,:]\\s*)?(?:giảng\\s*viên|giang\\s*vien|\\bgv\\b|thầy|thay|cô|co|ông|ong|bà|ba|pgs\\.?\\s*ts\\.?|gs\\.?\\s*ts\\.?|ts\\.?|ths\\.?|cho)?\\s*[:\\-–]?\\s*${escLec}\\s*[\\)\\]]?`, 'gi'), ' ');
      });
    }
    // Bỏ cụm dẫn giảng viên còn sót ở cuối
    out = out.replace(/\s*[-–,(]\s*(?:giảng\s*viên|gv|thầy|cô|ông|bà|pgs\.?\s*ts\.?|gs\.?\s*ts\.?|ts\.?|ths\.?)\s*[:\-–]?.*$/i, '');
    // Dọn dấu ngoặc, gạch ngang, dấu câu thừa đầu/cuối
    out = out.replace(/^[\s:–\-,"“”'«»()]+|[\s:–\-,"“”'«»().,;]+$/g, '').replace(/\s+/g, ' ').trim();
    return out;
  }

  function extractCourseName(reasonText) {
    const text = stripReasonTableMarkers(reasonText).trim();
    if (!text) return '';

    const cutBeforeBoundary = (s) => {
      return String(s || '')
        .replace(/\s+(?:tại\s+(?:công\s*ty|tổng\s*công\s*ty|tập\s*đoàn|đơn\s*vị|chi\s*nhánh|trung\s*tâm|ngân\s*hàng|nhà\s*máy|cơ\s*quan|sở|ban)|tại\b|ở\s+(?:công\s*ty|đơn\s*vị)|vào\s+ngày|từ\s+ngày|ngày\s+\d|đợt\s+\d|tháng\s+\d).*$/i, '')
        .trim();
    };

    // 1. Ưu tiên khớp các cụm từ khóa học chuẩn theo yêu cầu
    const courseTriggerRx = /(?:khóa\s*đào\s*tạo|khoa\s*dao\s*tao|khóa\s*huấn\s*luyện|khoa\s*huan\s*luyen|khóa\s*học|khoa\s*hoc|khóa\s*bồi\s*dưỡng|khoa\s*boi\s*duong|khóa\s*ôn\s*tập|khoa\s*on\s*tap|khóa\s*thực\s*hành|khoa\s*thuc\s*hanh|tư\s*vấn|tu\s*van|lớp\s*đào\s*tạo|lớp\s*tập\s*huấn|lớp\s*bồi\s*dưỡng|lớp\s*học|chương\s*trình\s*đào\s*tạo|chương\s*trình|chuyên\s*đề)\s*[:\-–]?\s*([^\n;]{3,220})/i;
    const m1 = text.match(courseTriggerRx);
    if (m1 && m1[1]) {
      const cleaned = stripLecturerFromCourse(cutBeforeBoundary(m1[1]), text);
      if (cleaned.length >= 3) return cleaned;
    }

    // 2. Nếu tên khóa đặt trong dấu ngoặc kép "..." hoặc “...”
    const quoteMatch = text.match(/[“"«']([^”"»']{4,180})[”"»']/);
    if (quoteMatch && quoteMatch[1]) {
      const cleaned = stripLecturerFromCourse(cutBeforeBoundary(quoteMatch[1]), text);
      if (cleaned.length >= 3) return cleaned;
    }

    // 3. Dự phòng: sau "giảng dạy / đi lớp / tổ chức lớp / phục vụ lớp / công tác lớp"
    const m2 = text.match(/(?:giảng\s*dạy|đi\s*lớp|tổ\s*chức\s*lớp|phục\s*vụ\s*lớp|công\s*tác\s*lớp)\s*[:\-–]?\s*([^\n;]{3,180})/i);
    if (m2 && m2[1]) {
      const cleaned = stripLecturerFromCourse(cutBeforeBoundary(m2[1]), text);
      if (cleaned.length >= 3) return cleaned;
    }

    // 4. Fallback an toàn: loại bỏ phần thanh toán/tên giảng viên/đơn vị để không bao giờ đưa tên giảng viên vào cột Nội dung giảng dạy
    let fallback = cutBeforeBoundary(text)
      .replace(/^(?:thanh\s*toán|đề\s*nghị\s*thanh\s*toán|chi\s*trả|thù\s*lao|giảng\s*viên\s*phí|chi\s*phí\s*đi\s*lớp|công\s*tác\s*phí)\s*/i, '');
    fallback = stripLecturerFromCourse(fallback, text);
    return fallback.length > 100 ? fallback.slice(0, 100).trim() + '...' : fallback;
  }

  // V3.4: Trích xuất tên đơn vị / công ty từ Lý do (sau "tại công ty / tại đơn vị / tại ...") để đối chiếu khớp giữa Tab 2 và Tab 3
  function extractUnitFromReason(reasonText) {
    const text = stripReasonTableMarkers(reasonText).trim();
    if (!text) return '';
    const m = text.match(/(?:tại\s+(?:đơn\s*vị\s*)?)((?:công\s*ty|tổng\s*công\s*ty|tập\s*đoàn|chi\s*nhánh|trung\s*tâm|ngân\s*hàng|nhà\s*máy|điện\s*lực|cơ\s*quan|bệnh\s*viện|trường|sở|ban)[^,;\n]{2,120})/i)
      || text.match(/\btại\s+([^,;\n]{3,110})/i);
    if (!m || !m[1]) return '';
    return m[1]
      .replace(/\s+(?:vào\s+ngày|từ\s+ngày|ngày\s+\d|tháng\s+\d|năm\s+\d|đợt\s+\d|[-–]\s*(?:gv|giảng\s*viên|thầy|cô)).*$/i, '')
      .replace(/^[\s:–\-]+|[\s:–\-.,;]+$/g, '')
      .trim();
  }

  // V3.4: Tính tổng cột Chi phí trong bảng chi tiết mục 3. Lý do
  function getReasonTableCostColIndex(columns) {
    if (!Array.isArray(columns)) return -1;
    const idx = columns.findIndex((c) => {
      const n = normalizeText(c);
      return n.includes('chi phi') || n.includes('so tien') || n.includes('thanh tien') || n.includes('kinh phi');
    });
    return idx >= 0 ? idx : (columns.length >= 3 ? 2 : -1);
  }


  // ==================== V3.6: BỘ TÍNH CÔNG THỨC & HÀM CƠ BẢN KIỂU EXCEL ====================
  const EXCEL_FUNC_NAMES = new Set([
    'SUM', 'AVERAGE', 'AVG', 'MIN', 'MAX', 'COUNT', 'PRODUCT',
    'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'INT', 'ABS', 'SQRT', 'POWER', 'MOD', 'IF'
  ]);

  function parseFormulaNumberToken(rawNum, commaAsDecimal) {
    let s = String(rawNum || '').trim();
    if (!s) return NaN;
    const dotCount = (s.match(/\./g) || []).length;
    const commaCount = (s.match(/,/g) || []).length;

    if (dotCount > 1 && commaCount === 0) {
      // VD: 1.500.000 -> 1500000
      s = s.replace(/\./g, '');
    } else if (dotCount >= 1 && commaCount === 1 && s.indexOf('.') < s.indexOf(',')) {
      // Định dạng VN: 1.500,25 -> 1500.25
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (commaCount > 1 && dotCount === 0) {
      // VD: 1,500,000 -> 1500000
      s = s.replace(/,/g, '');
    } else if (dotCount === 1 && commaCount === 0) {
      const [intPart, fracPart] = s.split('.');
      // Ở web tài chính VN: 150.000 hay 1.200 (phần nguyên != 0 và đúng 3 số sau dấu chấm) là phân cách hàng nghìn
      if (fracPart.length === 3 && intPart !== '0' && intPart.length >= 1) {
        s = intPart + fracPart;
      }
    } else if (commaCount === 1 && dotCount === 0) {
      const [intPart, fracPart] = s.split(',');
      if (!commaAsDecimal && fracPart.length === 3 && intPart !== '0') {
        s = intPart + fracPart;
      } else {
        s = `${intPart}.${fracPart}`;
      }
    }
    const val = Number(s);
    return Number.isFinite(val) ? val : NaN;
  }

  function excelColNameToIndex(colStr) {
    const s = String(colStr || '').toUpperCase();
    let idx = 0;
    for (let i = 0; i < s.length; i++) {
      idx = idx * 26 + (s.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function excelIndexToColName(idx) {
    let n = Number(idx) + 1;
    let out = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function resolveTableCellNumericValue(colIdx, rowIdx, tableContext, visited) {
    if (!tableContext || !Array.isArray(tableContext.rows)) return 0;
    if (rowIdx < 0 || rowIdx >= tableContext.rows.length || colIdx < 0) return 0;
    if (colIdx === 0) return rowIdx + 1; // Cột A là TT (1, 2, 3...)
    const key = `${rowIdx}:${colIdx}`;
    if (visited.has(key)) return 0; // Tránh vòng lặp vô hạn
    const row = tableContext.rows[rowIdx];
    const raw = row && row[colIdx] !== undefined ? String(row[colIdx]).trim() : '';
    if (!raw) return 0;
    if (raw.startsWith('=')) {
      const nextVisited = new Set(visited);
      nextVisited.add(key);
      const sub = evaluateExcelFormula(raw, tableContext, nextVisited);
      return sub.ok ? sub.value : 0;
    }
    const parsed = parseFormulaNumberToken(raw.replace(/\s+/g, ''), true);
    if (!Number.isNaN(parsed)) return parsed;
    return parseNumberVN(raw);
  }

  function tokenizeExcelExpression(expr) {
    const normalized = String(expr || '')
      .replace(/[×·]/g, '*')
      .replace(/[÷]/g, '/')
      .replace(/[–—−]/g, '-');

    const hasSemicolon = normalized.includes(';');
    const tokens = [];
    let i = 0;
    const n = normalized.length;
    let funcParenDepth = 0;
    const parenIsFunc = [];

    while (i < n) {
      const ch = normalized[i];
      if (/\s/.test(ch)) { i++; continue; }

      // So sánh 2 ký tự
      const two = normalized.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>' || two === '!=') {
        tokens.push({ type: 'op', value: two });
        i += 2;
        continue;
      }

      // Số (có thể chứa dấu . hoặc dấu , nếu ngoài hàm hoặc khi dùng ; phân tách đối số)
      if (/\d/.test(ch)) {
        const allowCommaInNum = hasSemicolon || funcParenDepth === 0;
        let j = i;
        while (j < n) {
          const c = normalized[j];
          if (/\d/.test(c)) {
            j++;
          } else if (c === '.' && j + 1 < n && /\d/.test(normalized[j + 1])) {
            j++;
          } else if (allowCommaInNum && c === ',' && j + 1 < n && /\d/.test(normalized[j + 1])) {
            j++;
          } else {
            break;
          }
        }
        const rawNum = normalized.slice(i, j);
        const numVal = parseFormulaNumberToken(rawNum, allowCommaInNum);
        if (Number.isNaN(numVal)) return { error: `Số không hợp lệ: ${rawNum}` };
        tokens.push({ type: 'num', value: numVal });
        i = j;
        continue;
      }

      // Tên hàm Excel hoặc tham chiếu ô (VD: SUM, AVERAGE, C1)
      if (/[A-Za-z]/.test(ch)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_]/.test(normalized[j])) j++;
        const ident = normalized.slice(i, j).toUpperCase();
        // Kiểm tra xem ngay sau có '(' không -> là hàm Excel
        let k = j;
        while (k < n && /\s/.test(normalized[k])) k++;
        if (k < n && normalized[k] === '(' && EXCEL_FUNC_NAMES.has(ident)) {
          tokens.push({ type: 'func', value: ident });
        } else if (/^[A-Z]{1,2}\d+$/.test(ident)) {
          tokens.push({ type: 'cell', value: ident });
        } else {
          return { error: `Không nhận diện được hàm/ký hiệu: ${ident}` };
        }
        i = j;
        continue;
      }

      if (ch === '(') {
        const prev = tokens[tokens.length - 1];
        const isFuncCall = !!(prev && prev.type === 'func');
        parenIsFunc.push(isFuncCall);
        if (isFuncCall) funcParenDepth++;
        tokens.push({ type: 'lparen', value: '(' });
        i++;
        continue;
      }
      if (ch === ')') {
        const wasFunc = parenIsFunc.pop();
        if (wasFunc && funcParenDepth > 0) funcParenDepth--;
        tokens.push({ type: 'rparen', value: ')' });
        i++;
        continue;
      }
      if (ch === ',' || ch === ';') {
        tokens.push({ type: 'sep', value: ch });
        i++;
        continue;
      }
      if (ch === ':') {
        tokens.push({ type: 'colon', value: ':' });
        i++;
        continue;
      }
      if ('+-*/^%<>='.includes(ch)) {
        tokens.push({ type: 'op', value: ch });
        i++;
        continue;
      }
      return { error: `Ký tự không hợp lệ trong công thức: ${ch}` };
    }

    // Chèn phép nhân ngầm định: VD 2(10+5) -> 2*(10+5), (2+3)(4+1) -> (2+3)*(4+1), 10%(200) -> 10%*(200)
    const expanded = [];
    for (let t = 0; t < tokens.length; t++) {
      const cur = tokens[t];
      const prev = expanded[expanded.length - 1];
      if (prev && (prev.type === 'num' || prev.type === 'rparen' || prev.type === 'cell' || (prev.type === 'op' && prev.value === '%'))) {
        if (cur.type === 'lparen' || cur.type === 'func') {
          expanded.push({ type: 'op', value: '*' });
        }
      }
      expanded.push(cur);
    }

    return { tokens: expanded };
  }

  function evaluateExcelFormula(rawFormula, tableContext = null, visited = new Set()) {
    const trimmed = String(rawFormula || '').trim();
    if (!trimmed.startsWith('=')) return { ok: false, error: 'Công thức phải bắt đầu bằng dấu =' };
    const expr = trimmed.slice(1).trim();
    if (!expr) return { ok: false, error: 'Công thức trống' };

    const tokRes = tokenizeExcelExpression(expr);
    if (tokRes.error) return { ok: false, error: tokRes.error };
    const tokens = tokRes.tokens;
    if (!tokens.length) return { ok: false, error: 'Công thức trống' };

    let pos = 0;
    const peek = (offset = 0) => tokens[pos + offset] || null;
    const consume = () => tokens[pos++] || null;

    function parseCellRef(cellTok) {
      const m = /^([A-Z]{1,2})(\d+)$/.exec(cellTok.value);
      if (!m) throw new Error(`Ô không hợp lệ: ${cellTok.value}`);
      return { col: excelColNameToIndex(m[1]), row: Number(m[2]) - 1 };
    }

    function expandRange(startCell, endCell) {
      const r1 = Math.min(startCell.row, endCell.row);
      const r2 = Math.max(startCell.row, endCell.row);
      const c1 = Math.min(startCell.col, endCell.col);
      const c2 = Math.max(startCell.col, endCell.col);
      const vals = [];
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          vals.push(resolveTableCellNumericValue(c, r, tableContext, visited));
        }
      }
      return vals;
    }

    function evalFunction(name, argGroups) {
      const flat = [];
      argGroups.forEach((g) => {
        if (Array.isArray(g)) flat.push(...g);
        else flat.push(g);
      });

      switch (name) {
        case 'SUM':
          return flat.reduce((a, b) => a + b, 0);
        case 'AVERAGE':
        case 'AVG':
          if (flat.length === 0) throw new Error('AVERAGE cần ít nhất 1 số');
          return flat.reduce((a, b) => a + b, 0) / flat.length;
        case 'MIN':
          if (flat.length === 0) throw new Error('MIN cần ít nhất 1 số');
          return Math.min(...flat);
        case 'MAX':
          if (flat.length === 0) throw new Error('MAX cần ít nhất 1 số');
          return Math.max(...flat);
        case 'COUNT':
          return flat.length;
        case 'PRODUCT':
          if (flat.length === 0) return 0;
          return flat.reduce((a, b) => a * b, 1);
        case 'ROUND': {
          const val = flat[0] ?? 0;
          const digits = Math.trunc(flat[1] ?? 0);
          const factor = Math.pow(10, digits);
          return Math.round(val * factor) / factor;
        }
        case 'ROUNDUP': {
          const val = flat[0] ?? 0;
          const digits = Math.trunc(flat[1] ?? 0);
          const factor = Math.pow(10, digits);
          return (val >= 0 ? Math.ceil(val * factor) : Math.floor(val * factor)) / factor;
        }
        case 'ROUNDDOWN': {
          const val = flat[0] ?? 0;
          const digits = Math.trunc(flat[1] ?? 0);
          const factor = Math.pow(10, digits);
          return Math.trunc(val * factor) / factor;
        }
        case 'INT':
          return Math.floor(flat[0] ?? 0);
        case 'ABS':
          return Math.abs(flat[0] ?? 0);
        case 'SQRT': {
          const v = flat[0] ?? 0;
          if (v < 0) throw new Error('SQRT không nhận số âm');
          return Math.sqrt(v);
        }
        case 'POWER':
          return Math.pow(flat[0] ?? 0, flat[1] ?? 1);
        case 'MOD': {
          const a = flat[0] ?? 0;
          const b = flat[1] ?? 0;
          if (b === 0) throw new Error('Lỗi chia cho 0');
          return ((a % b) + b) % b;
        }
        case 'IF': {
          const cond = argGroups[0];
          const condVal = Array.isArray(cond) ? cond[0] : cond;
          const tVal = argGroups[1] !== undefined ? (Array.isArray(argGroups[1]) ? argGroups[1][0] : argGroups[1]) : 1;
          const fVal = argGroups[2] !== undefined ? (Array.isArray(argGroups[2]) ? argGroups[2][0] : argGroups[2]) : 0;
          return condVal ? tVal : fVal;
        }
        default:
          throw new Error(`Hàm chưa hỗ trợ: ${name}`);
      }
    }

    function parseComparison() {
      let left = parseAddSub();
      while (peek() && peek().type === 'op' && ['=', '<>', '!=', '<', '>', '<=', '>='].includes(peek().value)) {
        const op = consume().value;
        const right = parseAddSub();
        if (op === '=') left = (Math.abs(left - right) < 1e-9) ? 1 : 0;
        else if (op === '<>' || op === '!=') left = (Math.abs(left - right) >= 1e-9) ? 1 : 0;
        else if (op === '<') left = left < right ? 1 : 0;
        else if (op === '>') left = left > right ? 1 : 0;
        else if (op === '<=') left = left <= right ? 1 : 0;
        else if (op === '>=') left = left >= right ? 1 : 0;
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? (left + right) : (left - right);
      }
      return left;
    }

    function parseMulDiv() {
      let left = parsePower();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePower();
        if (op === '/') {
          if (right === 0) throw new Error('Lỗi chia cho 0');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parsePower() {
      let base = parseUnary();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        consume();
        const exp = parsePower();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().type === 'op' && peek().value === '%') {
        consume();
        val = val / 100;
      }
      return val;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('Thiếu toán hạng');

      if (tok.type === 'num') {
        consume();
        return tok.value;
      }

      if (tok.type === 'cell') {
        if (!tableContext) throw new Error(`Không có bảng để tham chiếu ô ${tok.value}`);
        consume();
        const c = parseCellRef(tok);
        return resolveTableCellNumericValue(c.col, c.row, tableContext, visited);
      }

      if (tok.type === 'func') {
        const fnName = consume().value;
        if (!peek() || peek().type !== 'lparen') throw new Error(`Thiếu dấu ( sau hàm ${fnName}`);
        consume(); // '('
        const args = [];
        if (peek() && peek().type !== 'rparen') {
          while (true) {
            // Hỗ trợ dải ô C1:C5 trong đối số hàm
            if (peek() && peek().type === 'cell' && peek(1) && peek(1).type === 'colon' && peek(2) && peek(2).type === 'cell') {
              if (!tableContext) throw new Error('Tham chiếu dải ô chỉ áp dụng trong bảng');
              const cStart = parseCellRef(consume());
              consume(); // ':'
              const cEnd = parseCellRef(consume());
              args.push(expandRange(cStart, cEnd));
            } else {
              args.push(parseComparison());
            }
            if (peek() && peek().type === 'sep') {
              consume();
              continue;
            }
            break;
          }
        }
        if (!peek() || peek().type !== 'rparen') throw new Error(`Thiếu dấu ) đóng hàm ${fnName}`);
        consume();
        return evalFunction(fnName, args);
      }

      if (tok.type === 'lparen') {
        consume();
        const val = parseComparison();
        if (!peek() || peek().type !== 'rparen') throw new Error('Thiếu dấu ngoặc đóng )');
        consume();
        return val;
      }

      throw new Error(`Biểu thức không hợp lệ tại "${tok.value}"`);
    }

    try {
      const result = parseComparison();
      if (pos < tokens.length) {
        return { ok: false, error: `Dư ký tự "${tokens[pos].value}"` };
      }
      if (typeof result !== 'number' || !Number.isFinite(result)) {
        return { ok: false, error: 'Kết quả không hợp lệ' };
      }
      const cleanVal = Math.round(result * 1e8) / 1e8;
      return { ok: true, value: cleanVal };
    } catch (err) {
      return { ok: false, error: err.message || 'Lỗi công thức' };
    }
  }

  function formatFormulaNumber(num, isCurrency = false) {
    if (typeof num !== 'number' || !Number.isFinite(num)) return '';
    const clean = Math.round(num * 1e8) / 1e8;
    if (isCurrency) {
      const rounded = Math.round(clean);
      if (rounded === 0) return '0';
      const sign = rounded < 0 ? '-' : '';
      return sign + formatNumberVN(String(Math.abs(rounded)));
    }

    if (clean === 0) return '0';
    const sign = clean < 0 ? '-' : '';
    const abs = Math.abs(clean);
    if (Math.abs(abs - Math.round(abs)) < 1e-8) {
      return sign + formatNumberVN(String(Math.round(abs)));
    }
    // Giữ số thập phân gọn đẹp: tối đa 2 chữ số nếu là số lẻ dài (VD: 100/3 -> 33,33), giữ nguyên nếu gọn (10/4 -> 2,5; 1/8 -> 0,125)
    const fixed4 = String(Number(abs.toFixed(4)));
    const frac4 = fixed4.includes('.') ? fixed4.split('.')[1] : '';
    const finalStr = frac4.length >= 4 ? String(Number(abs.toFixed(2))) : fixed4;
    const [intPart, decPart] = finalStr.split('.');
    const fmtInt = intPart === '0' ? '0' : formatNumberVN(intPart);
    return decPart ? `${sign}${fmtInt},${decPart}` : `${sign}${fmtInt}`;
  }

  // Quét & tính cả công thức toàn ô (=400-(10+20+10)) lẫn công thức nhúng trong câu (VD: "Tiền nước =100+50 nghìn")
  function evaluateFormulasInText(rawText, options = {}) {
    const text = String(rawText ?? '');
    const isCurrency = !!options.isCurrency;
    const tableContext = options.tableContext || null;
    const trimmed = text.trim();

    if (!trimmed) return { changed: false, text, matches: [] };

    // Trường hợp 1: Toàn bộ nội dung bắt đầu bằng dấu =
    if (trimmed.startsWith('=')) {
      const res = evaluateExcelFormula(trimmed, tableContext);
      if (res.ok) {
        const formatted = formatFormulaNumber(res.value, isCurrency);
        return {
          changed: true,
          text: formatted,
          matches: [{ raw: trimmed, result: formatted, value: res.value }]
        };
      }
      return { changed: false, text, matches: [], error: res.error };
    }

    // Trường hợp 2: Công thức nhúng trong đoạn văn bản (VD: "Thanh toán tiền in =150.000*4 đồng" hoặc "Chi phí (=400-(10+20+10))")
    const matches = [];
    let out = '';
    let i = 0;
    const n = text.length;

    const isExprStartChar = (ch) => /[\d(A-Za-z+\-]/.test(ch);
    const isExprBodyChar = (ch) => /[\dA-Za-z_.,;+\-*\/×·÷^%():<>!=]/.test(ch);

    while (i < n) {
      const ch = text[i];
      const prev = i > 0 ? text[i - 1] : '';
      const next = i + 1 < n ? text[i + 1] : '';

      if (ch === '=' && !'<>!='.includes(prev) && next && isExprStartChar(next)) {
        let j = i + 1;
        let depth = 0;
        let lastValidEnd = -1;

        while (j < n) {
          const c = text[j];
          if (c === '(') {
            depth++;
            j++;
            continue;
          }
          if (c === ')') {
            if (depth === 0) break; // Dừng trước ngoặc đóng của câu văn bên ngoài: VD "(=100+50)"
            depth--;
            j++;
            lastValidEnd = j;
            continue;
          }
          if (/\s/.test(c)) {
            // Chỉ ăn khoảng trắng nếu nằm trong ngoặc hoặc nối tiếp bởi toán tử/số
            let k = j;
            while (k < n && /\s/.test(text[k])) k++;
            const afterWs = text[k] || '';
            if (depth > 0 && afterWs && isExprBodyChar(afterWs)) {
              j = k;
              continue;
            }
            if (afterWs && /[+\-*\/×·÷^%]/.test(afterWs)) {
              j = k;
              continue;
            }
            const beforeWs = text[j - 1] || '';
            if (/[+\-*\/×·÷^,;:]/.test(beforeWs) && afterWs && isExprStartChar(afterWs)) {
              j = k;
              continue;
            }
            break;
          }
          if (isExprBodyChar(c)) {
            j++;
            if (depth === 0 && /[\d)%]/.test(c)) {
              lastValidEnd = j;
            }
            continue;
          }
          break;
        }

        if (lastValidEnd > i + 1) {
          let exprBody = text.slice(i + 1, lastValidEnd).trim();
          // Loại dấu câu thừa ở cuối nếu có
          while (exprBody.length > 0 && /[.,;]$/.test(exprBody)) {
            exprBody = exprBody.slice(0, -1);
            lastValidEnd--;
          }
          const hasCalcOp = /[+\-*\/×·÷^%]/.test(exprBody.slice(1)) || /[A-Za-z]+\s*\(/.test(exprBody);
          if (hasCalcOp) {
            const res = evaluateExcelFormula('=' + exprBody, tableContext);
            if (res.ok) {
              const formatted = formatFormulaNumber(res.value, isCurrency);
              matches.push({ raw: '=' + exprBody, result: formatted, value: res.value });
              out += formatted;
              i = lastValidEnd;
              continue;
            }
          }
        }
      }
      out += ch;
      i++;
    }

    return {
      changed: matches.length > 0,
      text: out,
      matches
    };
  }

  function computeReasonTableTotal(reasonTable) {
    if (!reasonTable || !Array.isArray(reasonTable.rows) || reasonTable.rows.length === 0) return 0;
    const costIdx = getReasonTableCostColIndex(reasonTable.columns || []);
    if (costIdx < 0) return 0;
    const tblCtx = { rows: reasonTable.rows, costColIdx: costIdx };
    return reasonTable.rows.reduce((sum, r) => {
      const raw = String((r && r[costIdx]) || '').trim();
      if (!raw) return sum;
      if (raw.startsWith('=')) {
        const res = evaluateExcelFormula(raw, tblCtx);
        return sum + (res.ok ? Math.round(res.value) : 0);
      }
      return sum + parseNumberVN(raw);
    }, 0);
  }

  // ==================== V3.7: HỖ TRỢ ĐA BẢNG (BẢNG 1, 2, 3, 4...) & ICON BẢNG TRONG Ô LÝ DO ====================
  const REASON_TABLE_MARKER_RX = /(?:📊\s*)?\[Bảng\s*(\d+)\]/gi;

  function makeReasonTableMarker(num) {
    return `📊[Bảng ${num}]`;
  }

  function stripReasonTableMarkers(text) {
    return String(text || '')
      .replace(REASON_TABLE_MARKER_RX, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function isReasonTableActive(tbl) {
    if (!tbl || !Array.isArray(tbl.rows) || tbl.rows.length === 0) return false;
    return tbl.rows.some((r) => Array.isArray(r) && r.some((cell, ci) => ci > 0 && String(cell || '').trim() !== ''));
  }

  function getFormReasonTables(form) {
    if (!form) return [];
    if (Array.isArray(form.reasonTables)) {
      return form.reasonTables.map((t, i) => {
        if (!t.num) t.num = i + 1;
        if (!t.id) t.id = `rtbl_${t.num}`;
        if (!Array.isArray(t.columns) || t.columns.length < 3) {
          t.columns = ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'];
        }
        if (!Array.isArray(t.rows)) t.rows = [];
        if (t.autoFillAmount === undefined) t.autoFillAmount = true;
        return t;
      });
    }
    // Tương thích ngược hồ sơ cũ (V3.4–V3.6 chỉ có 1 trường form.reasonTable)
    if (form.reasonTable && isReasonTableActive(form.reasonTable)) {
      return [{
        id: 'rtbl_legacy_1',
        num: 1,
        columns: Array.isArray(form.reasonTable.columns) && form.reasonTable.columns.length >= 3
          ? form.reasonTable.columns
          : ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'],
        rows: Array.isArray(form.reasonTable.rows) ? form.reasonTable.rows : [],
        autoFillAmount: form.reasonTable.autoFillAmount !== false
      }];
    }
    return [];
  }

  function getActiveReasonTables(form) {
    return getFormReasonTables(form).filter(isReasonTableActive);
  }

  function hasActiveReasonTable(form) {
    return getActiveReasonTables(form).length > 0;
  }

  function computeAllReasonTablesTotal(form, onlyAutoFill = false) {
    const tables = getActiveReasonTables(form);
    return tables.reduce((sum, tbl) => {
      if (onlyAutoFill && tbl.autoFillAmount === false) return sum;
      return sum + computeReasonTableTotal(tbl);
    }, 0);
  }

  // Tách nội dung ô Lý do thành chuỗi các đoạn chữ (giữ nguyên từng lần xuống dòng) xen kẽ các bảng đúng vị trí icon 📊[Bảng N]
  function parseReasonSegments(form) {
    const raw = String((form && form.reason) || '').replace(/\r\n/g, '\n');
    const activeTables = getActiveReasonTables(form);
    const byNum = new Map();
    activeTables.forEach((t) => byNum.set(Number(t.num), t));

    const segments = [];
    const usedNums = new Set();
    const rx = new RegExp(REASON_TABLE_MARKER_RX.source, 'gi');
    let lastIndex = 0;
    let match;

    const pushTextChunk = (chunk, trimLeadingNl, trimTrailingNl) => {
      let s = chunk;
      if (trimLeadingNl && s.startsWith('\n')) s = s.slice(1);
      if (trimTrailingNl && s.endsWith('\n')) s = s.slice(0, -1);
      if (s === '') return;
      const lines = s.split('\n');
      if (lines.length > 0) {
        segments.push({ type: 'text', lines });
      }
    };

    while ((match = rx.exec(raw)) !== null) {
      const before = raw.slice(lastIndex, match.index);
      const isAfterTable = segments.length > 0 && segments[segments.length - 1].type === 'table';
      pushTextChunk(before, isAfterTable, true);

      const tblNum = Number(match[1]);
      const tbl = byNum.get(tblNum);
      if (tbl && !usedNums.has(tblNum)) {
        segments.push({ type: 'table', table: tbl, num: tblNum });
        usedNums.add(tblNum);
      }
      lastIndex = rx.lastIndex;
    }

    const tail = raw.slice(lastIndex);
    const tailAfterTable = segments.length > 0 && segments[segments.length - 1].type === 'table';
    pushTextChunk(tail, tailAfterTable, false);

    // Đảm bảo hồ sơ cũ (không có marker trong chữ) hoặc bảng chưa có marker vẫn hiển thị đầy đủ ở cuối
    activeTables.forEach((tbl) => {
      if (!usedNums.has(Number(tbl.num))) {
        segments.push({ type: 'table', table: tbl, num: Number(tbl.num) });
        usedNums.add(Number(tbl.num));
      }
    });

    return segments;
  }

  const VN_PROVINCES = [
    'an giang', 'ba ria', 'vung tau', 'bac giang', 'bac kan', 'bac lieu', 'bac ninh',
    'ben tre', 'binh dinh', 'quy nhon', 'binh duong', 'binh phuoc', 'binh thuan', 'phan thiet',
    'ca mau', 'can tho', 'cao bang', 'da nang', 'dak lak', 'buon ma thuot', 'dak nong',
    'dien bien', 'dong nai', 'bien hoa', 'dong thap', 'gia lai', 'pleiku', 'ha giang',
    'ha nam', 'phu ly', 'ha tinh', 'hai duong', 'hai phong', 'hau giang', 'hoa binh',
    'hung yen', 'khanh hoa', 'nha trang', 'kien giang', 'phu quoc', 'rach gia', 'kon tum',
    'lai chau', 'lam dong', 'da lat', 'lang son', 'lao cai', 'sa pa', 'long an',
    'nam dinh', 'nghe an', 'tp vinh', 'thanh pho vinh', 'ninh binh', 'ninh thuan', 'phan rang',
    'phu tho', 'viet tri', 'phu yen', 'tuy hoa', 'quang binh', 'dong hoi', 'quang nam', 'hoi an', 'tam ky',
    'quang ngai', 'quang ninh', 'ha long', 'cam pha', 'mong cai', 'uong bi', 'quang tri', 'dong ha',
    'soc trang', 'son la', 'tay ninh', 'thai binh', 'thai nguyen', 'thanh hoa', 'sam son',
    'thua thien hue', 'tp hue', 'thanh pho hue', 'tien giang', 'my tho', 'tra vinh',
    'tuyen quang', 'vinh long', 'vinh phuc', 'vinh yen', 'phuc yen', 'yen bai',
    'ho chi minh', 'tp hcm', 'tp.hcm', 'tphcm', 'sai gon', 'thu duc'
  ];

  const placeLookupCache = new Map();

  function splitKeywordList(csv) {
    return String(csv || '')
      .split(/[,;\n]+/)
      .map((s) => normalizeText(s).trim())
      .filter((s) => s.length >= 2);
  }

  function evaluateLocationAgainstRules(textToCheck, rulesObj) {
    const rules = Object.assign(
      {},
      (window.APP_CONFIG && window.APP_CONFIG.DEFAULT_ALLOWANCE_RULES) || {},
      rulesObj || {}
    );
    const norm = normalizeText(textToCheck || '').trim();
    if (!norm) {
      return { matched: false, tier: 'unknown', amount: '', label: '' };
    }

    const farKeys = splitKeywordList(rules.farKeywords);
    for (const k of farKeys) {
      if (norm.includes(k)) {
        return { matched: true, tier: 'far', amount: rules.farAmount || '500.000', label: `Đi xa (${k.toUpperCase()})` };
      }
    }

    const nearKeys = splitKeywordList(rules.nearKeywords);
    for (const k of nearKeys) {
      if (norm.includes(k)) {
        return { matched: true, tier: 'near', amount: rules.nearAmount || '150.000', label: `Ngoại thành / Vùng gần (${k.toUpperCase()})` };
      }
    }

    const innerKeys = splitKeywordList(rules.innerKeywords);
    for (const k of innerKeys) {
      if (norm.includes(k)) {
        return { matched: true, tier: 'inner', amount: rules.innerAmount || '', label: 'Hà Nội (không tính công tác phí)' };
      }
    }

    for (const prov of VN_PROVINCES) {
      if (norm.includes(prov)) {
        return { matched: true, tier: 'province', amount: rules.provinceAmount || '200.000', label: `Tỉnh (${prov.toUpperCase()})` };
      }
    }

    // Nhận diện từ khoá "tỉnh ..."
    if (/\btinh\s+[a-z]{2,}/i.test(norm)) {
      return { matched: true, tier: 'province', amount: rules.provinceAmount || '200.000', label: 'Đơn vị tỉnh' };
    }

    return { matched: false, tier: 'unknown', amount: '', label: '' };
  }

  function computeAllowanceByLocation(location, rulesObj) {
    const res = evaluateLocationAgainstRules(location, rulesObj);
    return res.matched ? res.amount : '';
  }

  // V3.1: Tra cứu 2 lớp (Offline trước -> nếu chưa rõ địa chỉ công ty thì gọi /api/lookup-place qua OpenStreetMap Nominatim)
  // Nếu vẫn không tìm thấy địa chỉ -> trả về matched: false, amount: '' (để trống 0đ và hiện cảnh báo chọn nhanh)
  async function resolveDestinationAllowance(rawLocation, rulesObj) {
    const query = String(rawLocation || '').trim();
    if (!query || query.length < 2) {
      return { matched: false, tier: 'empty', amount: '', note: '', source: 'none' };
    }

    // Lớp 1: Kiểm tra ngay tức thì từ từ điển 63 tỉnh + Hà Nội + Tập đoàn/Cơ quan + cấu hình trong Cài đặt
    const offline = evaluateLocationAgainstRules(query, rulesObj);
    if (offline.matched) {
      return {
        matched: true,
        tier: offline.tier,
        amount: offline.amount,
        note: offline.label,
        source: 'offline'
      };
    }

    // Kiểm tra bộ nhớ đệm tra cứu trong phiên
    const cacheKey = normalizeText(query);
    if (placeLookupCache.has(cacheKey)) {
      const cached = placeLookupCache.get(cacheKey);
      if (cached && cached.found) {
        const evalCached = evaluateLocationAgainstRules(`${cached.district} ${cached.province} ${cached.displayName}`, rulesObj);
        if (evalCached.matched) {
          return {
            matched: true,
            tier: evalCached.tier,
            amount: evalCached.amount,
            note: `${cached.province || cached.displayName} (${evalCached.label})`,
            source: 'online'
          };
        }
      }
      return { matched: false, tier: 'unknown', amount: '', note: 'Không tìm thấy địa chỉ trên bản đồ', source: 'online_miss' };
    }

    // Lớp 2: Tra cứu trực tuyến qua Cloudflare Function /api/lookup-place (fallback Nominatim nếu cần)
    let lookupData = { found: false };
    try {
      const res = await fetch(`/api/lookup-place?q=${encodeURIComponent(query)}`, { cache: 'no-store' });
      if (res.ok) {
        const j = await res.json();
        if (j && j.ok && j.found) lookupData = j;
      }
    } catch (_) {
      try {
        const r2 = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=vn&limit=2&accept-language=vi&q=${encodeURIComponent(query)}`);
        if (r2.ok) {
          const arr = await r2.json();
          if (Array.isArray(arr) && arr.length > 0) {
            const top = arr[0];
            const addr = top.address || {};
            lookupData = {
              found: true,
              displayName: top.display_name || '',
              province: addr.city || addr.state || addr.province || '',
              district: addr.city_district || addr.suburb || addr.county || ''
            };
          }
        }
      } catch (__) {}
    }

    placeLookupCache.set(cacheKey, lookupData);

    if (lookupData.found) {
      const combined = `${lookupData.district || ''} ${lookupData.province || ''} ${lookupData.displayName || ''}`;
      const evalOnline = evaluateLocationAgainstRules(combined, rulesObj);
      if (evalOnline.matched) {
        const shortLoc = [lookupData.district, lookupData.province].filter(Boolean).join(', ') || lookupData.displayName;
        return {
          matched: true,
          tier: evalOnline.tier,
          amount: evalOnline.amount,
          note: `Địa chỉ: ${shortLoc}`,
          source: 'online'
        };
      }
    }

    // Không tìm thấy trên bản đồ -> mặc định để Trống (0) + báo cho giao diện hiển thị thanh chọn nhanh!
    return {
      matched: false,
      tier: 'unknown',
      amount: '',
      note: 'Chưa xác định được địa chỉ công ty trên bản đồ',
      source: 'online_miss'
    };
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  // Device + IP Detection
  const ANDROID_MODEL_MAP = {
    'SM-S928': 'Samsung Galaxy S24 Ultra',
    'SM-S926': 'Samsung Galaxy S24+',
    'SM-S921': 'Samsung Galaxy S24',
    'SM-S918': 'Samsung Galaxy S23 Ultra',
    'SM-S938': 'Samsung Galaxy S25 Ultra',
    '24117RK2CG': 'Redmi K80 Pro',
    '24129PN74G': 'Xiaomi 15',
    '2410DPN6CC': 'Xiaomi 15 Pro',
    '25010PN30G': 'Xiaomi 15 Ultra',
    '23113RKC6C': 'Redmi K70 Pro'
  };

  async function detectDeviceAndIP() {
    let deviceName = 'Trình duyệt Web';
    const ua = navigator.userAgent || '';
    try {
      if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
        const hints = await navigator.userAgentData.getHighEntropyValues(['model', 'platform', 'platformVersion']);
        const plat = hints.platform || '';
        const model = hints.model || '';
        if (plat === 'Windows') {
          const major = parseInt((hints.platformVersion || '0').split('.')[0], 10);
          deviceName = major >= 13 ? 'Máy tính Windows 11' : 'Máy tính Windows 10';
        } else if (plat === 'macOS') {
          deviceName = 'Máy tính macOS';
        } else if (plat === 'Android') {
          let friendly = model;
          for (const [code, label] of Object.entries(ANDROID_MODEL_MAP)) {
            if (model.toUpperCase().startsWith(code)) { friendly = label; break; }
          }
          deviceName = friendly ? `Android (${friendly})` : 'Điện thoại Android';
        } else if (plat) {
          deviceName = `${plat}${model ? ' ' + model : ''}`;
        }
      }
    } catch (_) {}

    if (deviceName === 'Trình duyệt Web') {
      if (/iPhone/i.test(ua)) {
        const iosM = ua.match(/OS (\d+)[_\d]*/);
        const iosVer = iosM ? `iOS ${iosM[1]}` : 'iOS';
        const w = Math.min(screen.width, screen.height);
        const h = Math.max(screen.width, screen.height);
        let tier = 'iPhone';
        if (h >= 926) tier = 'iPhone (dòng Pro Max / Plus)';
        else if (h >= 844) tier = 'iPhone (dòng Pro / tiêu chuẩn)';
        deviceName = `${tier} - ${iosVer} (${w}x${h})`;
      } else if (/iPad/i.test(ua)) {
        deviceName = 'iPad';
      } else if (/Android/i.test(ua)) {
        const m = ua.match(/Android\s[\d.]+;\s*([^;)]+)/i);
        let model = m ? m[1].replace(/Build\/.*$/, '').trim() : '';
        for (const [code, label] of Object.entries(ANDROID_MODEL_MAP)) {
          if (model.toUpperCase().startsWith(code)) { model = label; break; }
        }
        deviceName = model ? `Android (${model})` : 'Điện thoại Android';
      } else if (/Windows NT 10/i.test(ua)) {
        deviceName = 'Máy tính Windows 10/11';
      } else if (/Macintosh/i.test(ua)) {
        deviceName = 'Máy tính Mac';
      } else if (/Linux/i.test(ua)) {
        deviceName = 'Máy tính Linux';
      }
    }

    let ip = 'Không xác định';
    try {
      const r = await fetch('/api/client-info', { cache: 'no-store' });
      if (r.ok) {
        const j = await r.json();
        if (j && j.ip) ip = j.ip;
      }
    } catch (_) {
      try {
        const r2 = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
        if (r2.ok) {
          const j2 = await r2.json();
          if (j2 && j2.ip) ip = j2.ip;
        }
      } catch (__) {}
    }

    return { deviceName, ip, summary: `${deviceName} | IP: ${ip}` };
  }

  // V3.2 Smart Image Compression:
  // - Ảnh <= 3MB: giữ nguyên 100% chất lượng gốc (không nén lại).
  // - Ảnh > 3MB: tự động nén thông minh xuống <= 3MB vẫn đảm bảo độ nét, rõ chữ.
  function compressImageFile(file, maxBytes = window.APP_CONFIG.MAX_IMAGE_SIZE_BYTES) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh'));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (file.size <= maxBytes && file.type !== 'image/heic') {
          const img = new Image();
          img.onload = () => resolve({
            dataUrl,
            width: img.width,
            height: img.height,
            mime: file.type || 'image/jpeg',
            size: file.size,
            compressed: false
          });
          img.onerror = () => resolve({
            dataUrl,
            width: 1200,
            height: 1600,
            mime: file.type || 'image/jpeg',
            size: file.size,
            compressed: false
          });
          img.src = dataUrl;
          return;
        }
        const img = new Image();
        img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ'));
        img.onload = () => {
          let maxDim = 2600;
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const renderScaled = (w, h, q) => {
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, w, h);
            return canvas.toDataURL('image/jpeg', q);
          };

          let quality = 0.92;
          let outUrl = renderScaled(width, height, quality);
          let estBytes = Math.round(((outUrl.length - outUrl.indexOf(',') - 1) * 3) / 4);

          while (estBytes > maxBytes && quality > 0.52) {
            quality -= 0.06;
            outUrl = renderScaled(width, height, quality);
            estBytes = Math.round(((outUrl.length - outUrl.indexOf(',') - 1) * 3) / 4);
          }

          while (estBytes > maxBytes && Math.max(width, height) > 1400) {
            width = Math.round(width * 0.85);
            height = Math.round(height * 0.85);
            outUrl = renderScaled(width, height, Math.max(0.68, quality));
            estBytes = Math.round(((outUrl.length - outUrl.indexOf(',') - 1) * 3) / 4);
          }

          resolve({
            dataUrl: outUrl,
            width,
            height,
            mime: 'image/jpeg',
            size: estBytes,
            compressed: true
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  // Convert PDF file pages to high-res JPEG dataURLs using pdf.js
  async function convertPdfToImages(file) {
    if (!window.pdfjsLib) {
      throw new Error('Thư viện đọc PDF chưa tải xong. Vui lòng kiểm tra kết nối mạng.');
    }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const buf = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      pages.push({
        name: pdf.numPages > 1 ? `${file.name} (Trang ${p})` : file.name,
        dataUrl,
        width: canvas.width,
        height: canvas.height,
        mime: 'image/jpeg',
        size: Math.round(dataUrl.length * 0.75),
        sourceType: 'pdf'
      });
    }
    return pages;
  }

  // Remove light/white background from uploaded signature image -> transparent crisp ink PNG
  function processSignatureImage(file, removeBg = true) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được ảnh chữ ký'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Ảnh chữ ký không hợp lệ'));
        img.onload = () => {
          const maxW = 600;
          let w = img.width, h = img.height;
          if (w > maxW) {
            h = Math.round(h * (maxW / w));
            w = maxW;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          if (removeBg) {
            const imgData = ctx.getImageData(0, 0, w, h);
            const d = imgData.data;
            for (let i = 0; i < d.length; i += 4) {
              const r = d[i], g = d[i + 1], b = d[i + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              const sat = Math.max(r, g, b) - Math.min(r, g, b);
              if (lum > 205 && sat < 35) {
                d[i + 3] = 0; // Transparent background
              } else if (lum > 165 && sat < 30) {
                // Soft anti-aliased edge
                d[i + 3] = Math.round(((205 - lum) / 40) * d[i + 3]);
              }
            }
            ctx.putImageData(imgData, 0, 0);
          }
          resolve(canvas.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // V3: Tự động kiểm tra version.json & xoá sạch cache + Service Worker cũ trên mọi thiết bị khi có bản mới (giữ nguyên IndexedDB & dữ liệu!)
  async function clearBrowserCachesAndReload(newVersion) {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if (navigator.serviceWorker) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(async (r) => {
          try { if (r.active) r.active.postMessage({ type: 'CLEAR_ALL_CACHES' }); } catch (_) {}
          try { await r.unregister(); } catch (_) {}
        }));
      }
    } catch (_) {}
    if (newVersion) {
      localStorage.setItem('qtdt_app_version', newVersion);
      sessionStorage.setItem('qtdt_reloaded_for_ver', newVersion);
    }
    const url = new URL(window.location.href);
    url.searchParams.set('_v', newVersion || String(Date.now()));
    window.location.replace(url.toString());
  }

  async function checkAndClearCacheOnUpdate(onBeforeReload) {
    if (!location.protocol.startsWith('http')) return false;
    try {
      // Dọn tham số ?_v=... trên thanh địa chỉ sau khi vừa reload bản mới xong
      const curUrl = new URL(window.location.href);
      if (curUrl.searchParams.has('_v')) {
        curUrl.searchParams.delete('_v');
        window.history.replaceState({}, '', curUrl.pathname + curUrl.search + curUrl.hash);
      }

      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json();
      const remoteVer = String(data.version || '').trim();
      if (!remoteVer) return false;

      const loadedVer = String((window.APP_CONFIG && window.APP_CONFIG.APP_VERSION) || '').trim();
      const storedVer = localStorage.getItem('qtdt_app_version');
      const alreadyReloadedFor = sessionStorage.getItem('qtdt_reloaded_for_ver');

      const mismatchLoaded = loadedVer && loadedVer !== remoteVer;
      const mismatchStored = storedVer && storedVer !== remoteVer;

      if ((mismatchLoaded || mismatchStored) && alreadyReloadedFor !== remoteVer) {
        if (typeof onBeforeReload === 'function') {
          try { onBeforeReload(remoteVer); } catch (_) {}
        }
        await new Promise((r) => setTimeout(r, 350));
        await clearBrowserCachesAndReload(remoteVer);
        return true;
      }

      localStorage.setItem('qtdt_app_version', remoteVer);
    } catch (_) {}
    return false;
  }

  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(',')[1] || '';
    const bin = atob(base64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  return {
    numberToVietnameseWords,
    formatNumberVN,
    parseNumberVN,
    escapeHtml,
    generateId,
    generateSalt,
    hashPin,
    getTodayParts,
    getVietnameseWeekday,
    formatDateTimeVN,
    extractCourseName,
    extractLecturerNameFromReason,
    extractUnitFromReason,
    getReasonTableCostColIndex,
    computeReasonTableTotal,
    excelIndexToColName,
    evaluateExcelFormula,
    formatFormulaNumber,
    evaluateFormulasInText,
    makeReasonTableMarker,
    stripReasonTableMarkers,
    isReasonTableActive,
    getFormReasonTables,
    getActiveReasonTables,
    computeAllReasonTablesTotal,
    parseReasonSegments,
    hasActiveReasonTable,
    evaluateLocationAgainstRules,
    computeAllowanceByLocation,
    resolveDestinationAllowance,
    normalizeText,
    detectDeviceAndIP,
    compressImageFile,
    convertPdfToImages,
    processSignatureImage,
    clearBrowserCachesAndReload,
    checkAndClearCacheOnUpdate,
    dataUrlToUint8Array
  };
})();
