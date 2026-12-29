window.ExtendedTools = (() => {
  // ==================== TEMPLATE SPECS (ĐO CHÍNH XÁC TỪ 2 FILE PDF BIỂU MẪU) ====================
  const CCCD_TPL = {
    pageW: 210,
    pageH: 297,
    boxW: 103.29,
    boxH: 66.50,
    boxX: 53.36,       // Căn giữa tuyệt đối: (210 - 103.29) / 2
    boxTopY: 58.00,    // Khớp mẫu 57.99 mm
    boxBotY: 159.70,   // Khớp mẫu 159.70 mm
    defaultRadiusMm: 4.5,
    borderRgb: [165, 165, 165],
    borderWidthMm: 0.35
  };

  const DIPLOMA_TPL = {
    pageW: 297,
    pageH: 210,
    boxW: 260.88,      // Khớp mẫu 260.88 mm
    boxH: 170.39,      // Khớp mẫu 170.39 mm
    boxX: 18.06,       // Căn giữa tuyệt đối: (297 - 260.88) / 2
    boxY: 19.81,       // Căn giữa tuyệt đối: (210 - 170.39) / 2
    borderRgb: [165, 165, 165],
    borderWidthMm: 0.35
  };

  // ==================== CRISP INLINE SVG ICONS (KHÔNG DÙNG EMOJI MỚI DỄ LỖI Ô VUÔNG TRÊN WINDOWS) ====================
  const ICO = {
    card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="8" cy="11.5" r="2"/><path d="M5.2 16c.6-1.3 1.7-2 2.8-2s2.2.7 2.8 2"/><line x1="14" y1="10" x2="19" y2="10"/><line x1="14" y1="14" x2="18" y2="14"/></svg>',
    diploma: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-5"/></svg>',
    qr: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M17 17h4v4h-4z"/><path d="M14 20h1"/><path d="M20 14h1"/></svg>',
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    upload: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    crop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>',
    rotL: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    rotR: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
    flip180: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 16-4-4 4-4"/><path d="M3 12h18"/><path d="m17 8 4 4-4 4"/></svg>',
    magic: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4-1 4-4 1 4 1 1 4 1-4 4-1-4-1-1-4Z"/><path d="M5 14l-.5 2-2 .5 2 .5.5 2 .5-2 2-.5-2-.5-.5-2Z"/></svg>',
    pdf: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>'
  };

  // ==================== MODULE STATE ====================
  const extState = {
    subTab: 'cccd', // 'cccd' | 'diploma' | 'qr'
    cccd: {
      front: null, // { name, img, natW, natH, corners, previewUrl, autoOrientationNote }
      back: null,
      cornerRadiusMm: CCCD_TPL.defaultRadiusMm,
      showBorder: true,
      sharpen: true,
      magicEnhance: false,
      autoOrient: true
    },
    diploma: {
      item: null, // { name, img, natW, natH, corners, previewUrl, previewW, previewH, autoOrientationNote }
      fitMode: 'balanced', // 'balanced' | 'fill'
      showBorder: true,
      sharpen: true,
      magicEnhance: true, // CamScanner sáng rõ, khử bóng đèn mặc định bật cho bằng cấp
      autoOrient: true
    },
    qr: {
      mode: 'link', // 'link' | 'text' | 'image'
      linkValue: '',
      textValue: '',
      imageFile: null,
      imageDirectUrl: '',
      imageUseViewerPage: true,
      imageUploading: false,
      title: '',
      subtitle: '',
      fgColor: '#0f172a',
      ecl: 'H',
      useLogo: false,
      customLogoUrl: '',
      cardPngUrl: '',
      encodedPayload: '',
      qrVersion: 0
    }
  };

  let hostCallbacks = {
    showToast: () => {},
    openModal: () => {},
    closeModal: () => {},
    openScaledA4Modal: null,
    bindSplitResizer: () => {},
    getSplitLeftPct: () => 52,
    getCurrentUser: () => null,
    getAdminLogo: () => './assets/icon.svg'
  };

  function U() { return window.AppUtils; }

  // Tự bảo vệ CSS: nếu trình duyệt có giữ cache bản CSS cũ chưa kịp nạp lớp .ext-*, tự chèn fallback ngay lập tức!
  function ensureCriticalStylesLoaded() {
    if (document.getElementById('extToolsSelfStyle')) return;
    const probe = document.createElement('div');
    probe.className = 'ext-a4-paper portrait';
    probe.style.position = 'fixed';
    probe.style.left = '-9999px';
    document.body.appendChild(probe);
    const cs = window.getComputedStyle(probe);
    const hasCss = cs && cs.borderRadius === '8px' && cs.overflow === 'hidden';
    probe.remove();
    if (hasCss) return;

    const style = document.createElement('style');
    style.id = 'extToolsSelfStyle';
    style.textContent = `
      .ext-compact-row{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:14px;background:var(--glass-strong);border:1.5px dashed var(--input-border);margin-bottom:10px}
      .ext-compact-row.has-img{border-style:solid;border-color:rgba(16,185,129,.48)}
      .ext-mini-thumb{width:84px;height:54px;border-radius:9px;background:rgba(148,163,184,.16);border:1px solid var(--input-border);overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:pointer}
      .ext-mini-thumb img{width:100%;height:100%;object-fit:cover;display:block}
      .ext-a4-paper{position:relative;width:100%;background:#fff;border-radius:8px;box-shadow:0 12px 32px rgba(15,23,42,.18);overflow:hidden;cursor:zoom-in}
      .ext-a4-paper.portrait{max-width:410px;aspect-ratio:210/297}
      .ext-a4-paper.landscape{max-width:560px;aspect-ratio:297/210}
      .ext-a4-slot{position:absolute;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fff}
      .ext-a4-slot img{width:100%;height:100%;object-fit:fill;display:block}
      .ext-a4-frame-border{position:absolute;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2}
      .ext-a4-diploma-img{position:absolute;object-fit:fill;display:block;z-index:1}
      .ext-qr-preview-img{width:100%;max-width:360px;height:auto;border-radius:14px;display:block}
    `;
    document.head.appendChild(style);
  }

  function buildTodayFileSuffix() {
    const t = U().getTodayParts();
    return `${t.day}.${t.month}.${t.year}`;
  }

  function safeDownloadFilename(name, ext) {
    const clean = String(name || 'Tai_lieu')
      .replace(/[\/\\:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
    return `${clean || 'Tai_lieu'}.${ext}`;
  }

  function triggerDataUrlDownload(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 500);
  }

  // ==================== 1. ĐỌC ẢNH GỐC (KHÔNG NÉN) + XOAY 90°/180° ====================
  function loadFileAsOriginalImage(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('Chưa chọn tệp'));
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
      if (isPdf) {
        if (!window.pdfjsLib) {
          return reject(new Error('Thư viện đọc PDF chưa tải xong. Vui lòng thử lại sau giây lát.'));
        }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        file.arrayBuffer().then(async (buf) => {
          try {
            const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
            const page = await pdf.getPage(1);
            const viewport = page.getViewport({ scale: 2.8 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport }).promise;
            const dataUrl = canvas.toDataURL('image/png');
            const img = new Image();
            img.onload = () => resolve({
              img, dataUrl,
              natW: img.naturalWidth || canvas.width,
              natH: img.naturalHeight || canvas.height,
              mime: 'image/png'
            });
            img.onerror = () => reject(new Error('Không thể dựng ảnh từ PDF'));
            img.src = dataUrl;
          } catch (err) {
            reject(err);
          }
        }).catch(reject);
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh'));
      reader.onload = () => {
        const dataUrl = reader.result;
        const img = new Image();
        img.onload = () => resolve({
          img, dataUrl,
          natW: img.naturalWidth || img.width,
          natH: img.naturalHeight || img.height,
          mime: file.type || 'image/png'
        });
        img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ'));
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function rotateImageDegrees(img, degrees) {
    return new Promise((resolve) => {
      const deg = ((degrees % 360) + 360) % 360;
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (deg === 0) {
        return resolve({ img, natW: w, natH: h });
      }
      const c = document.createElement('canvas');
      if (deg === 90 || deg === 270) {
        c.width = h;
        c.height = w;
      } else {
        c.width = w;
        c.height = h;
      }
      const ctx = c.getContext('2d');
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.drawImage(img, -w / 2, -h / 2);
      const dataUrl = c.toDataURL('image/png');
      const out = new Image();
      out.onload = () => resolve({ img: out, dataUrl, natW: c.width, natH: c.height });
      out.src = dataUrl;
    });
  }

  // ==================== 2. CAMSCANNER-GRADE DOCUMENT DETECTOR (XỬ LÝ BÓNG ĐÈN, NẾP GẤP GIỮA BẰNG, NỀN SÁNG/TỐI) ====================
  function orderQuadCorners(pts) {
    const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
    const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
    const sorted = [...pts].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    let tlIdx = 0;
    let minSum = Infinity;
    sorted.forEach((p, idx) => {
      const s = p.x + p.y;
      if (s < minSum) { minSum = s; tlIdx = idx; }
    });
    return [0, 1, 2, 3].map((i) => sorted[(tlIdx + i) % 4]);
  }

  function computeConvexHull(points) {
    if (points.length <= 3) return points;
    const pts = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (let i = 0; i < pts.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pts[i]) <= 0) lower.pop();
      lower.push(pts[i]);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pts[i]) <= 0) upper.pop();
      upper.push(pts[i]);
    }
    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }

  function quadArea(q) {
    let a = 0;
    for (let i = 0; i < 4; i++) {
      const p1 = q[i], p2 = q[(i + 1) % 4];
      a += p1.x * p2.y - p2.x * p1.y;
    }
    return Math.abs(a) * 0.5;
  }

  function findBestQuadFromHull(hull) {
    const n = hull.length;
    if (n < 4) return null;
    let iTL = 0, iTR = 0, iBR = 0, iBL = 0;
    let minSum = Infinity, maxSum = -Infinity, maxDiff = -Infinity, minDiff = Infinity;
    for (let i = 0; i < n; i++) {
      const p = hull[i];
      const s = p.x + p.y, d = p.x - p.y;
      if (s < minSum) { minSum = s; iTL = i; }
      if (s > maxSum) { maxSum = s; iBR = i; }
      if (d > maxDiff) { maxDiff = d; iTR = i; }
      if (d < minDiff) { minDiff = d; iBL = i; }
    }
    const idxs = [iTL, iTR, iBR, iBL];
    for (let round = 0; round < 9; round++) {
      let improved = false;
      let curA = quadArea(idxs.map((k) => hull[k]));
      for (let slot = 0; slot < 4; slot++) {
        let bestK = idxs[slot];
        for (let cand = 0; cand < n; cand++) {
          if (idxs.includes(cand)) continue;
          const trial = [...idxs];
          trial[slot] = cand;
          const a = quadArea(trial.map((k) => hull[k]));
          if (a > curA + 0.5) {
            curA = a;
            bestK = cand;
            improved = true;
          }
        }
        idxs[slot] = bestK;
      }
      if (!improved) break;
    }
    return orderQuadCorners(idxs.map((k) => hull[k]));
  }

  // Phép toán hình thái học tách trục O(W*H) cực nhanh: Dilate (giãn) & Erode (co) để hàn liền nếp gấp giữa bằng đại học!
  function morphDilate1D(src, w, h, radius) {
    const tmp = new Uint8Array(w * h);
    const dst = new Uint8Array(w * h);
    // Horizontal pass
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let count = 0;
      for (let x = 0; x <= Math.min(w - 1, radius); x++) count += src[row + x];
      for (let x = 0; x < w; x++) {
        tmp[row + x] = count > 0 ? 1 : 0;
        const removeX = x - radius;
        const addX = x + radius + 1;
        if (removeX >= 0) count -= src[row + removeX];
        if (addX < w) count += src[row + addX];
      }
    }
    // Vertical pass
    for (let x = 0; x < w; x++) {
      let count = 0;
      for (let y = 0; y <= Math.min(h - 1, radius); y++) count += tmp[y * w + x];
      for (let y = 0; y < h; y++) {
        dst[y * w + x] = count > 0 ? 1 : 0;
        const removeY = y - radius;
        const addY = y + radius + 1;
        if (removeY >= 0) count -= tmp[removeY * w + x];
        if (addY < h) count += tmp[addY * w + x];
      }
    }
    return dst;
  }

  function morphErode1D(src, w, h, radius) {
    const inv = new Uint8Array(w * h);
    for (let i = 0; i < src.length; i++) inv[i] = src[i] ? 0 : 1;
    const dil = morphDilate1D(inv, w, h, radius);
    for (let i = 0; i < dil.length; i++) dil[i] = dil[i] ? 0 : 1;
    return dil;
  }

  function morphClose(mask, w, h, radius) {
    return morphErode1D(morphDilate1D(mask, w, h, radius), w, h, radius);
  }

  function morphOpen(mask, w, h, radius) {
    return morphDilate1D(morphErode1D(mask, w, h, radius), w, h, radius);
  }

  function isQuadGeometryValid(quad, w, h) {
    if (!quad || quad.length !== 4) return false;
    const area = quadArea(quad);
    const ratio = area / (w * h);
    if (ratio < 0.14 || ratio > 0.995) return false;
    // Kiểm tra 4 góc phải nằm trong khoảng [45°..135°] để loại bỏ tứ giác méo dị dạng
    for (let i = 0; i < 4; i++) {
      const prev = quad[(i + 3) % 4];
      const cur = quad[i];
      const next = quad[(i + 1) % 4];
      const v1x = prev.x - cur.x, v1y = prev.y - cur.y;
      const v2x = next.x - cur.x, v2y = next.y - cur.y;
      const len1 = Math.hypot(v1x, v1y);
      const len2 = Math.hypot(v2x, v2y);
      if (len1 < Math.min(w, h) * 0.15 || len2 < Math.min(w, h) * 0.15) return false;
      const cosA = (v1x * v2x + v1y * v2y) / (len1 * len2);
      if (Math.abs(cosA) > 0.72) return false; // góc < ~44° hoặc > ~136°
    }
    return true;
  }

  function detectDocumentCorners(img, isCard = true) {
    const maxDim = 360;
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const w = Math.max(48, Math.round(natW * scale));
    const h = Math.max(48, Math.round(natH * scale));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const raw = ctx.getImageData(0, 0, w, h).data;

    // 1. Làm mượt nhẹ 3x3 để khử nhiễu hạt bàn gỗ/giấy
    const rgb = new Float32Array(w * h * 3);
    const gray = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        const y0 = y > 0 ? y - 1 : 0, y1 = y < h - 1 ? y + 1 : h - 1;
        const x0 = x > 0 ? x - 1 : 0, x1 = x < w - 1 ? x + 1 : w - 1;
        for (let yy = y0; yy <= y1; yy++) {
          for (let xx = x0; xx <= x1; xx++) {
            const p = (yy * w + xx) * 4;
            sr += raw[p]; sg += raw[p + 1]; sb += raw[p + 2]; cnt++;
          }
        }
        const i = y * w + x;
        const rr = sr / cnt, gg = sg / cnt, bb = sb / cnt;
        rgb[i * 3] = rr; rgb[i * 3 + 1] = gg; rgb[i * 3 + 2] = bb;
        gray[i] = 0.299 * rr + 0.587 * gg + 0.114 * bb;
      }
    }

    // 2. Tính độ lớn biên Sobel
    const grad = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x;
        const gx = -gray[i - w - 1] + gray[i - w + 1] - 2 * gray[i - 1] + 2 * gray[i + 1] - gray[i + w - 1] + gray[i + w + 1];
        const gy = -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
        grad[i] = Math.hypot(gx, gy);
      }
    }

    // 3. Lấy mẫu trung vị riêng từng cạnh (Trên, Dưới, Trái, Phải) -> nội suy nền mượt chống bóng đổ 1 bên!
    const pad = Math.max(3, Math.round(Math.min(w, h) * 0.03));
    const sampleRegionMedian = (x0, y0, x1, y1) => {
      const rs = [], gs = [], bs = [];
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * w + x) * 3;
          rs.push(rgb[i]); gs.push(rgb[i + 1]); bs.push(rgb[i + 2]);
        }
      }
      const med = (a) => { a.sort((p, q) => p - q); return a[Math.floor(a.length / 2)] || 245; };
      return [med(rs), med(gs), med(bs)];
    };
    const topM = sampleRegionMedian(0, 0, w, pad);
    const botM = sampleRegionMedian(0, h - pad, w, h);
    const leftM = sampleRegionMedian(0, 0, pad, h);
    const rightM = sampleRegionMedian(w - pad, 0, w, h);

    const colorDiff = new Float32Array(w * h);
    const borderDiffs = [];
    const borderGrads = [];
    const wDen = Math.max(1, w - 1);
    const hDen = Math.max(1, h - 1);

    for (let y = 0; y < h; y++) {
      const v = y / hDen;
      const bvr = topM[0] * (1 - v) + botM[0] * v;
      const bvg = topM[1] * (1 - v) + botM[1] * v;
      const bvb = topM[2] * (1 - v) + botM[2] * v;
      for (let x = 0; x < w; x++) {
        const u = x / wDen;
        const br = 0.5 * (leftM[0] * (1 - u) + rightM[0] * u + bvr);
        const bg = 0.5 * (leftM[1] * (1 - u) + rightM[1] * u + bvg);
        const bb = 0.5 * (leftM[2] * (1 - u) + rightM[2] * u + bvb);
        const i = y * w + x;
        const d = Math.hypot(rgb[i * 3] - br, rgb[i * 3 + 1] - bg, rgb[i * 3 + 2] - bb);
        colorDiff[i] = d;
        if (x < pad || x >= w - pad || y < pad || y >= h - pad) {
          borderDiffs.push(d);
          borderGrads.push(grad[i]);
        }
      }
    }

    borderDiffs.sort((a, b) => a - b);
    borderGrads.sort((a, b) => a - b);
    const bgP85 = borderDiffs[Math.floor(borderDiffs.length * 0.85)] || 18;
    const edgeP85 = borderGrads[Math.floor(borderGrads.length * 0.85)] || 22;

    const thrCol = Math.max(18, Math.min(58, bgP85 * 1.45 + 11));
    const thrEdge = Math.max(36, Math.min(108, edgeP85 * 1.8 + 24));

    let fg = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      fg[i] = (colorDiff[i] > thrCol || grad[i] > thrEdge) ? 1 : 0;
    }

    // 4. Morphological Close (hàn liền nếp gấp giữa bằng đại học, vùng chữ, bóng nhẹ!) + Open (lọc hạt nhiễu nhỏ)
    const closeRadius = isCard ? 6 : 8;
    fg = morphClose(fg, w, h, closeRadius);
    fg = morphOpen(fg, w, h, 3);

    // 5. Flood-fill từ toàn bộ 4 viền ngoài để đánh dấu nền ngoài (2) -> lấp đầy mọi khoảng trắng bên trong tài liệu!
    const bgMark = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const pushIfBg = (x, y) => {
      const idx = y * w + x;
      if (fg[idx] === 0 && bgMark[idx] === 0) {
        bgMark[idx] = 1;
        q[qt++] = idx;
      }
    };
    for (let x = 0; x < w; x++) { pushIfBg(x, 0); pushIfBg(x, h - 1); }
    for (let y = 0; y < h; y++) { pushIfBg(0, y); pushIfBg(w - 1, y); }
    while (qh < qt) {
      const cur = q[qh++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx > 0) pushIfBg(cx - 1, cy);
      if (cx < w - 1) pushIfBg(cx + 1, cy);
      if (cy > 0) pushIfBg(cx, cy - 1);
      if (cy < h - 1) pushIfBg(cx, cy + 1);
    }

    // solidFg = 1 nếu không phải nền ngoài
    const solidFg = new Uint8Array(w * h);
    let solidCount = 0;
    for (let i = 0; i < w * h; i++) {
      if (bgMark[i] === 0) { solidFg[i] = 1; solidCount++; }
    }

    // Nếu gần như toàn bộ ảnh (>95%) là tài liệu đã cắt sẵn sạch -> lấy trọn toàn ảnh!
    if (solidCount / (w * h) > 0.955) {
      return [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
    }

    // 6. Gom các vùng tiền cảnh có ý nghĩa (không chỉ lấy 1 nửa nếu còn vùng lớn thứ 2 gần nhau!)
    const compId = new Int32Array(w * h);
    const compAreas = [0];
    let curComp = 0;
    const bfsQ = new Int32Array(w * h);

    for (let i = 0; i < w * h; i++) {
      if (!solidFg[i] || compId[i]) continue;
      curComp++;
      let cnt = 0, bh = 0, bt = 0;
      compId[i] = curComp;
      bfsQ[bt++] = i;
      while (bh < bt) {
        const p = bfsQ[bh++];
        cnt++;
        const px = p % w, py = (p - px) / w;
        if (px > 0 && solidFg[p - 1] && !compId[p - 1]) { compId[p - 1] = curComp; bfsQ[bt++] = p - 1; }
        if (px < w - 1 && solidFg[p + 1] && !compId[p + 1]) { compId[p + 1] = curComp; bfsQ[bt++] = p + 1; }
        if (py > 0 && solidFg[p - w] && !compId[p - w]) { compId[p - w] = curComp; bfsQ[bt++] = p - w; }
        if (py < h - 1 && solidFg[p + w] && !compId[p + w]) { compId[p + w] = curComp; bfsQ[bt++] = p + w; }
      }
      compAreas.push(cnt);
    }

    if (curComp > 0) {
      let maxArea = 0;
      let maxComp = 1;
      for (let k = 1; k <= curComp; k++) {
        if (compAreas[k] > maxArea) { maxArea = compAreas[k]; maxComp = k; }
      }
      // Gộp thêm mọi vùng lớn đáng kể (>= 22% vùng lớn nhất) để tránh cắt mất 1 trang của bằng đại học 2 trang!
      const keepSet = new Set([maxComp]);
      for (let k = 1; k <= curComp; k++) {
        if (k !== maxComp && compAreas[k] >= maxArea * 0.22 && compAreas[k] >= w * h * 0.05) {
          keepSet.add(k);
        }
      }

      const boundary = [];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (!keepSet.has(compId[i])) continue;
          const isEdge = x === 0 || y === 0 || x === w - 1 || y === h - 1
            || !keepSet.has(compId[i - 1]) || !keepSet.has(compId[i + 1])
            || !keepSet.has(compId[i - w]) || !keepSet.has(compId[i + w]);
          if (isEdge) boundary.push({ x, y });
        }
      }

      const hull = computeConvexHull(boundary);
      const quad = findBestQuadFromHull(hull);
      if (isQuadGeometryValid(quad, w, h)) {
        const cx = quad.reduce((s, p) => s + p.x, 0) / 4;
        const cy = quad.reduce((s, p) => s + p.y, 0) / 4;
        const inset = isCard ? 0.994 : 0.997;
        return quad.map((p) => ({
          x: Math.max(0, Math.min(1, (cx + (p.x - cx) * inset) / w)),
          y: Math.max(0, Math.min(1, (cy + (p.y - cy) * inset) / h))
        }));
      }
    }

    // 7. Fallback cho ảnh scan A4 nền trắng sạch: cắt bỏ viền trắng thừa 4 cạnh
    let minX = w, minY = h, maxX = 0, maxY = 0, found = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (raw[i] < 240 || raw[i + 1] < 240 || raw[i + 2] < 240) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }
    if (found && (maxX - minX) > w * 0.28 && (maxY - minY) > h * 0.28) {
      return [
        { x: Math.max(0, (minX - 1) / w), y: Math.max(0, (minY - 1) / h) },
        { x: Math.min(1, (maxX + 2) / w), y: Math.max(0, (minY - 1) / h) },
        { x: Math.min(1, (maxX + 2) / w), y: Math.min(1, (maxY + 2) / h) },
        { x: Math.max(0, (minX - 1) / w), y: Math.min(1, (maxY + 2) / h) }
      ];
    }

    return [{ x: 0.02, y: 0.02 }, { x: 0.98, y: 0.02 }, { x: 0.98, y: 0.98 }, { x: 0.02, y: 0.98 }];
  }

  // ==================== 3. TỰ NHẬN DIỆN CHIỀU ẢNH (0°, 90°, 180° NGƯỢC, 270°) ====================
  function detectUpsideDownOnDewarpedCanvas(canvas, kind = 'diploma') {
    const w = canvas.width, h = canvas.height;
    const d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const total = w * h;
    const red = new Uint8Array(total);
    const gold = new Uint8Array(total);
    const dark = new Uint8Array(total);

    for (let i = 0; i < total; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (r > 115 && (r - g) > 35 && (r - b) > 35) red[i] = 1;
      if (r > 135 && g > 105 && (r - b) > 42 && (g - b) > 26) gold[i] = 1;
      if (lum < 125) dark[i] = 1;
    }

    const regionMean = (mask, x0, y0, x1, y1) => {
      const sx0 = Math.max(0, Math.floor(x0 * w)), sx1 = Math.min(w, Math.ceil(x1 * w));
      const sy0 = Math.max(0, Math.floor(y0 * h)), sy1 = Math.min(h, Math.ceil(y1 * h));
      let sum = 0, cnt = 0;
      for (let y = sy0; y < sy1; y++) {
        const row = y * w;
        for (let x = sx0; x < sx1; x++) {
          sum += mask[row + x];
          cnt++;
        }
      }
      return cnt ? (sum / cnt) : 0;
    };

    if (kind === 'cccd_front') {
      const s0 = regionMean(red, 0.03, 0.04, 0.28, 0.38) * 3.0
        + regionMean(gold, 0.03, 0.04, 0.28, 0.38) * 2.0
        + regionMean(red, 0.28, 0.04, 0.95, 0.36) * 2.5;
      const s180 = regionMean(red, 0.72, 0.62, 0.97, 0.96) * 3.0
        + regionMean(gold, 0.72, 0.62, 0.97, 0.96) * 2.0
        + regionMean(red, 0.05, 0.64, 0.72, 0.96) * 2.5;
      return s180 > s0 * 1.25 && s180 > 0.008;
    }

    if (kind === 'cccd_back') {
      const botMrz = regionMean(dark, 0.06, 0.68, 0.94, 0.95);
      const topMrz = regionMean(dark, 0.06, 0.05, 0.94, 0.32);
      const leftChip = regionMean(gold, 0.06, 0.32, 0.30, 0.66);
      const rightChip = regionMean(gold, 0.70, 0.34, 0.94, 0.68);
      const s0 = botMrz * 2.2 + leftChip * 3.0;
      const s180 = topMrz * 2.2 + rightChip * 3.0;
      return s180 > s0 * 1.25 && s180 > 0.03;
    }

    // Văn bằng / Bằng đại học / Chứng chỉ: Con dấu đỏ nằm góc dưới-phải + tiêu đề đỏ/đậm ở nửa trên
    const stampBR = regionMean(red, 0.54, 0.58, 0.95, 0.94);
    const stampTL = regionMean(red, 0.05, 0.06, 0.46, 0.42);
    const titleTop = regionMean(red, 0.16, 0.08, 0.90, 0.42);
    const titleBot = regionMean(red, 0.10, 0.58, 0.84, 0.92);
    const darkTop = regionMean(dark, 0.10, 0.06, 0.90, 0.28);
    const darkBot = regionMean(dark, 0.10, 0.72, 0.90, 0.94);

    const s0 = stampBR * 4.0 + titleTop * 2.2 + darkTop * 0.5;
    const s180 = stampTL * 4.0 + titleBot * 2.2 + darkBot * 0.5;
    return s180 > s0 * 1.28 && s180 > 0.008;
  }

  async function autoOrientImageAndCorners(img, natW, natH, isCard, kind) {
    let curImg = img;
    let curW = natW;
    let curH = natH;
    let notes = [];

    // Bước 1: Kiểm tra phát hiện sơ bộ — nếu bản thân tờ giấy/thẻ đang nằm dọc thì xoay ngang 90°
    let corners = detectDocumentCorners(curImg, isCard);
    const est = estimateNaturalQuadSize(curW, curH, corners);
    if (est.avgH > est.avgW * 1.08) {
      const rot90 = await rotateImageDegrees(curImg, 90);
      curImg = rot90.img;
      curW = rot90.natW;
      curH = rot90.natH;
      corners = detectDocumentCorners(curImg, isCard);
      notes.push('Đã tự xoay ngang 90°');
    }

    // Bước 2: Chạy thử nắn phẳng nhỏ (320×208) kiểm tra ảnh có bị chụp ngược 180° không!
    const probeCanvas = dewarpPerspectiveToCanvas(curImg, corners, 320, 208, { sharpen: false, magicEnhance: false });
    if (detectUpsideDownOnDewarpedCanvas(probeCanvas, kind)) {
      const rot180 = await rotateImageDegrees(curImg, 180);
      curImg = rot180.img;
      curW = rot180.natW;
      curH = rot180.natH;
      // Lật đối xứng 4 góc (1 - x, 1 - y) và sắp lại đúng thứ tự TL, TR, BR, BL
      corners = orderQuadCorners(corners.map((p) => ({ x: 1 - p.x, y: 1 - p.y })));
      notes.push('Đã tự lật thẳng ảnh ngược 180°');
    }

    return { img: curImg, natW: curW, natH: curH, corners, autoOrientationNote: notes.join(' • ') };
  }

  // ==================== 4. HOMOGRAPHY DEWARP + CAMSCANNER MAGIC ENHANCE ====================
  function solveInverseHomography(dstW, dstH, srcPts) {
    const dstPts = [
      { x: 0, y: 0 },
      { x: dstW, y: 0 },
      { x: dstW, y: dstH },
      { x: 0, y: dstH }
    ];
    const A = [];
    const B = [];
    for (let i = 0; i < 4; i++) {
      const u = dstPts[i].x, v = dstPts[i].y;
      const x = srcPts[i].x, y = srcPts[i].y;
      A.push([u, v, 1, 0, 0, 0, -x * u, -x * v]);
      B.push(x);
      A.push([0, 0, 0, u, v, 1, -y * u, -y * v]);
      B.push(y);
    }
    const N = 8;
    for (let col = 0; col < N; col++) {
      let maxRow = col, maxVal = Math.abs(A[col][col]);
      for (let r = col + 1; r < N; r++) {
        if (Math.abs(A[r][col]) > maxVal) { maxVal = Math.abs(A[r][col]); maxRow = r; }
      }
      if (maxVal < 1e-12) return null;
      if (maxRow !== col) {
        [A[col], A[maxRow]] = [A[maxRow], A[col]];
        [B[col], B[maxRow]] = [B[maxRow], B[col]];
      }
      const pivot = A[col][col];
      for (let c = col; c < N; c++) A[col][c] /= pivot;
      B[col] /= pivot;
      for (let r = 0; r < N; r++) {
        if (r === col) continue;
        const factor = A[r][col];
        if (factor === 0) continue;
        for (let c = col; c < N; c++) A[r][c] -= factor * A[col][c];
        B[r] -= factor * B[col];
      }
    }
    return B;
  }

  function applyGentleUnsharpMask(imgData, strength = 0.22) {
    const w = imgData.width, h = imgData.height;
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;
    const rowBytes = w * 4;
    for (let y = 1; y < h - 1; y++) {
      const row = y * rowBytes;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x * 4;
        for (let c = 0; c < 3; c++) {
          const blur = (
            src[i - rowBytes - 4 + c] + 2 * src[i - rowBytes + c] + src[i - rowBytes + 4 + c] +
            2 * src[i - 4 + c] + 4 * src[i + c] + 2 * src[i + 4 + c] +
            src[i + rowBytes - 4 + c] + 2 * src[i + rowBytes + c] + src[i + rowBytes + 4 + c]
          ) * 0.0625;
          const val = src[i + c] + (src[i + c] - blur) * strength;
          dst[i + c] = val < 0 ? 0 : (val > 255 ? 255 : (val + 0.5) | 0);
        }
      }
    }
  }

  // CamScanner "Magic Color" — khử bóng đổ 1 bên / ánh đèn vàng, làm sạch nền giấy nhưng giữ nguyên độ tươi con dấu đỏ & chữ đen
  function applyCamScannerMagicEnhance(canvas) {
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // Ước lượng bản đồ ánh sáng cục bộ (low-res blur map 48x32 -> upsample mượt)
    const lw = 48, lh = Math.max(24, Math.round(48 * (h / Math.max(1, w))));
    const lowC = document.createElement('canvas');
    lowC.width = lw;
    lowC.height = lh;
    const lCtx = lowC.getContext('2d');
    lCtx.drawImage(canvas, 0, 0, lw, lh);
    const ld = lCtx.getImageData(0, 0, lw, lh).data;

    // Lọc cực đại 3x3 trên bản đồ nhỏ để ước lượng nền giấy trắng tại từng vùng (bỏ qua chữ đen/dấu đỏ)
    const bgLum = new Float32Array(lw * lh);
    for (let y = 0; y < lh; y++) {
      for (let x = 0; x < lw; x++) {
        let maxL = 160;
        const y0 = Math.max(0, y - 2), y1 = Math.min(lh - 1, y + 2);
        const x0 = Math.max(0, x - 2), x1 = Math.min(lw - 1, x + 2);
        for (let yy = y0; yy <= y1; yy++) {
          for (let xx = x0; xx <= x1; xx++) {
            const p = (yy * lw + xx) * 4;
            const lum = 0.299 * ld[p] + 0.587 * ld[p + 1] + 0.114 * ld[p + 2];
            if (lum > maxL) maxL = lum;
          }
        }
        bgLum[y * lw + x] = maxL;
      }
    }

    // Chuẩn hoá sáng dịu (trộn 65% bản khử bóng + 35% gốc để không mất hoa văn nền bằng đại học!)
    const sxRatio = (lw - 1) / Math.max(1, w - 1);
    const syRatio = (lh - 1) / Math.max(1, h - 1);
    for (let y = 0; y < h; y++) {
      const ly = y * syRatio;
      const ly0 = ly | 0, ly1 = ly0 < lh - 1 ? ly0 + 1 : lh - 1;
      const fy = ly - ly0;
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        const lx = x * sxRatio;
        const lx0 = lx | 0, lx1 = lx0 < lw - 1 ? lx0 + 1 : lw - 1;
        const fx = lx - lx0;
        const localWhite = (
          bgLum[ly0 * lw + lx0] * (1 - fx) * (1 - fy) +
          bgLum[ly0 * lw + lx1] * fx * (1 - fy) +
          bgLum[ly1 * lw + lx0] * (1 - fx) * fy +
          bgLum[ly1 * lw + lx1] * fx * fy
        );
        const gain = Math.min(1.38, 248 / Math.max(135, localWhite));
        const effGain = 1 + (gain - 1) * 0.65;
        const idx = (rowOff + x) * 4;
        for (let c = 0; c < 3; c++) {
          let v = d[idx + c] * effGain;
          // Tăng nhẹ tương phản chữ đậm
          v = (v - 128) * 1.07 + 128;
          d[idx + c] = v < 0 ? 0 : (v > 255 ? 255 : (v + 0.5) | 0);
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  function estimateNaturalQuadSize(natW, natH, normCorners) {
    const pts = normCorners.map((p) => ({ x: p.x * natW, y: p.y * natH }));
    const wTop = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const wBot = Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y);
    const hLeft = Math.hypot(pts[3].x - pts[0].x, pts[3].y - pts[0].y);
    const hRight = Math.hypot(pts[2].x - pts[1].x, pts[2].y - pts[1].y);
    return {
      width: Math.max(wTop, wBot, 100),
      height: Math.max(hLeft, hRight, 100),
      avgW: (wTop + wBot) * 0.5,
      avgH: (hLeft + hRight) * 0.5
    };
  }

  function drawRoundedPath(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function dewarpPerspectiveToCanvas(img, normCorners, targetW, targetH, options = {}) {
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    // Giảm ảnh nguồn trung gian khi dựng bản xem trước (nhanh gấp 6 lần mà vẫn nét căng!)
    const maxSrcDim = options.forPreview ? Math.max(targetW * 1.4, targetH * 1.4, 1200) : Math.max(natW, natH);
    const srcScale = Math.min(1, maxSrcDim / Math.max(natW, natH));
    const sw = Math.max(32, Math.round(natW * srcScale));
    const sh = Math.max(32, Math.round(natH * srcScale));

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = sw;
    srcCanvas.height = sh;
    const sCtx = srcCanvas.getContext('2d');
    sCtx.drawImage(img, 0, 0, sw, sh);
    const srcData = sCtx.getImageData(0, 0, sw, sh).data;

    const srcPts = normCorners.map((p) => ({ x: p.x * (sw - 1), y: p.y * (sh - 1) }));
    const H = solveInverseHomography(targetW - 1, targetH - 1, srcPts);
    const dstCanvas = document.createElement('canvas');
    dstCanvas.width = targetW;
    dstCanvas.height = targetH;
    const dCtx = dstCanvas.getContext('2d');

    if (!H) {
      dCtx.drawImage(img, 0, 0, targetW, targetH);
      return dstCanvas;
    }

    const outImgData = dCtx.createImageData(targetW, targetH);
    const dst = outImgData.data;
    const [h0, h1, h2, h3, h4, h5, h6, h7] = H;
    const maxX = sw - 1;
    const maxY = sh - 1;

    for (let v = 0; v < targetH; v++) {
      const rowOff = v * targetW;
      const h1v = h1 * v + h2;
      const h4v = h4 * v + h5;
      const h7v = h7 * v + 1;
      for (let u = 0; u < targetW; u++) {
        const denom = h6 * u + h7v;
        const sx = (h0 * u + h1v) / denom;
        const sy = (h3 * u + h4v) / denom;
        const outIdx = (rowOff + u) * 4;

        if (sx < 0 || sy < 0 || sx > maxX || sy > maxY) {
          dst[outIdx] = 255; dst[outIdx + 1] = 255; dst[outIdx + 2] = 255; dst[outIdx + 3] = 255;
          continue;
        }
        const x0 = sx | 0;
        const y0 = sy | 0;
        const x1 = x0 < maxX ? x0 + 1 : maxX;
        const y1 = y0 < maxY ? y0 + 1 : maxY;
        const fx = sx - x0;
        const fy = sy - y0;
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const i00 = (y0 * sw + x0) * 4;
        const i10 = (y0 * sw + x1) * 4;
        const i01 = (y1 * sw + x0) * 4;
        const i11 = (y1 * sw + x1) * 4;

        dst[outIdx] = (srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11 + 0.5) | 0;
        dst[outIdx + 1] = (srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11 + 0.5) | 0;
        dst[outIdx + 2] = (srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11 + 0.5) | 0;
        dst[outIdx + 3] = 255;
      }
    }

    if (options.sharpen) applyGentleUnsharpMask(outImgData, 0.20);
    dCtx.putImageData(outImgData, 0, 0);
    if (options.magicEnhance) applyCamScannerMagicEnhance(dstCanvas);

    if (options.cornerRadiusPx && options.cornerRadiusPx > 0) {
      const r = Math.min(options.cornerRadiusPx, Math.min(targetW, targetH) * 0.22);
      const rounded = document.createElement('canvas');
      rounded.width = targetW;
      rounded.height = targetH;
      const rCtx = rounded.getContext('2d');
      rCtx.fillStyle = '#ffffff';
      rCtx.fillRect(0, 0, targetW, targetH);
      rCtx.save();
      drawRoundedPath(rCtx, 0, 0, targetW, targetH, r);
      rCtx.clip();
      rCtx.drawImage(dstCanvas, 0, 0);
      rCtx.restore();
      return rounded;
    }

    return dstCanvas;
  }

  // ==================== 5. PURE-JS ISO/IEC 18004 QR CODE ENGINE ====================
  const QR_ECC_PER_BLOCK = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];
  const QR_NUM_BLOCKS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];
  const QR_FORMAT_ECL_BITS = [1, 0, 3, 2];

  function qrNumRawDataModules(ver) {
    let res = (16 * ver + 128) * ver + 64;
    if (ver >= 2) {
      const na = Math.floor(ver / 7) + 2;
      res -= (25 * na - 10) * na - 55;
      if (ver >= 7) res -= 36;
    }
    return res;
  }
  function qrNumDataCodewords(ver, ecl) {
    return Math.floor(qrNumRawDataModules(ver) / 8) - QR_ECC_PER_BLOCK[ecl][ver] * QR_NUM_BLOCKS[ecl][ver];
  }
  function qrAlignmentPositions(ver) {
    if (ver === 1) return [];
    const na = Math.floor(ver / 7) + 2;
    const step = ver === 32 ? 26 : Math.floor((ver * 4 + na * 2 + 1) / (na * 2 - 2)) * 2;
    const res = [6];
    let pos = ver * 4 + 10;
    while (res.length < na) { res.splice(1, 0, pos); pos -= step; }
    return res;
  }
  function qrRsMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >> 7) * 0x11D); z ^= ((y >> i) & 1) * x; }
    return z;
  }
  function qrRsDivisor(deg) {
    const res = new Array(deg).fill(0);
    res[deg - 1] = 1;
    let root = 1;
    for (let i = 0; i < deg; i++) {
      for (let j = 0; j < deg; j++) {
        res[j] = qrRsMul(res[j], root);
        if (j + 1 < deg) res[j] ^= res[j + 1];
      }
      root = qrRsMul(root, 0x02);
    }
    return res;
  }
  function qrRsRemainder(data, div) {
    const res = new Array(div.length).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res.shift();
      res.push(0);
      for (let j = 0; j < div.length; j++) res[j] ^= qrRsMul(div[j], factor);
    }
    return res;
  }

  function generateQrMatrix(text, eclCode = 'H') {
    const eclMap = { L: 0, M: 1, Q: 2, H: 3 };
    let ecl = eclMap[String(eclCode || 'H').toUpperCase()];
    if (ecl === undefined) ecl = 3;
    const bytes = new TextEncoder().encode(String(text || ''));
    if (bytes.length === 0) throw new Error('Nội dung tạo mã QR đang trống.');

    let version = 0;
    for (let tryEcl = ecl; tryEcl >= 0; tryEcl--) {
      for (let v = 1; v <= 40; v++) {
        const ccBits = v <= 9 ? 8 : 16;
        if (4 + ccBits + bytes.length * 8 <= qrNumDataCodewords(v, tryEcl) * 8) {
          version = v; ecl = tryEcl; break;
        }
      }
      if (version) break;
    }
    if (!version) throw new Error('Nội dung quá dài để mã hoá vào mã QR (tối đa ~2.900 ký tự).');

    const capCw = qrNumDataCodewords(version, ecl);
    const ccBits = version <= 9 ? 8 : 16;
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(bytes.length, ccBits);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    pushBits(0, Math.min(4, capCw * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xEC, 0x11];
    let pIdx = 0;
    while (bits.length < capCw * 8) { pushBits(padBytes[pIdx % 2], 8); pIdx++; }

    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCw.push(b);
    }

    const numBlocks = QR_NUM_BLOCKS[ecl][version];
    const eccLen = QR_ECC_PER_BLOCK[ecl][version];
    const rawCw = Math.floor(qrNumRawDataModules(version) / 8);
    const numShort = numBlocks - (rawCw % numBlocks);
    const shortLen = Math.floor(rawCw / numBlocks);
    const rsDiv = qrRsDivisor(eccLen);

    const blocks = [];
    let offset = 0;
    for (let i = 0; i < numBlocks; i++) {
      const datLen = shortLen - eccLen + (i < numShort ? 0 : 1);
      const dat = dataCw.slice(offset, offset + datLen);
      offset += datLen;
      const ecc = qrRsRemainder(dat, rsDiv);
      if (i < numShort) dat.push(0);
      blocks.push({ dat, ecc });
    }

    const finalCw = [];
    const maxDatLen = blocks[0].dat.length;
    for (let i = 0; i < maxDatLen; i++) {
      for (let j = 0; j < numBlocks; j++) {
        if (i !== shortLen - eccLen || j >= numShort) finalCw.push(blocks[j].dat[i]);
      }
    }
    for (let i = 0; i < eccLen; i++) {
      for (let j = 0; j < numBlocks; j++) finalCw.push(blocks[j].ecc[i]);
    }

    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setFunc = (x, y, dark) => { modules[y][x] = dark ? 1 : 0; isFunc[y][x] = 1; };

    for (let i = 0; i < size; i++) { setFunc(6, i, i % 2 === 0); setFunc(i, 6, i % 2 === 0); }
    const drawFinder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const xx = cx + dx, yy = cy + dy;
          if (xx >= 0 && xx < size && yy >= 0 && yy < size) {
            const d = Math.max(Math.abs(dx), Math.abs(dy));
            setFunc(xx, yy, d !== 2 && d !== 4);
          }
        }
      }
    };
    drawFinder(3, 3); drawFinder(size - 4, 3); drawFinder(3, size - 4);

    const alignPos = qrAlignmentPositions(version);
    for (let i = 0; i < alignPos.length; i++) {
      for (let j = 0; j < alignPos.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === alignPos.length - 1) || (i === alignPos.length - 1 && j === 0)) continue;
        const cx = alignPos[i], cy = alignPos[j];
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) setFunc(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }

    const drawFormat = (mask) => {
      const data = (QR_FORMAT_ECL_BITS[ecl] << 3) | mask;
      let rem = data;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
      const b15 = ((data << 10) | rem) ^ 0x5412;
      for (let i = 0; i <= 5; i++) setFunc(8, i, (b15 >> i) & 1);
      setFunc(8, 7, (b15 >> 6) & 1);
      setFunc(8, 8, (b15 >> 7) & 1);
      setFunc(7, 8, (b15 >> 8) & 1);
      for (let i = 9; i < 15; i++) setFunc(14 - i, 8, (b15 >> i) & 1);
      for (let i = 0; i < 8; i++) setFunc(size - 1 - i, 8, (b15 >> i) & 1);
      for (let i = 8; i < 15; i++) setFunc(8, size - 15 + i, (b15 >> i) & 1);
      setFunc(8, size - 8, 1);
    };
    drawFormat(0);

    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1F25);
      const b18 = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = (b18 >> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(a, b, bit); setFunc(b, a, bit);
      }
    }

    let bitIdx = 0;
    const totalBits = finalCw.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? (size - 1 - vert) : vert;
          if (!isFunc[y][x] && bitIdx < totalBits) {
            modules[y][x] = (finalCw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
        }
      }
    }

    const toggleMask = (mask) => {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (isFunc[y][x]) continue;
          let inv = false;
          if (mask === 0) inv = (x + y) % 2 === 0;
          else if (mask === 1) inv = y % 2 === 0;
          else if (mask === 2) inv = x % 3 === 0;
          else if (mask === 3) inv = (x + y) % 3 === 0;
          else if (mask === 4) inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
          else if (mask === 5) inv = ((x * y) % 2) + ((x * y) % 3) === 0;
          else if (mask === 6) inv = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
          else if (mask === 7) inv = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
          if (inv) modules[y][x] ^= 1;
        }
      }
    };

    const penalty = () => {
      let pen = 0;
      for (let y = 0; y < size; y++) {
        let rc = modules[y][0], rl = 1;
        for (let x = 1; x < size; x++) {
          if (modules[y][x] === rc) { rl++; if (rl === 5) pen += 3; else if (rl > 5) pen += 1; }
          else { rc = modules[y][x]; rl = 1; }
        }
      }
      for (let x = 0; x < size; x++) {
        let rc = modules[0][x], rl = 1;
        for (let y = 1; y < size; y++) {
          if (modules[y][x] === rc) { rl++; if (rl === 5) pen += 3; else if (rl > 5) pen += 1; }
          else { rc = modules[y][x]; rl = 1; }
        }
      }
      let dark = 0;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (modules[y][x]) dark++;
          if (y < size - 1 && x < size - 1) {
            const c = modules[y][x];
            if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) pen += 3;
          }
        }
      }
      pen += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return pen;
    };

    let bestMask = 0, bestPen = Infinity;
    for (let m = 0; m < 8; m++) {
      toggleMask(m); drawFormat(m);
      const p = penalty();
      if (p < bestPen) { bestPen = p; bestMask = m; }
      toggleMask(m);
    }
    toggleMask(bestMask);
    drawFormat(bestMask);
    return { modules, size, version, ecl };
  }

  // ==================== 6. DỰNG ẢNH XEM TRƯỚC NHANH (~20ms) & XUẤT FULL CHẤT LƯỢNG GỐC ====================
  function buildCccdCanvas(slot, highRes = false) {
    if (!slot || !slot.img) return null;
    const natEst = estimateNaturalQuadSize(slot.natW, slot.natH, slot.corners);
    const targetW = highRes
      ? Math.max(1350, Math.min(2100, Math.round(natEst.width)))
      : Math.max(680, Math.min(920, Math.round(natEst.width)));
    const targetH = Math.round(targetW * (CCCD_TPL.boxH / CCCD_TPL.boxW));
    const rPx = (extState.cccd.cornerRadiusMm / CCCD_TPL.boxW) * targetW;

    return dewarpPerspectiveToCanvas(slot.img, slot.corners, targetW, targetH, {
      sharpen: extState.cccd.sharpen,
      magicEnhance: extState.cccd.magicEnhance,
      cornerRadiusPx: rPx,
      forPreview: !highRes
    });
  }

  function rebuildCccdPreview(side) {
    const slot = extState.cccd[side];
    if (!slot || !slot.img) return;
    const cvs = buildCccdCanvas(slot, false);
    if (cvs) slot.previewUrl = cvs.toDataURL('image/png');
  }

  async function ingestCccdFile(side, file) {
    const loaded = await loadFileAsOriginalImage(file);
    let res;
    if (extState.cccd.autoOrient) {
      res = await autoOrientImageAndCorners(loaded.img, loaded.natW, loaded.natH, true, side === 'front' ? 'cccd_front' : 'cccd_back');
    } else {
      res = { img: loaded.img, natW: loaded.natW, natH: loaded.natH, corners: detectDocumentCorners(loaded.img, true), autoOrientationNote: '' };
    }
    extState.cccd[side] = {
      name: file.name,
      img: res.img,
      natW: res.natW,
      natH: res.natH,
      corners: res.corners,
      autoOrientationNote: res.autoOrientationNote,
      previewUrl: ''
    };
    rebuildCccdPreview(side);
  }

  function buildDiplomaCanvas(item, highRes = false) {
    if (!item || !item.img) return null;
    const natEst = estimateNaturalQuadSize(item.natW, item.natH, item.corners);
    const tplRatio = DIPLOMA_TPL.boxW / DIPLOMA_TPL.boxH;
    const naturalRatio = natEst.avgW / Math.max(1, natEst.avgH);

    let outW, outH;
    if (extState.diploma.fitMode === 'fill') {
      outW = highRes ? Math.max(1900, Math.min(2850, Math.round(natEst.width))) : 960;
      outH = Math.round(outW / tplRatio);
    } else {
      const ratioDiff = Math.abs(naturalRatio - tplRatio) / tplRatio;
      const finalRatio = ratioDiff <= 0.06 ? tplRatio : naturalRatio;
      outW = highRes ? Math.max(1750, Math.min(2850, Math.round(natEst.width))) : 960;
      outH = Math.round(outW / finalRatio);
      const maxH = highRes ? 2100 : 720;
      if (outH > maxH) {
        outH = maxH;
        outW = Math.round(outH * finalRatio);
      }
    }

    return dewarpPerspectiveToCanvas(item.img, item.corners, outW, outH, {
      sharpen: extState.diploma.sharpen,
      magicEnhance: extState.diploma.magicEnhance,
      forPreview: !highRes
    });
  }

  function rebuildDiplomaPreview() {
    const item = extState.diploma.item;
    if (!item || !item.img) return;
    const cvs = buildDiplomaCanvas(item, false);
    if (cvs) {
      item.previewUrl = cvs.toDataURL('image/png');
      item.previewW = cvs.width;
      item.previewH = cvs.height;
    }
  }

  async function ingestDiplomaFile(file) {
    const loaded = await loadFileAsOriginalImage(file);
    let res;
    if (extState.diploma.autoOrient) {
      res = await autoOrientImageAndCorners(loaded.img, loaded.natW, loaded.natH, false, 'diploma');
    } else {
      res = { img: loaded.img, natW: loaded.natW, natH: loaded.natH, corners: detectDocumentCorners(loaded.img, false), autoOrientationNote: '' };
    }
    extState.diploma.item = {
      name: file.name,
      img: res.img,
      natW: res.natW,
      natH: res.natH,
      corners: res.corners,
      autoOrientationNote: res.autoOrientationNote,
      previewUrl: '',
      previewW: 0,
      previewH: 0
    };
    rebuildDiplomaPreview();
  }

  function computeDiplomaPlacementMm(wPx, hPx) {
    if (!wPx || !hPx || extState.diploma.fitMode === 'fill') {
      return { x: DIPLOMA_TPL.boxX, y: DIPLOMA_TPL.boxY, w: DIPLOMA_TPL.boxW, h: DIPLOMA_TPL.boxH };
    }
    const imgRatio = wPx / hPx;
    const boxRatio = DIPLOMA_TPL.boxW / DIPLOMA_TPL.boxH;
    let drawW, drawH;
    if (imgRatio >= boxRatio) {
      drawW = DIPLOMA_TPL.boxW;
      drawH = drawW / imgRatio;
    } else {
      drawH = DIPLOMA_TPL.boxH;
      drawW = drawH * imgRatio;
    }
    return {
      x: DIPLOMA_TPL.boxX + (DIPLOMA_TPL.boxW - drawW) / 2,
      y: DIPLOMA_TPL.boxY + (DIPLOMA_TPL.boxH - drawH) / 2,
      w: drawW,
      h: drawH
    };
  }

  // ==================== 7. XUẤT PDF / PNG CHẤT LƯỢNG GỐC (KHÔNG NÉN) ====================
  function showProcessingOverlay(text) {
    const ov = document.createElement('div');
    ov.className = 'pdf-progress-overlay';
    ov.innerHTML = `<div class="pdf-progress-card"><div class="pdf-spinner"></div><div>${U().escapeHtml(text)}</div></div>`;
    document.body.appendChild(ov);
    return ov;
  }

  async function exportCccdPdf() {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFCtor) throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    if (!extState.cccd.front && !extState.cccd.back) {
      throw new Error('Vui lòng tải lên ít nhất 1 ảnh mặt trước hoặc mặt sau CCCD.');
    }

    const ov = showProcessingOverlay('Đang xuất file PDF CCCD chất lượng gốc (300+ DPI)...');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const pdf = new jsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const r = extState.cccd.cornerRadiusMm;

      const drawSlot = (slot, yPos) => {
        if (slot && slot.img) {
          const hiCvs = buildCccdCanvas(slot, true);
          if (hiCvs) {
            pdf.addImage(hiCvs.toDataURL('image/png'), 'PNG', CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, undefined, 'NONE');
          }
        }
        if (extState.cccd.showBorder) {
          pdf.setDrawColor(CCCD_TPL.borderRgb[0], CCCD_TPL.borderRgb[1], CCCD_TPL.borderRgb[2]);
          pdf.setLineWidth(CCCD_TPL.borderWidthMm);
          if (r > 0.2) pdf.roundedRect(CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, r, r, 'S');
          else pdf.rect(CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, 'S');
        }
      };

      drawSlot(extState.cccd.front, CCCD_TPL.boxTopY);
      drawSlot(extState.cccd.back, CCCD_TPL.boxBotY);

      const fname = safeDownloadFilename(`CCCD ${buildTodayFileSuffix()}`, 'pdf');
      pdf.save(fname);
      return fname;
    } finally {
      ov.remove();
    }
  }

  async function exportCccdA4Png() {
    if (!extState.cccd.front && !extState.cccd.back) {
      throw new Error('Vui lòng tải lên ít nhất 1 ảnh CCCD.');
    }
    const ov = showProcessingOverlay('Đang kết xuất ảnh A4 CCCD (300 DPI)...');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const DPI = 300;
      const mmToPx = (mm) => Math.round((mm / 25.4) * DPI);
      const c = document.createElement('canvas');
      c.width = mmToPx(CCCD_TPL.pageW);
      c.height = mmToPx(CCCD_TPL.pageH);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);

      const x = mmToPx(CCCD_TPL.boxX);
      const w = mmToPx(CCCD_TPL.boxW);
      const h = mmToPx(CCCD_TPL.boxH);
      const r = mmToPx(extState.cccd.cornerRadiusMm);

      const drawSlot = (slot, yMm) => {
        const y = mmToPx(yMm);
        if (slot && slot.img) {
          const hi = buildCccdCanvas(slot, true);
          if (hi) ctx.drawImage(hi, x, y, w, h);
        }
        if (extState.cccd.showBorder) {
          ctx.strokeStyle = 'rgb(165,165,165)';
          ctx.lineWidth = Math.max(2, Math.round(DPI * 0.014));
          drawRoundedPath(ctx, x, y, w, h, r);
          ctx.stroke();
        }
      };
      drawSlot(extState.cccd.front, CCCD_TPL.boxTopY);
      drawSlot(extState.cccd.back, CCCD_TPL.boxBotY);

      const fname = safeDownloadFilename(`CCCD ${buildTodayFileSuffix()}`, 'png');
      triggerDataUrlDownload(c.toDataURL('image/png'), fname);
      return fname;
    } finally {
      ov.remove();
    }
  }

  async function exportDiplomaPdf() {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFCtor) throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    const item = extState.diploma.item;
    if (!item || !item.img) throw new Error('Vui lòng tải lên ảnh văn bằng / chứng chỉ trước khi xuất.');

    const ov = showProcessingOverlay('Đang xuất file PDF Bằng cấp chất lượng gốc (không nén)...');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const hiCvs = buildDiplomaCanvas(item, true);
      const pdf = new jsPDFCtor({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pos = computeDiplomaPlacementMm(hiCvs.width, hiCvs.height);

      pdf.addImage(hiCvs.toDataURL('image/png'), 'PNG', pos.x, pos.y, pos.w, pos.h, undefined, 'NONE');
      if (extState.diploma.showBorder) {
        pdf.setDrawColor(DIPLOMA_TPL.borderRgb[0], DIPLOMA_TPL.borderRgb[1], DIPLOMA_TPL.borderRgb[2]);
        pdf.setLineWidth(DIPLOMA_TPL.borderWidthMm);
        pdf.rect(DIPLOMA_TPL.boxX, DIPLOMA_TPL.boxY, DIPLOMA_TPL.boxW, DIPLOMA_TPL.boxH, 'S');
      }

      const fname = safeDownloadFilename(`Bằng cấp ${buildTodayFileSuffix()}`, 'pdf');
      pdf.save(fname);
      return fname;
    } finally {
      ov.remove();
    }
  }

  async function exportDiplomaPng() {
    const item = extState.diploma.item;
    if (!item || !item.img) throw new Error('Chưa có ảnh bằng cấp để tải.');
    const ov = showProcessingOverlay('Đang xuất ảnh Bằng cấp nắn phẳng (PNG chất lượng gốc)...');
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const hiCvs = buildDiplomaCanvas(item, true);
      const fname = safeDownloadFilename(`Bằng cấp ${buildTodayFileSuffix()}`, 'png');
      triggerDataUrlDownload(hiCvs.toDataURL('image/png'), fname);
      return fname;
    } finally {
      ov.remove();
    }
  }

  // ==================== 8. MỞ POPUP ZOOM PHÓNG TO BIỂU MẪU (GIỐNG TAB 1 CHI PHÍ ĐI LỚP) ====================
  function openZoomedA4Preview(mode) {
    if (typeof hostCallbacks.openScaledA4Modal !== 'function') return;

    if (mode === 'cccd') {
      const c = extState.cccd;
      const bdr = c.showBorder ? '1px solid rgb(165, 165, 165)' : '1px dashed rgba(148,163,184,0.4)';
      const rCss = `${c.cornerRadiusMm.toFixed(2)}mm`;
      const html = `
        <div class="a4-page" style="padding:0;position:relative;overflow:hidden;">
          <div style="position:absolute;left:${CCCD_TPL.boxX}mm;top:${CCCD_TPL.boxTopY}mm;width:${CCCD_TPL.boxW}mm;height:${CCCD_TPL.boxH}mm;border:${bdr};border-radius:${rCss};overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fff;">
            ${c.front && c.front.previewUrl ? `<img src="${c.front.previewUrl}" style="width:100%;height:100%;object-fit:fill;display:block;" />` : `<span style="font-family:sans-serif;color:#94a3b8;font-size:13px;">Mặt trước CCCD (103,3 × 66,5 mm)</span>`}
          </div>
          <div style="position:absolute;left:${CCCD_TPL.boxX}mm;top:${CCCD_TPL.boxBotY}mm;width:${CCCD_TPL.boxW}mm;height:${CCCD_TPL.boxH}mm;border:${bdr};border-radius:${rCss};overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fff;">
            ${c.back && c.back.previewUrl ? `<img src="${c.back.previewUrl}" style="width:100%;height:100%;object-fit:fill;display:block;" />` : `<span style="font-family:sans-serif;color:#94a3b8;font-size:13px;">Mặt sau CCCD (103,3 × 66,5 mm)</span>`}
          </div>
        </div>
      `;
      hostCallbacks.openScaledA4Modal({
        title: '🔍 Xem phóng to Biểu mẫu A4 xuất CCCD (Chạm +/- hoặc 2 ngón để zoom)',
        htmlPages: html,
        tabId: null,
        interactive: false
      });
    } else if (mode === 'diploma') {
      const d = extState.diploma;
      const item = d.item;
      const pos = item ? computeDiplomaPlacementMm(item.previewW, item.previewH) : null;
      const bdr = d.showBorder ? '1px solid rgb(165, 165, 165)' : '1px dashed rgba(148,163,184,0.4)';
      const html = `
        <div class="a4-page a4-landscape" style="padding:0;position:relative;overflow:hidden;">
          <div style="position:absolute;left:${DIPLOMA_TPL.boxX}mm;top:${DIPLOMA_TPL.boxY}mm;width:${DIPLOMA_TPL.boxW}mm;height:${DIPLOMA_TPL.boxH}mm;border:${bdr};z-index:2;pointer-events:none;display:flex;align-items:center;justify-content:center;">
            ${!item ? `<span style="font-family:sans-serif;color:#94a3b8;font-size:15px;">Khung Văn bằng / Chứng chỉ (260,9 × 170,4 mm)</span>` : ''}
          </div>
          ${item && item.previewUrl && pos ? `<img src="${item.previewUrl}" style="position:absolute;left:${pos.x}mm;top:${pos.y}mm;width:${pos.w}mm;height:${pos.h}mm;object-fit:fill;display:block;z-index:1;" />` : ''}
        </div>
      `;
      hostCallbacks.openScaledA4Modal({
        title: '🔍 Xem phóng to Biểu mẫu Văn bằng / Chứng chỉ A4 ngang',
        htmlPages: html,
        tabId: null,
        interactive: false
      });
    } else if (mode === 'qr' && extState.qr.cardPngUrl) {
      hostCallbacks.openModal({
        title: '🔍 Xem phóng to Mã QR (1600px sắc nét)',
        size: 'modal-md',
        bodyHtml: `<div style="text-align:center;"><img src="${extState.qr.cardPngUrl}" style="max-width:100%;max-height:74vh;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,0.2);" /></div>`,
        footerHtml: `<button type="button" class="btn btn-sm btn-glass" data-close-modal>Đóng</button>`
      });
    }
  }

  // ==================== 9. VẼ MÃ QR PNG CHẤT LƯỢNG GỐC ====================
  function getActiveQrPayload() {
    const q = extState.qr;
    if (q.mode === 'link') return (q.linkValue || '').trim();
    if (q.mode === 'text') return (q.textValue || '').trim();
    if (q.mode === 'image') {
      if (q.imageFile && q.imageFile.r2Url) {
        return q.imageUseViewerPage && q.imageFile.viewUrl ? q.imageFile.viewUrl : q.imageFile.r2Url;
      }
      return (q.imageDirectUrl || '').trim();
    }
    return '';
  }

  function wrapCanvasTextLines(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split(/\r?\n/);
    const lines = [];
    paragraphs.forEach((para) => {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (words.length === 0) return;
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = `${cur} ${words[i]}`;
        if (ctx.measureText(test).width <= maxWidth) cur = test;
        else { lines.push(cur); cur = words[i]; }
      }
      lines.push(cur);
    });
    return lines;
  }

  async function renderQrCardPng() {
    const q = extState.qr;
    const payload = getActiveQrPayload();
    if (!payload) {
      q.cardPngUrl = '';
      q.encodedPayload = '';
      q.qrVersion = 0;
      return '';
    }

    const effectiveEcl = q.useLogo ? 'H' : (q.ecl || 'H');
    const qrObj = generateQrMatrix(payload, effectiveEcl);
    q.encodedPayload = payload;
    q.qrVersion = qrObj.version;

    const cardW = 1600;
    const padX = 110;
    const padTop = 95;
    const padBot = 95;
    const maxTextW = cardW - padX * 2;
    const fontFamily = '"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');
    const titleText = (q.title || '').trim();
    const subText = (q.subtitle || '').trim();

    mCtx.font = `700 60px ${fontFamily}`;
    const titleLines = titleText ? wrapCanvasTextLines(mCtx, titleText, maxTextW) : [];
    const titleLineH = 76;
    const titleBlockH = titleLines.length > 0 ? (titleLines.length * titleLineH + 40) : 0;

    mCtx.font = `600 36px ${fontFamily}`;
    const subLines = subText ? wrapCanvasTextLines(mCtx, subText, maxTextW) : [];
    const subLineH = 50;
    const subBlockH = subLines.length > 0 ? (subLines.length * subLineH + 42) : 0;

    const quietZone = 4;
    const totalMods = qrObj.size + quietZone * 2;
    const modPx = Math.max(8, Math.floor(1160 / totalMods));
    const qrDrawSize = modPx * totalMods;
    const qrX = Math.round((cardW - qrDrawSize) / 2);
    const qrY = padTop + titleBlockH;
    const cardH = qrY + qrDrawSize + subBlockH + padBot;

    const canvas = document.createElement('canvas');
    canvas.width = cardW;
    canvas.height = cardH;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cardW, cardH);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 6;
    drawRoundedPath(ctx, 24, 24, cardW - 48, cardH - 48, 44);
    ctx.stroke();

    if (titleLines.length > 0) {
      ctx.fillStyle = q.fgColor || '#0f172a';
      ctx.font = `700 60px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      titleLines.forEach((line, idx) => ctx.fillText(line, cardW / 2, padTop + idx * titleLineH));
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX, qrY, qrDrawSize, qrDrawSize);

    ctx.fillStyle = q.fgColor || '#0f172a';
    for (let r = 0; r < qrObj.size; r++) {
      for (let c = 0; c < qrObj.size; c++) {
        if (qrObj.modules[r][c]) {
          ctx.fillRect(qrX + (c + quietZone) * modPx, qrY + (r + quietZone) * modPx, modPx, modPx);
        }
      }
    }

    if (q.useLogo) {
      const logoSrc = q.customLogoUrl || hostCallbacks.getAdminLogo() || './assets/icon.svg';
      const logoImg = await new Promise((res) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = logoSrc;
      });
      if (logoImg) {
        const logoBox = Math.round(qrDrawSize * 0.19);
        const lx = Math.round(qrX + (qrDrawSize - logoBox) / 2);
        const ly = Math.round(qrY + (qrDrawSize - logoBox) / 2);
        const pad = 16;
        ctx.save();
        ctx.fillStyle = '#ffffff';
        drawRoundedPath(ctx, lx - pad, ly - pad, logoBox + pad * 2, logoBox + pad * 2, 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.1)';
        ctx.lineWidth = 4;
        ctx.stroke();
        drawRoundedPath(ctx, lx, ly, logoBox, logoBox, 20);
        ctx.clip();
        ctx.drawImage(logoImg, lx, ly, logoBox, logoBox);
        ctx.restore();
      }
    }

    if (subLines.length > 0) {
      ctx.fillStyle = '#475569';
      ctx.font = `600 36px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const subStartY = qrY + qrDrawSize + 36;
      subLines.forEach((line, idx) => ctx.fillText(line, cardW / 2, subStartY + idx * subLineH));
    }

    q.cardPngUrl = canvas.toDataURL('image/png');
    return q.cardPngUrl;
  }

  // ==================== 10. BỘ KÉO CHỈNH 4 GÓC SIÊU MƯỢT 60FPS (PRE-CACHED BITMAP + rAF) ====================
  function mountSmoothCornerEditor(canvasEl, itemObj, onCornersCommitted) {
    if (!canvasEl || !itemObj || !itemObj.img) return null;
    const ctx = canvasEl.getContext('2d');
    const img = itemObj.img;
    const natW = itemObj.natW;
    const natH = itemObj.natH;
    const DPR = Math.min(2, window.devicePixelRatio || 1.5);

    const wrapW = Math.max(260, canvasEl.parentElement ? canvasEl.parentElement.clientWidth - 16 : 480);
    const maxH = 340;
    const fitScale = Math.min(wrapW / natW, maxH / natH, 1);
    const cssW = Math.max(220, Math.round(natW * fitScale));
    const cssH = Math.max(150, Math.round(natH * fitScale));

    canvasEl.style.width = `${cssW}px`;
    canvasEl.style.height = `${cssH}px`;
    canvasEl.width = Math.round(cssW * DPR);
    canvasEl.height = Math.round(cssH * DPR);

    // PRE-CACHE ảnh hiển thị đúng kích thước canvas 1 LẦN DUY NHẤT -> kéo góc 60fps KHÔNG BAO GIỜ LAG!
    const displayBuf = document.createElement('canvas');
    displayBuf.width = canvasEl.width;
    displayBuf.height = canvasEl.height;
    displayBuf.getContext('2d').drawImage(img, 0, 0, displayBuf.width, displayBuf.height);

    // PRE-CACHE bản ảnh kính lúp trung gian (~1400px) để lấy vùng zoom nhanh <0.3ms!
    const loupeScale = Math.min(1, 1400 / Math.max(natW, natH));
    const loupeBuf = document.createElement('canvas');
    loupeBuf.width = Math.max(64, Math.round(natW * loupeScale));
    loupeBuf.height = Math.max(64, Math.round(natH * loupeScale));
    loupeBuf.getContext('2d').drawImage(img, 0, 0, loupeBuf.width, loupeBuf.height);

    let dragIdx = -1;
    let rafId = 0;

    function paintNow() {
      rafId = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      ctx.drawImage(displayBuf, 0, 0);

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const pts = itemObj.corners.map((p) => ({ x: p.x * cssW, y: p.y * cssH }));

      // Phủ tối nhẹ vùng nền bị cắt bỏ bên ngoài
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
      ctx.beginPath();
      ctx.rect(0, 0, cssW, cssH);
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.closePath();
      ctx.fill('evenodd');
      ctx.restore();

      // Khung viền xanh CamScanner
      ctx.save();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.closePath();
      ctx.stroke();

      // 4 điểm trung điểm cạnh phụ trợ để dễ căn thẳng
      ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
      for (let i = 0; i < 4; i++) {
        const a = pts[i], b = pts[(i + 1) % 4];
        ctx.beginPath();
        ctx.arc((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4 nút kéo góc (1, 2, 3, 4)
      const labels = ['1', '2', '3', '4'];
      pts.forEach((p, idx) => {
        const active = idx === dragIdx;
        ctx.beginPath();
        ctx.arc(p.x, p.y, active ? 13 : 10, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#10b981' : 'rgba(255, 255, 255, 0.96)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = active ? '#ffffff' : '#059669';
        ctx.stroke();

        ctx.fillStyle = active ? '#ffffff' : '#047857';
        ctx.font = '800 10px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labels[idx], p.x, p.y + 0.5);
      });
      ctx.restore();

      // Kính lúp phóng đại mượt tức thì từ loupeBuf
      if (dragIdx >= 0) {
        const pNorm = itemObj.corners[dragIdx];
        const loupeR = 44;
        const margin = 10;
        const lx = pNorm.x > 0.5 ? (margin + loupeR) : (cssW - margin - loupeR);
        const ly = margin + loupeR;
        const srcCx = pNorm.x * loupeBuf.width;
        const srcCy = pNorm.y * loupeBuf.height;
        const srcSpan = Math.max(42, Math.min(loupeBuf.width, loupeBuf.height) * 0.14);

        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2);
        ctx.drawImage(
          loupeBuf,
          srcCx - srcSpan / 2, srcCy - srcSpan / 2, srcSpan, srcSpan,
          lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2
        );
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(lx - 13, ly); ctx.lineTo(lx + 13, ly);
        ctx.moveTo(lx, ly - 13); ctx.lineTo(lx, ly + 13);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    function schedulePaint() {
      if (!rafId) rafId = requestAnimationFrame(paintNow);
    }

    function getLocalNorm(e) {
      const rect = canvasEl.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1))),
        y: Math.max(0, Math.min(1, (e.clientY - rect.top) / (rect.height || 1)))
      };
    }

    canvasEl.onpointerdown = (e) => {
      e.preventDefault();
      const p = getLocalNorm(e);
      let best = -1, bestD = 0.11;
      itemObj.corners.forEach((c, idx) => {
        const dx = (c.x - p.x) * (cssW / Math.max(cssW, cssH));
        const dy = (c.y - p.y) * (cssH / Math.max(cssW, cssH));
        const d = Math.hypot(dx, dy);
        if (d < bestD) { bestD = d; best = idx; }
      });
      if (best >= 0) {
        dragIdx = best;
        try { canvasEl.setPointerCapture(e.pointerId); } catch (_) {}
        schedulePaint();
      }
    };

    canvasEl.onpointermove = (e) => {
      if (dragIdx < 0) return;
      e.preventDefault();
      itemObj.corners[dragIdx] = getLocalNorm(e);
      schedulePaint();
    };

    const endDrag = () => {
      if (dragIdx < 0) return;
      dragIdx = -1;
      itemObj.corners = orderQuadCorners(itemObj.corners);
      schedulePaint();
      if (typeof onCornersCommitted === 'function') onCornersCommitted();
    };
    canvasEl.onpointerup = endDrag;
    canvasEl.onpointercancel = endDrag;

    paintNow();
    return { redraw: schedulePaint };
  }

  function openCccdCornerFineTuneModal(side, onApplied) {
    const slot = extState.cccd[side];
    if (!slot || !slot.img) return;
    const label = side === 'front' ? 'Mặt trước CCCD' : 'Mặt sau CCCD';

    hostCallbacks.openModal({
      title: `Căn chỉnh 4 góc — ${label}`,
      size: 'modal-lg',
      bodyHtml: `
        <div class="ext-corner-hint">
          Kéo mượt 4 nút góc <strong>(1, 2, 3, 4)</strong> bám sát đúng 4 góc thẻ CCCD — kính lúp phóng đại tự hiện khi kéo.
        </div>
        <div class="ext-corner-stage">
          <canvas id="cccdCornerCanvas" class="ext-corner-canvas"></canvas>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px;">
          <button type="button" class="btn btn-xs btn-glass" id="cccdAutoDetectBtn">${ICO.magic} Tự nhận diện</button>
          <button type="button" class="btn btn-xs btn-glass" id="cccdRotLBtn">${ICO.rotL} Trái 90°</button>
          <button type="button" class="btn btn-xs btn-glass" id="cccdRotRBtn">${ICO.rotR} Phải 90°</button>
          <button type="button" class="btn btn-xs btn-glass" id="cccdFlip180Btn">${ICO.flip180} Lật ngược 180°</button>
          <button type="button" class="btn btn-xs btn-glass" id="cccdResetFullBtn">⛶ Toàn ảnh</button>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-glass" data-close-modal>Huỷ</button>
        <button type="button" class="btn btn-sm btn-primary" id="cccdCornerApplyBtn">✔ Áp dụng &amp; Cắt nét</button>
      `,
      onMount: (root) => {
        const cvs = root.querySelector('#cccdCornerCanvas');
        let editor = mountSmoothCornerEditor(cvs, slot);

        const doRotate = async (deg) => {
          const rot = await rotateImageDegrees(slot.img, deg);
          slot.img = rot.img;
          slot.natW = rot.natW;
          slot.natH = rot.natH;
          slot.corners = detectDocumentCorners(slot.img, true);
          editor = mountSmoothCornerEditor(cvs, slot);
        };

        root.querySelector('#cccdAutoDetectBtn').onclick = () => {
          slot.corners = detectDocumentCorners(slot.img, true);
          editor = mountSmoothCornerEditor(cvs, slot);
          hostCallbacks.showToast('Đã tự nhận diện lại 4 góc thẻ CCCD!', 'info', 1800);
        };
        root.querySelector('#cccdRotLBtn').onclick = () => doRotate(-90);
        root.querySelector('#cccdRotRBtn').onclick = () => doRotate(90);
        root.querySelector('#cccdFlip180Btn').onclick = () => doRotate(180);
        root.querySelector('#cccdResetFullBtn').onclick = () => {
          slot.corners = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
          if (editor) editor.redraw();
        };
        root.querySelector('#cccdCornerApplyBtn').onclick = () => {
          rebuildCccdPreview(side);
          hostCallbacks.closeModal();
          if (typeof onApplied === 'function') onApplied();
          hostCallbacks.showToast(`Đã cập nhật ${label} vào biểu mẫu A4!`, 'success', 2000);
        };
      }
    });
  }

  // ==================== 11. RENDER SPLIT WORKSPACE (GIỐNG HỆT TAB 1 CHI PHÍ ĐI LỚP — GỌN ĐẸP, BẤM ĐỂ ZOOM) ====================
  function renderCccdLeftControls() {
    const c = extState.cccd;
    return `
      <div class="ext-section-note">
        Tải lên <strong>2 ảnh Mặt trước &amp; Mặt sau CCCD</strong> (đúng 2 mặt trên 1 tờ A4). Hệ thống tự cắt sát viền, bỏ nền thừa, tự xoay đúng chiều, bo cong mềm 4 góc và chèn căn giữa vào biểu mẫu xuất <strong>PDF</strong>.
      </div>

      <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" id="cccdPickBothBtn">${ICO.upload} Chọn nhanh 2 ảnh (Trước &amp; Sau)</button>
        <input type="file" id="cccdPickBothInput" accept="image/*,.pdf" multiple class="hidden" />
        ${(c.front || c.back) ? `<button type="button" class="btn btn-sm btn-glass" id="cccdSwapBtn">⇅ Đổi Trước ↔ Sau</button><button type="button" class="btn btn-sm btn-danger" id="cccdClearAllBtn">${ICO.trash} Xoá làm mới</button>` : ''}
      </div>

      <!-- 2 thẻ nhập liệu gọn gàng theo từng hàng (KHÔNG hiển thị ảnh to gây nhầm thành 4 ảnh!) -->
      ${[
        { key: 'front', num: '1', title: 'Mặt trước CCCD', slot: c.front },
        { key: 'back', num: '2', title: 'Mặt sau CCCD', slot: c.back }
      ].map(({ key, num, title, slot }) => `
        <div class="ext-compact-row ${slot ? 'has-img' : ''}" data-cccd-drop="${key}">
          <div class="ext-mini-thumb" data-cccd-trigger="${key}" title="Bấm để tải hoặc đổi ${title}">
            ${slot && slot.previewUrl
              ? `<img src="${slot.previewUrl}" alt="${title}" />`
              : `<span class="ext-mini-thumb-ico">${ICO.card}</span>`}
          </div>
          <div class="ext-compact-meta">
            <div class="ext-compact-title">
              <span>${num}. ${title}</span>
              ${slot ? `<span class="ext-badge-ok">✓ Sẵn sàng</span>` : `<span class="ext-badge-wait">Chưa tải ảnh</span>`}
            </div>
            <div class="ext-compact-sub">
              ${slot
                ? `${U().escapeHtml(slot.name)}${slot.autoOrientationNote ? ` • ${U().escapeHtml(slot.autoOrientationNote)}` : ''}`
                : 'Bấm chọn ảnh hoặc kéo thả ảnh mặt này vào đây'}
            </div>
            <div class="ext-compact-actions">
              <button type="button" class="btn btn-xs ${slot ? 'btn-glass' : 'btn-primary'}" data-cccd-trigger="${key}">${ICO.upload} ${slot ? 'Đổi ảnh' : 'Tải ảnh'}</button>
              ${slot ? `
                <button type="button" class="btn btn-xs btn-primary" data-cccd-edit="${key}">${ICO.crop} Chỉnh 4 góc</button>
                <button type="button" class="btn btn-xs btn-glass" data-cccd-rot="${key}" data-deg="90" title="Xoay phải 90°">${ICO.rotR} 90°</button>
                <button type="button" class="btn btn-xs btn-glass" data-cccd-rot="${key}" data-deg="180" title="Lật ngược 180°">${ICO.flip180} 180°</button>
                <button type="button" class="btn btn-xs btn-danger" data-cccd-del="${key}" title="Xoá mặt này">✕</button>
              ` : ''}
            </div>
          </div>
          <input type="file" id="cccdFile_${key}" accept="image/*,.pdf" class="hidden" />
        </div>
      `).join('')}

      <div class="ext-options-box">
        <div class="ext-opt-row">
          <label for="cccdRadiusRange">Bo cong mềm 4 góc ảnh: <strong id="cccdRadiusVal">${c.cornerRadiusMm.toFixed(1)} mm</strong></label>
          <input type="range" id="cccdRadiusRange" min="0" max="8" step="0.5" value="${c.cornerRadiusMm}" style="width:155px;accent-color:var(--primary);" />
        </div>
        <div class="ext-opt-checks">
          <label><input type="checkbox" id="cccdShowBorderCb" ${c.showBorder ? 'checked' : ''} /> Viền khung mẫu A4</label>
          <label><input type="checkbox" id="cccdSharpenCb" ${c.sharpen ? 'checked' : ''} /> Tăng nét chữ</label>
          <label><input type="checkbox" id="cccdMagicCb" ${c.magicEnhance ? 'checked' : ''} /> Sáng rõ như CamScanner</label>
          <label><input type="checkbox" id="cccdAutoOrientCb" ${c.autoOrient ? 'checked' : ''} /> Tự xoay đúng chiều</label>
        </div>
      </div>

      <div class="ext-export-bar">
        <button type="button" class="btn btn-glass ext-mob-zoom-btn" id="extMobZoomBtn">${ICO.eye} Xem phóng to A4</button>
        <button type="button" class="btn btn-glass" id="exportCccdPngBtn" ${(!c.front && !c.back) ? 'disabled' : ''}>Tải ảnh PNG (300 DPI)</button>
        <button type="button" class="btn btn-danger" id="exportCccdPdfBtn" ${(!c.front && !c.back) ? 'disabled' : ''}>${ICO.pdf} Xuất PDF chuẩn A4</button>
      </div>
    `;
  }

  function renderCccdRightPreview() {
    const c = extState.cccd;
    const rPctW = (c.cornerRadiusMm / CCCD_TPL.boxW) * 100;
    const rPctH = (c.cornerRadiusMm / CCCD_TPL.boxH) * 100;
    const borderStyle = c.showBorder ? '1px solid rgb(165, 165, 165)' : '1px dashed rgba(148, 163, 184, 0.45)';

    return `
      <div class="ext-a4-paper portrait" id="extClickablePreview" title="Bấm vào biểu mẫu để phóng to & zoom tuỳ ý">
        <div class="ext-a4-slot" style="left:${(CCCD_TPL.boxX / CCCD_TPL.pageW * 100).toFixed(2)}%;top:${(CCCD_TPL.boxTopY / CCCD_TPL.pageH * 100).toFixed(2)}%;width:${(CCCD_TPL.boxW / CCCD_TPL.pageW * 100).toFixed(2)}%;height:${(CCCD_TPL.boxH / CCCD_TPL.pageH * 100).toFixed(2)}%;border:${borderStyle};border-radius:${rPctW.toFixed(2)}% / ${rPctH.toFixed(2)}%;">
          ${c.front && c.front.previewUrl
            ? `<img src="${c.front.previewUrl}" alt="Mặt trước CCCD" />`
            : `<span class="ext-slot-empty-lbl">1. Mặt trước CCCD<br/>(103,3 × 66,5 mm)</span>`}
        </div>
        <div class="ext-a4-slot" style="left:${(CCCD_TPL.boxX / CCCD_TPL.pageW * 100).toFixed(2)}%;top:${(CCCD_TPL.boxBotY / CCCD_TPL.pageH * 100).toFixed(2)}%;width:${(CCCD_TPL.boxW / CCCD_TPL.pageW * 100).toFixed(2)}%;height:${(CCCD_TPL.boxH / CCCD_TPL.pageH * 100).toFixed(2)}%;border:${borderStyle};border-radius:${rPctW.toFixed(2)}% / ${rPctH.toFixed(2)}%;">
          ${c.back && c.back.previewUrl
            ? `<img src="${c.back.previewUrl}" alt="Mặt sau CCCD" />`
            : `<span class="ext-slot-empty-lbl">2. Mặt sau CCCD<br/>(103,3 × 66,5 mm)</span>`}
        </div>
      </div>
      <div class="ext-preview-caption">Bấm trực tiếp vào trang A4 để phóng to / thu nhỏ kiểm tra độ nét</div>
    `;
  }

  function renderDiplomaLeftControls() {
    const d = extState.diploma;
    const item = d.item;

    return `
      <div class="ext-section-note">
        Tải lên ảnh chụp hoặc file PDF <strong>Bằng đại học / Chứng chỉ</strong>. Hệ thống tự nhận diện trọn 4 góc (kể cả bằng 2 trang có nếp gấp giữa), tự xoay đúng chiều kể cả khi chụp ngược, kéo đều 4 cạnh như <strong>CamScanner</strong> và căn đẹp vào khung A4 ngang xuất <strong>PDF</strong>.
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
        <button type="button" class="btn btn-sm btn-primary" id="dipPickBtn">${ICO.upload} ${item ? 'Đổi ảnh bằng cấp' : 'Tải ảnh Bằng cấp / Chứng chỉ'}</button>
        <input type="file" id="dipFileInput" accept="image/*,.pdf" class="hidden" />
        ${item ? `
          <button type="button" class="btn btn-xs btn-glass" id="dipAutoDetectBtn">${ICO.magic} Tự nhận diện</button>
          <button type="button" class="btn btn-xs btn-glass" id="dipRotLBtn" title="Xoay trái 90°">${ICO.rotL} Trái</button>
          <button type="button" class="btn btn-xs btn-glass" id="dipRotRBtn" title="Xoay phải 90°">${ICO.rotR} Phải</button>
          <button type="button" class="btn btn-xs btn-glass" id="dipFlip180Btn" title="Lật ngược 180°">${ICO.flip180} Lật 180°</button>
          <button type="button" class="btn btn-xs btn-glass" id="dipResetFullBtn">⛶ Toàn ảnh</button>
          <button type="button" class="btn btn-xs btn-danger" id="dipClearBtn">${ICO.trash}</button>
        ` : ''}
      </div>

      ${item ? `
        <div class="ext-corner-hint">
          ${item.autoOrientationNote ? `<span class="ext-badge-ok" style="margin-right:6px;">✓ ${U().escapeHtml(item.autoOrientationNote)}</span>` : ''}
          Kéo 4 góc <strong>(1, 2, 3, 4)</strong> để tinh chỉnh — cực mượt 60fps có kính lúp:
        </div>
        <div class="ext-corner-stage">
          <canvas id="diplomaCornerCanvas" class="ext-corner-canvas"></canvas>
        </div>
      ` : `
        <div class="ext-upload-dropzone" id="dipDropzone">
          <div class="ext-drop-icon-circle">${ICO.diploma}</div>
          <strong>Bấm chọn hoặc kéo thả ảnh Bằng đại học / Chứng chỉ vào đây</strong>
          <span class="field-hint">Hỗ trợ JPG, PNG, WebP hoặc PDF — Giữ nguyên chất lượng gốc không nén mờ</span>
        </div>
      `}

      <div class="ext-options-box" style="margin-top:11px;">
        <div class="ext-opt-row">
          <span>Canh lề khung mẫu:</span>
          <div class="seg-control" id="dipFitModeSeg">
            <button type="button" class="seg-btn ${d.fitMode === 'balanced' ? 'active' : ''}" data-fit="balanced">Cân đều không méo chữ</button>
            <button type="button" class="seg-btn ${d.fitMode === 'fill' ? 'active' : ''}" data-fit="fill">Khít 100% khung mẫu</button>
          </div>
        </div>
        <div class="ext-opt-checks">
          <label><input type="checkbox" id="dipMagicCb" ${d.magicEnhance ? 'checked' : ''} /> Sáng rõ như CamScanner (khử bóng)</label>
          <label><input type="checkbox" id="dipSharpenCb" ${d.sharpen ? 'checked' : ''} /> Tăng nét chữ</label>
          <label><input type="checkbox" id="dipShowBorderCb" ${d.showBorder ? 'checked' : ''} /> Viền khung mẫu</label>
          <label><input type="checkbox" id="dipAutoOrientCb" ${d.autoOrient ? 'checked' : ''} /> Tự xoay đúng chiều</label>
        </div>
      </div>

      <div class="ext-export-bar">
        <button type="button" class="btn btn-glass ext-mob-zoom-btn" id="extMobZoomBtn">${ICO.eye} Xem phóng to</button>
        <button type="button" class="btn btn-glass" id="exportDiplomaPngBtn" ${!item ? 'disabled' : ''}>Tải PNG gốc</button>
        <button type="button" class="btn btn-danger" id="exportDiplomaPdfBtn" ${!item ? 'disabled' : ''}>${ICO.pdf} Xuất PDF A4 Ngang</button>
      </div>
    `;
  }

  function renderDiplomaRightPreview() {
    const d = extState.diploma;
    const item = d.item;
    const pos = item ? computeDiplomaPlacementMm(item.previewW, item.previewH) : null;
    const borderStyle = d.showBorder ? '1px solid rgb(165, 165, 165)' : '1px dashed rgba(148, 163, 184, 0.45)';

    return `
      <div class="ext-a4-paper landscape" id="extClickablePreview" title="Bấm vào biểu mẫu để phóng to & zoom tuỳ ý">
        <div class="ext-a4-frame-border" style="left:${(DIPLOMA_TPL.boxX / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;top:${(DIPLOMA_TPL.boxY / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;width:${(DIPLOMA_TPL.boxW / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;height:${(DIPLOMA_TPL.boxH / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;border:${borderStyle};">
          ${!item ? `<span class="ext-slot-empty-lbl">Khung Văn bằng / Chứng chỉ A4 ngang<br/>(260,9 × 170,4 mm)</span>` : ''}
        </div>
        ${item && item.previewUrl && pos ? `
          <img class="ext-a4-diploma-img" id="diplomaPreviewImgEl" src="${item.previewUrl}" alt="Bằng cấp đã nắn phẳng"
            style="left:${(pos.x / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;top:${(pos.y / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;width:${(pos.w / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;height:${(pos.h / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;" />
        ` : ''}
      </div>
      <div class="ext-preview-caption">Bấm trực tiếp vào trang A4 ngang để phóng to / thu nhỏ kiểm tra</div>
    `;
  }

  function renderQrLeftControls() {
    const q = extState.qr;
    const colors = [
      { hex: '#0f172a', label: 'Đen chuẩn' },
      { hex: '#1e3a8a', label: 'Xanh Navy' },
      { hex: '#2563eb', label: 'Xanh dương' },
      { hex: '#047857', label: 'Xanh ngọc' }
    ];
    return `
      <div class="ext-section-note">
        Tạo mã QR trực tiếp tại trình duyệt — <strong>0% quảng cáo, dùng vĩnh viễn</strong>, hỗ trợ Link, Văn bản tiếng Việt và Hình ảnh, kèm khung tiêu đề sắc nét tải <strong>PNG 1600px</strong>.
      </div>

      <div class="field-group">
        <label class="field-label">1. Chọn nguồn tạo mã QR</label>
        <div class="seg-control" id="qrModeSeg" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
          <button type="button" class="seg-btn ${q.mode === 'link' ? 'active' : ''}" data-qrmode="link">Từ Link</button>
          <button type="button" class="seg-btn ${q.mode === 'text' ? 'active' : ''}" data-qrmode="text">Từ Văn bản</button>
          <button type="button" class="seg-btn ${q.mode === 'image' ? 'active' : ''}" data-qrmode="image">Từ Hình ảnh</button>
        </div>
      </div>

      ${q.mode === 'link' ? `
        <div class="field-group">
          <label class="field-label">Đường dẫn (Link khoá học, Google Form, Tài liệu...)</label>
          <input class="input-ctl" id="qrLinkInput" type="url" placeholder="https://docs.google.com/forms/..." value="${U().escapeHtml(q.linkValue)}" />
        </div>
      ` : ''}

      ${q.mode === 'text' ? `
        <div class="field-group">
          <label class="field-label">Nội dung văn bản (Hỗ trợ đầy đủ tiếng Việt có dấu)</label>
          <textarea class="textarea-ctl" id="qrTextInput" rows="4" placeholder="Nhập thông tin lớp học, lịch trình, mật khẩu Wi-Fi...">${U().escapeHtml(q.textValue)}</textarea>
        </div>
      ` : ''}

      ${q.mode === 'image' ? `
        <div class="field-group">
          <label class="field-label">Tải ảnh để tạo mã QR (Giữ nguyên chất lượng gốc)</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
            <button type="button" class="btn btn-sm btn-primary" id="qrPickImgBtn" ${q.imageUploading ? 'disabled' : ''}>
              ${ICO.upload} ${q.imageUploading ? 'Đang tải lên kho riêng...' : 'Tải ảnh tạo mã QR'}
            </button>
            <input type="file" id="qrImgFileInput" accept="image/*" class="hidden" />
            ${q.imageFile ? `<button type="button" class="btn btn-xs btn-danger" id="qrClearImgBtn">✕ Xoá</button>` : ''}
          </div>
          ${q.imageFile ? `
            <div class="ext-qr-img-status">
              <img src="${q.imageFile.dataUrl}" alt="Ảnh QR" />
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(q.imageFile.name)}</div>
                <div class="field-hint">${q.imageFile.r2Url ? '✓ Đã lưu kho Cloudflare R2 riêng (không quảng cáo)' : 'Chưa kết nối R2 — hãy dán link ảnh bên dưới'}</div>
              </div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;margin-top:8px;cursor:pointer;">
              <input type="checkbox" id="qrImgViewerCb" ${q.imageUseViewerPage ? 'checked' : ''} /> Mở trang xem ảnh kèm Tiêu đề sạch (không quảng cáo)
            </label>
          ` : ''}
          <div style="margin-top:8px;">
            <label class="field-label" style="font-size:12px;">Hoặc dán sẵn đường link ảnh trực tiếp:</label>
            <input class="input-ctl" id="qrImgDirectUrlInp" type="url" placeholder="https://..." value="${U().escapeHtml(q.imageDirectUrl)}" />
          </div>
        </div>
      ` : ''}

      <div class="form-row-2">
        <div class="field-group">
          <label class="field-label">2. Tiêu đề trên khung QR</label>
          <input class="input-ctl" id="qrTitleInput" placeholder="VD: PHIẾU KHẢO SÁT CUỐI KHÓA" value="${U().escapeHtml(q.title)}" />
        </div>
        <div class="field-group">
          <label class="field-label">Phụ đề dưới QR (tuỳ chọn)</label>
          <input class="input-ctl" id="qrSubInput" placeholder="VD: Quét bằng Zalo / Camera" value="${U().escapeHtml(q.subtitle)}" />
        </div>
      </div>

      <div class="ext-options-box">
        <div class="ext-opt-row">
          <span>Màu mã QR:</span>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            ${colors.map((cl) => `<button type="button" class="ext-color-dot ${q.fgColor === cl.hex ? 'active' : ''}" data-qrcolor="${cl.hex}" title="${cl.label}" style="background:${cl.hex};"></button>`).join('')}
          </div>
        </div>
        <div class="ext-opt-checks">
          <label><input type="checkbox" id="qrUseLogoCb" ${q.useLogo ? 'checked' : ''} /> Chèn Logo vào tâm mã QR</label>
          ${q.useLogo ? `
            <button type="button" class="btn btn-xs btn-glass" id="qrPickLogoBtn">Chọn logo riêng</button>
            <input type="file" id="qrLogoFileInput" accept="image/*" class="hidden" />
            ${q.customLogoUrl ? `<button type="button" class="btn btn-xs btn-glass" id="qrResetLogoBtn">Mặc định</button>` : ''}
          ` : ''}
        </div>
      </div>

      <div class="ext-export-bar">
        <button type="button" class="btn btn-primary" id="qrBuildBtn">Tạo / Cập nhật QR</button>
        <button type="button" class="btn btn-success" id="qrDownloadPngBtn" ${!q.cardPngUrl ? 'disabled' : ''}>Tải PNG chất lượng gốc</button>
      </div>
    `;
  }

  function renderQrRightPreview() {
    const q = extState.qr;
    return `
      <div class="ext-qr-preview-box" id="qrPreviewStage">
        ${q.cardPngUrl
          ? `<img src="${q.cardPngUrl}" alt="Mã QR" class="ext-qr-preview-img" id="extClickablePreview" title="Bấm để phóng to" />
             <div class="ext-preview-caption">Mã QR chuẩn ISO (V${q.qrVersion}) • 1600px sắc nét • Không quảng cáo</div>`
          : `<div class="ext-slot-empty-lbl" style="padding:48px 16px;">Nhập đường link, văn bản hoặc tải ảnh lên<br/>để xem trước mã QR sắc nét tại đây</div>`}
      </div>
    `;
  }

  function renderWorkspace(containerEl) {
    if (!containerEl) return;
    ensureCriticalStylesLoaded();
    const sub = extState.subTab;
    const leftPct = hostCallbacks.getSplitLeftPct ? hostCallbacks.getSplitLeftPct() : 52;

    const previewTitle = sub === 'cccd'
      ? 'Xem trước Biểu mẫu A4 CCCD (210 × 297 mm)'
      : (sub === 'diploma' ? 'Xem trước Văn bằng / Chứng chỉ A4 ngang' : 'Xem trước khung Mã QR (PNG 1600px)');

    containerEl.innerHTML = `
      <div class="tab-split-container" id="tabSplitContainer" style="--split-left-pct:${leftPct}%;">
        <!-- CỘT TRÁI: ĐIỀU KHIỂN GỌN GÀNG (CUỘN ĐỘC LẬP NHƯ TAB 1) -->
        <div class="split-left-pane" id="splitLeftPane">
          <div class="glass-panel workspace-card ext-hero-card">
            <div class="card-header-bar">
              <h2 class="card-title ext-gradient-title">Chức năng mở rộng</h2>
              <div class="seg-control" id="extSubTabSeg">
                <button type="button" class="seg-btn ${sub === 'cccd' ? 'active' : ''}" data-extsub="cccd">${ICO.card} Tạo ảnh CCCD</button>
                <button type="button" class="seg-btn ${sub === 'diploma' ? 'active' : ''}" data-extsub="diploma">${ICO.diploma} Tạo bằng cấp</button>
                <button type="button" class="seg-btn ${sub === 'qr' ? 'active' : ''}" data-extsub="qr">${ICO.qr} Tạo mã QR</button>
              </div>
            </div>
            <div id="extSubLeftBody">
              ${sub === 'cccd' ? renderCccdLeftControls() : (sub === 'diploma' ? renderDiplomaLeftControls() : renderQrLeftControls())}
            </div>
          </div>
        </div>

        <!-- THANH KÉO CHIA CỘT GIỮA -->
        <div class="split-resizer" id="splitResizer" title="Kéo sang trái/phải để chỉnh độ rộng (Nhấp đúp để đặt 50/50)"></div>

        <!-- CỘT PHẢI: KHUNG XEM TRƯỚC GỌN NHƯ TAB 1 — BẤM ĐỂ PHÓNG TO ZOOM TUỲ Ý -->
        <div class="glass-panel split-right-pane" id="splitRightPane">
          <div class="card-header-bar" style="margin-bottom:10px;padding-bottom:8px;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h3 class="card-title" style="font-size:14.5px;">${previewTitle}</h3>
              <button type="button" class="view-expand-btn" id="extViewZoomBtn" title="Phóng to nổi để zoom xem chi tiết">
                ${ICO.eye} <span>View</span>
              </button>
            </div>
          </div>
          <div class="preview-scroll-box ext-right-preview-scroll">
            ${sub === 'cccd' ? renderCccdRightPreview() : (sub === 'diploma' ? renderDiplomaRightPreview() : renderQrRightPreview())}
          </div>
        </div>
      </div>
    `;

    if (typeof hostCallbacks.bindSplitResizer === 'function') {
      hostCallbacks.bindSplitResizer();
    }

    containerEl.querySelectorAll('#extSubTabSeg [data-extsub]').forEach((btn) => {
      btn.onclick = () => {
        extState.subTab = btn.dataset.extsub;
        renderWorkspace(containerEl);
      };
    });

    const zoomBtn = containerEl.querySelector('#extViewZoomBtn');
    if (zoomBtn) zoomBtn.onclick = () => openZoomedA4Preview(sub);
    const mobZoomBtn = containerEl.querySelector('#extMobZoomBtn');
    if (mobZoomBtn) mobZoomBtn.onclick = () => openZoomedA4Preview(sub);
    const clickPrev = containerEl.querySelector('#extClickablePreview');
    if (clickPrev) clickPrev.onclick = () => openZoomedA4Preview(sub);

    if (sub === 'cccd') bindCccdEvents(containerEl);
    else if (sub === 'diploma') bindDiplomaEvents(containerEl);
    else bindQrEvents(containerEl);
  }

  // ==================== 12. EVENT BINDERS ====================
  function bindCccdEvents(containerEl) {
    const c = extState.cccd;
    const rerender = () => renderWorkspace(containerEl);

    const pickBothBtn = containerEl.querySelector('#cccdPickBothBtn');
    const pickBothInp = containerEl.querySelector('#cccdPickBothInput');
    if (pickBothBtn && pickBothInp) {
      pickBothBtn.onclick = () => pickBothInp.click();
      pickBothInp.onchange = async () => {
        const files = Array.from(pickBothInp.files || []);
        if (!files.length) return;
        try {
          hostCallbacks.showToast('Đang tự cắt viền & cân đều ảnh CCCD...', 'info', 2000);
          if (files[0]) await ingestCccdFile('front', files[0]);
          if (files[1]) await ingestCccdFile('back', files[1]);
          pickBothInp.value = '';
          rerender();
          hostCallbacks.showToast('Đã đặt ảnh CCCD đúng vào biểu mẫu A4!', 'success');
        } catch (err) {
          hostCallbacks.showToast('Lỗi xử lý ảnh CCCD: ' + err.message, 'error', 4000);
        }
      };
    }

    ['front', 'back'].forEach((side) => {
      const inp = containerEl.querySelector(`#cccdFile_${side}`);
      containerEl.querySelectorAll(`[data-cccd-trigger="${side}"]`).forEach((el) => {
        el.onclick = () => inp && inp.click();
      });
      if (inp) {
        inp.onchange = async () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          try {
            await ingestCccdFile(side, f);
            inp.value = '';
            rerender();
            hostCallbacks.showToast(`Đã cắt sát viền ${side === 'front' ? 'mặt trước' : 'mặt sau'} CCCD!`, 'success', 2000);
          } catch (err) {
            hostCallbacks.showToast('Lỗi đọc ảnh: ' + err.message, 'error', 3500);
          }
        };
      }
      const dropRow = containerEl.querySelector(`[data-cccd-drop="${side}"]`);
      if (dropRow) {
        dropRow.ondragover = (e) => { e.preventDefault(); dropRow.classList.add('is-dragover'); };
        dropRow.ondragleave = () => dropRow.classList.remove('is-dragover');
        dropRow.ondrop = async (e) => {
          e.preventDefault();
          dropRow.classList.remove('is-dragover');
          const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (!f) return;
          try {
            await ingestCccdFile(side, f);
            rerender();
          } catch (err) {
            hostCallbacks.showToast('Lỗi đọc ảnh: ' + err.message, 'error');
          }
        };
      }
    });

    containerEl.querySelectorAll('[data-cccd-edit]').forEach((btn) => {
      btn.onclick = () => openCccdCornerFineTuneModal(btn.dataset.cccdEdit, rerender);
    });
    containerEl.querySelectorAll('[data-cccd-rot]').forEach((btn) => {
      btn.onclick = async () => {
        const side = btn.dataset.cccdRot;
        const deg = Number(btn.dataset.deg || 90);
        const slot = c[side];
        if (!slot || !slot.img) return;
        const rot = await rotateImageDegrees(slot.img, deg);
        slot.img = rot.img;
        slot.natW = rot.natW;
        slot.natH = rot.natH;
        slot.corners = deg === 180
          ? orderQuadCorners(slot.corners.map((p) => ({ x: 1 - p.x, y: 1 - p.y })))
          : detectDocumentCorners(slot.img, true);
        rebuildCccdPreview(side);
        rerender();
      };
    });
    containerEl.querySelectorAll('[data-cccd-del]').forEach((btn) => {
      btn.onclick = () => { c[btn.dataset.cccdDel] = null; rerender(); };
    });

    const swapBtn = containerEl.querySelector('#cccdSwapBtn');
    if (swapBtn) swapBtn.onclick = () => { [c.front, c.back] = [c.back, c.front]; rerender(); };
    const clearBtn = containerEl.querySelector('#cccdClearAllBtn');
    if (clearBtn) clearBtn.onclick = () => { c.front = null; c.back = null; rerender(); };

    const radRange = containerEl.querySelector('#cccdRadiusRange');
    if (radRange) {
      radRange.oninput = () => {
        c.cornerRadiusMm = Number(radRange.value);
        const lbl = containerEl.querySelector('#cccdRadiusVal');
        if (lbl) lbl.textContent = `${c.cornerRadiusMm.toFixed(1)} mm`;
      };
      radRange.onchange = () => {
        if (c.front) rebuildCccdPreview('front');
        if (c.back) rebuildCccdPreview('back');
        rerender();
      };
    }
    const borderCb = containerEl.querySelector('#cccdShowBorderCb');
    if (borderCb) borderCb.onchange = () => { c.showBorder = borderCb.checked; rerender(); };
    const sharpCb = containerEl.querySelector('#cccdSharpenCb');
    if (sharpCb) {
      sharpCb.onchange = () => {
        c.sharpen = sharpCb.checked;
        if (c.front) rebuildCccdPreview('front');
        if (c.back) rebuildCccdPreview('back');
        rerender();
      };
    }
    const magicCb = containerEl.querySelector('#cccdMagicCb');
    if (magicCb) {
      magicCb.onchange = () => {
        c.magicEnhance = magicCb.checked;
        if (c.front) rebuildCccdPreview('front');
        if (c.back) rebuildCccdPreview('back');
        rerender();
      };
    }
    const autoOrientCb = containerEl.querySelector('#cccdAutoOrientCb');
    if (autoOrientCb) autoOrientCb.onchange = () => { c.autoOrient = autoOrientCb.checked; };

    const pdfBtn = containerEl.querySelector('#exportCccdPdfBtn');
    if (pdfBtn) {
      pdfBtn.onclick = async () => {
        try {
          const fname = await exportCccdPdf();
          hostCallbacks.showToast(`Xuất file "${fname}" thành công!`, 'success', 2600);
        } catch (err) {
          hostCallbacks.showToast(err.message, 'error', 3600);
        }
      };
    }
    const pngBtn = containerEl.querySelector('#exportCccdPngBtn');
    if (pngBtn) {
      pngBtn.onclick = async () => {
        try {
          const fname = await exportCccdA4Png();
          hostCallbacks.showToast(`Đã tải "${fname}" (300 DPI)!`, 'success', 2400);
        } catch (err) {
          hostCallbacks.showToast(err.message, 'error', 3600);
        }
      };
    }
  }

  function bindDiplomaEvents(containerEl) {
    const d = extState.diploma;
    const rerender = () => renderWorkspace(containerEl);

    const pickBtn = containerEl.querySelector('#dipPickBtn');
    const fileInp = containerEl.querySelector('#dipFileInput');
    if (pickBtn && fileInp) {
      pickBtn.onclick = () => fileInp.click();
      fileInp.onchange = async () => {
        const f = fileInp.files && fileInp.files[0];
        if (!f) return;
        try {
          hostCallbacks.showToast('Đang tự nhận diện 4 góc, xoay chiều & nắn phẳng như CamScanner...', 'info', 2200);
          await ingestDiplomaFile(f);
          fileInp.value = '';
          rerender();
          hostCallbacks.showToast('Đã tự nắn phẳng & canh đều bằng cấp vào khung A4 ngang!', 'success', 2600);
        } catch (err) {
          hostCallbacks.showToast('Lỗi xử lý ảnh: ' + err.message, 'error', 4000);
        }
      };
    }

    const dz = containerEl.querySelector('#dipDropzone');
    if (dz && fileInp) {
      dz.onclick = () => fileInp.click();
      dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('is-dragover'); };
      dz.ondragleave = () => dz.classList.remove('is-dragover');
      dz.ondrop = async (e) => {
        e.preventDefault();
        dz.classList.remove('is-dragover');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (!f) return;
        try {
          await ingestDiplomaFile(f);
          rerender();
        } catch (err) {
          hostCallbacks.showToast('Lỗi xử lý ảnh: ' + err.message, 'error');
        }
      };
    }

    if (d.item) {
      const cvs = containerEl.querySelector('#diplomaCornerCanvas');
      if (cvs) {
        requestAnimationFrame(() => {
          mountSmoothCornerEditor(cvs, d.item, () => {
            rebuildDiplomaPreview();
            const imgPrev = containerEl.querySelector('#diplomaPreviewImgEl');
            if (imgPrev && d.item && d.item.previewUrl) {
              const pos = computeDiplomaPlacementMm(d.item.previewW, d.item.previewH);
              imgPrev.src = d.item.previewUrl;
              imgPrev.style.left = `${(pos.x / DIPLOMA_TPL.pageW * 100).toFixed(2)}%`;
              imgPrev.style.top = `${(pos.y / DIPLOMA_TPL.pageH * 100).toFixed(2)}%`;
              imgPrev.style.width = `${(pos.w / DIPLOMA_TPL.pageW * 100).toFixed(2)}%`;
              imgPrev.style.height = `${(pos.h / DIPLOMA_TPL.pageH * 100).toFixed(2)}%`;
            }
          });
        });
      }
    }

    const rotateDiploma = async (deg) => {
      if (!d.item) return;
      const rot = await rotateImageDegrees(d.item.img, deg);
      d.item.img = rot.img;
      d.item.natW = rot.natW;
      d.item.natH = rot.natH;
      d.item.corners = deg === 180
        ? orderQuadCorners(d.item.corners.map((p) => ({ x: 1 - p.x, y: 1 - p.y })))
        : detectDocumentCorners(d.item.img, false);
      d.item.autoOrientationNote = '';
      rebuildDiplomaPreview();
      rerender();
    };

    const autoBtn = containerEl.querySelector('#dipAutoDetectBtn');
    if (autoBtn) {
      autoBtn.onclick = () => {
        if (!d.item) return;
        d.item.corners = detectDocumentCorners(d.item.img, false);
        rebuildDiplomaPreview();
        rerender();
        hostCallbacks.showToast('Đã tự nhận diện lại 4 góc văn bằng!', 'info', 1800);
      };
    }
    const rotL = containerEl.querySelector('#dipRotLBtn');
    if (rotL) rotL.onclick = () => rotateDiploma(-90);
    const rotR = containerEl.querySelector('#dipRotRBtn');
    if (rotR) rotR.onclick = () => rotateDiploma(90);
    const flip180 = containerEl.querySelector('#dipFlip180Btn');
    if (flip180) flip180.onclick = () => rotateDiploma(180);

    const resetBtn = containerEl.querySelector('#dipResetFullBtn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (!d.item) return;
        d.item.corners = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
        rebuildDiplomaPreview();
        rerender();
      };
    }
    const clearBtn = containerEl.querySelector('#dipClearBtn');
    if (clearBtn) clearBtn.onclick = () => { d.item = null; rerender(); };

    containerEl.querySelectorAll('#dipFitModeSeg [data-fit]').forEach((b) => {
      b.onclick = () => {
        d.fitMode = b.dataset.fit;
        if (d.item) rebuildDiplomaPreview();
        rerender();
      };
    });
    const borderCb = containerEl.querySelector('#dipShowBorderCb');
    if (borderCb) borderCb.onchange = () => { d.showBorder = borderCb.checked; rerender(); };
    const sharpCb = containerEl.querySelector('#dipSharpenCb');
    if (sharpCb) sharpCb.onchange = () => { d.sharpen = sharpCb.checked; if (d.item) rebuildDiplomaPreview(); rerender(); };
    const magicCb = containerEl.querySelector('#dipMagicCb');
    if (magicCb) magicCb.onchange = () => { d.magicEnhance = magicCb.checked; if (d.item) rebuildDiplomaPreview(); rerender(); };
    const autoOrientCb = containerEl.querySelector('#dipAutoOrientCb');
    if (autoOrientCb) autoOrientCb.onchange = () => { d.autoOrient = autoOrientCb.checked; };

    const pdfBtn = containerEl.querySelector('#exportDiplomaPdfBtn');
    if (pdfBtn) {
      pdfBtn.onclick = async () => {
        try {
          const fname = await exportDiplomaPdf();
          hostCallbacks.showToast(`Xuất file "${fname}" thành công!`, 'success', 2600);
        } catch (err) {
          hostCallbacks.showToast(err.message, 'error', 3600);
        }
      };
    }
    const pngBtn = containerEl.querySelector('#exportDiplomaPngBtn');
    if (pngBtn) {
      pngBtn.onclick = async () => {
        try {
          const fname = await exportDiplomaPng();
          hostCallbacks.showToast(`Đã tải "${fname}" chất lượng gốc!`, 'success', 2200);
        } catch (err) {
          hostCallbacks.showToast(err.message, 'error', 3600);
        }
      };
    }
  }

  function bindQrEvents(containerEl) {
    const q = extState.qr;
    const rerender = () => renderWorkspace(containerEl);
    let liveQrTimer = null;

    const updateQrPreviewOnly = async (showErrToast = false) => {
      try {
        await renderQrCardPng();
        const stage = containerEl.querySelector('#qrPreviewStage');
        const dlBtn = containerEl.querySelector('#qrDownloadPngBtn');
        if (stage) {
          stage.innerHTML = q.cardPngUrl
            ? `<img src="${q.cardPngUrl}" alt="Mã QR" class="ext-qr-preview-img" id="extClickablePreview" title="Bấm để phóng to" />
               <div class="ext-preview-caption">Mã QR chuẩn ISO (V${q.qrVersion}) • 1600px sắc nét • Không quảng cáo</div>`
            : `<div class="ext-slot-empty-lbl" style="padding:48px 16px;">Nhập đường link, văn bản hoặc tải ảnh lên<br/>để xem trước mã QR sắc nét tại đây</div>`;
          const imgClick = stage.querySelector('#extClickablePreview');
          if (imgClick) imgClick.onclick = () => openZoomedA4Preview('qr');
        }
        if (dlBtn) dlBtn.disabled = !q.cardPngUrl;
      } catch (err) {
        if (showErrToast) hostCallbacks.showToast(err.message, 'error', 3600);
      }
    };

    const scheduleLiveQr = () => {
      if (liveQrTimer) clearTimeout(liveQrTimer);
      liveQrTimer = setTimeout(() => updateQrPreviewOnly(false), 180);
    };

    containerEl.querySelectorAll('#qrModeSeg [data-qrmode]').forEach((b) => {
      b.onclick = () => {
        q.mode = b.dataset.qrmode;
        rerender();
        updateQrPreviewOnly(false);
      };
    });

    const linkInp = containerEl.querySelector('#qrLinkInput');
    if (linkInp) linkInp.oninput = () => { q.linkValue = linkInp.value; scheduleLiveQr(); };

    const txtInp = containerEl.querySelector('#qrTextInput');
    if (txtInp) txtInp.oninput = () => { q.textValue = txtInp.value; scheduleLiveQr(); };

    const titleInp = containerEl.querySelector('#qrTitleInput');
    if (titleInp) {
      titleInp.oninput = () => {
        q.title = titleInp.value;
        if (q.imageFile && q.imageFile.r2Key) {
          const tParam = q.title.trim() ? `&title=${encodeURIComponent(q.title.trim())}` : '';
          q.imageFile.viewUrl = `${window.location.origin}/api/r2?key=${encodeURIComponent(q.imageFile.r2Key)}&view=1${tParam}`;
        }
        scheduleLiveQr();
      };
    }

    const subInp = containerEl.querySelector('#qrSubInput');
    if (subInp) subInp.oninput = () => { q.subtitle = subInp.value; scheduleLiveQr(); };

    const directUrlInp = containerEl.querySelector('#qrImgDirectUrlInp');
    if (directUrlInp) directUrlInp.oninput = () => { q.imageDirectUrl = directUrlInp.value; scheduleLiveQr(); };

    const viewerCb = containerEl.querySelector('#qrImgViewerCb');
    if (viewerCb) viewerCb.onchange = () => { q.imageUseViewerPage = viewerCb.checked; updateQrPreviewOnly(false); };

    const pickImgBtn = containerEl.querySelector('#qrPickImgBtn');
    const imgFileInp = containerEl.querySelector('#qrImgFileInput');
    if (pickImgBtn && imgFileInp) {
      pickImgBtn.onclick = () => imgFileInp.click();
      imgFileInp.onchange = async () => {
        const file = imgFileInp.files && imgFileInp.files[0];
        if (!file) return;
        try {
          const loaded = await loadFileAsOriginalImage(file);
          q.imageUploading = true;
          q.imageFile = { name: file.name, dataUrl: loaded.dataUrl, mime: loaded.mime, size: file.size, r2Url: '', r2Key: '', viewUrl: '' };
          rerender();

          const user = hostCallbacks.getCurrentUser();
          const uid = (user && user.id) ? `${user.id}_qr` : 'qr_public';
          const up = await window.SyncEngine.uploadAttachmentToR2({
            id: U().generateId('qrimg'),
            name: file.name,
            mime: loaded.mime,
            dataUrl: loaded.dataUrl
          }, uid);

          q.imageUploading = false;
          if (up && up.uploaded && up.r2Url) {
            const fullUrl = up.r2Url.startsWith('http') ? up.r2Url : `${window.location.origin}${up.r2Url}`;
            const tParam = q.title.trim() ? `&title=${encodeURIComponent(q.title.trim())}` : '';
            q.imageFile.r2Key = up.r2Key;
            q.imageFile.r2Url = fullUrl;
            q.imageFile.viewUrl = `${window.location.origin}/api/r2?key=${encodeURIComponent(up.r2Key)}&view=1${tParam}`;
            await renderQrCardPng();
            rerender();
            hostCallbacks.showToast('Đã tải ảnh gốc lên kho riêng & tạo mã QR không quảng cáo!', 'success', 2800);
          } else {
            rerender();
            hostCallbacks.showToast('Chưa kết nối được Cloudflare R2 — bạn có thể dán link ảnh trực tiếp bên dưới.', 'error', 4000);
          }
        } catch (err) {
          q.imageUploading = false;
          rerender();
          hostCallbacks.showToast('Lỗi xử lý ảnh QR: ' + err.message, 'error', 3600);
        }
      };
    }

    const clrImgBtn = containerEl.querySelector('#qrClearImgBtn');
    if (clrImgBtn) clrImgBtn.onclick = () => { q.imageFile = null; q.cardPngUrl = ''; rerender(); };

    containerEl.querySelectorAll('[data-qrcolor]').forEach((dot) => {
      dot.onclick = () => { q.fgColor = dot.dataset.qrcolor; rerender(); updateQrPreviewOnly(false); };
    });

    const useLogoCb = containerEl.querySelector('#qrUseLogoCb');
    if (useLogoCb) useLogoCb.onchange = () => { q.useLogo = useLogoCb.checked; rerender(); updateQrPreviewOnly(false); };

    const pickLogoBtn = containerEl.querySelector('#qrPickLogoBtn');
    const logoInp = containerEl.querySelector('#qrLogoFileInput');
    if (pickLogoBtn && logoInp) {
      pickLogoBtn.onclick = () => logoInp.click();
      logoInp.onchange = async () => {
        const f = logoInp.files && logoInp.files[0];
        if (!f) return;
        const loaded = await loadFileAsOriginalImage(f);
        q.customLogoUrl = loaded.dataUrl;
        rerender();
        updateQrPreviewOnly(false);
      };
    }
    const resetLogoBtn = containerEl.querySelector('#qrResetLogoBtn');
    if (resetLogoBtn) resetLogoBtn.onclick = () => { q.customLogoUrl = ''; rerender(); updateQrPreviewOnly(false); };

    const buildBtn = containerEl.querySelector('#qrBuildBtn');
    if (buildBtn) {
      buildBtn.onclick = async () => {
        await updateQrPreviewOnly(true);
        if (q.cardPngUrl) hostCallbacks.showToast('Đã tạo mã QR sắc nét!', 'success', 1800);
      };
    }

    const dlBtn = containerEl.querySelector('#qrDownloadPngBtn');
    if (dlBtn) {
      dlBtn.onclick = async () => {
        if (!q.cardPngUrl) await updateQrPreviewOnly(true);
        if (!q.cardPngUrl) return;
        const titlePart = q.title.trim() ? ` - ${q.title.trim().slice(0, 45)}` : '';
        const fname = safeDownloadFilename(`Mã QR${titlePart} ${buildTodayFileSuffix()}`, 'png');
        triggerDataUrlDownload(q.cardPngUrl, fname);
        hostCallbacks.showToast(`Đã tải "${fname}" chất lượng gốc!`, 'success', 2400);
      };
    }

    if (getActiveQrPayload() && !q.cardPngUrl) {
      updateQrPreviewOnly(false);
    }
  }

  function init(callbacks = {}) {
    hostCallbacks = { ...hostCallbacks, ...callbacks };
  }

  return {
    init,
    renderWorkspace,
    openZoomedA4Preview,
    getActiveSubTab: () => extState.subTab,
    generateQrMatrix
  };
})();
