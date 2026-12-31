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

  // ==================== CRISP INLINE SVG ICONS ====================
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
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    cert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="5.5"/><path d="M8.5 13.2 7 22l5-2.8L17 22l-1.5-8.8"/></svg>'
  };

  // ==================== MODULE STATE ====================
  const extState = {
    subTab: 'cccd', // 'cccd' | 'diploma' | 'qr'
    cccd: {
      front: null,
      back: null,
      cornerRadiusMm: CCCD_TPL.defaultRadiusMm,
      showBorder: true,
      sharpen: true,
      magicEnhance: false,
      autoOrient: true
    },
    diploma: {
      item: null,
      fitMode: 'balanced',
      showBorder: true,
      sharpen: true,
      magicEnhance: true,
      autoOrient: true
    },
    qr: {
      mode: 'link', // 'link' | 'text'
      linkValue: '',
      textValue: '',
      title: '',
      subtitle: '',
      fgColor: '#0f172a',
      ecl: 'H',
      useLogo: false,
      customLogoUrl: '',
      cardPngUrl: '',
      encodedPayload: '',
      qrVersion: 0,
      historySearch: '',
      historyFilter: 'all' // 'all' | 'link' | 'text'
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
    getAdminLogo: () => './assets/icon.svg',
    playUploadAnimation: async () => {},
    showConfirmDelete: (msg, onOk) => { if (typeof onOk === 'function') onOk(); },
    getQrHistory: () => [],
    saveQrHistoryItem: async () => null,
    deleteQrHistoryItem: async () => {},
    isAdmin: () => false,
    getUsersBasic: () => [],
    getCertHistory: () => [],
    saveCertHistoryItem: async () => null,
    deleteCertHistoryItem: async () => {},
    getCertAssets: () => ({}),
    saveCertUnitAssets: async () => {},
    getPositionsConfig: () => ({}),
    openPositionsSettings: () => {}
  };

  let lastContainerEl = null;

  function U() { return window.AppUtils; }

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
      if (deg === 0) return resolve({ img, natW: w, natH: h });
      const c = document.createElement('canvas');
      if (deg === 90 || deg === 270) { c.width = h; c.height = w; }
      else { c.width = w; c.height = h; }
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

  // ==================== 2. MULTI-CANDIDATE + 4-LINE IRLS FITTING + ANTI-CUT-IN DETECTOR (V3.8.2) ====================
  function orderQuadCorners(pts) {
    const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
    const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
    const sorted = [...pts].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    let tlIdx = 0, minSum = Infinity;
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
          if (a > curA + 0.5) { curA = a; bestK = cand; improved = true; }
        }
        idxs[slot] = bestK;
      }
      if (!improved) break;
    }
    return orderQuadCorners(idxs.map((k) => hull[k]));
  }

  function intersectLines(l1, l2) {
    const det = l1.a * l2.b - l2.a * l1.b;
    if (Math.abs(det) < 1e-8) return null;
    return {
      x: (l1.b * l2.c - l2.b * l1.c) / det,
      y: (l1.c * l2.a - l2.c * l1.a) / det
    };
  }

  // Khớp đường thẳng mạnh mẽ bằng 3 vòng IRLS PCA (chống nhiễu bo góc & bóng đổ)
  function fitRobustLine(pts) {
    const n = pts.length;
    if (n < 3) return null;
    const weights = new Float64Array(n);
    weights.fill(1);
    let a = 0, b = 1, c = 0;
    for (let iter = 0; iter < 3; iter++) {
      let wsum = 0, mx = 0, my = 0;
      for (let i = 0; i < n; i++) {
        const wi = weights[i];
        wsum += wi; mx += wi * pts[i].x; my += wi * pts[i].y;
      }
      if (wsum < 1e-6) return null;
      mx /= wsum; my /= wsum;
      let sxx = 0, syy = 0, sxy = 0;
      for (let i = 0; i < n; i++) {
        const wi = weights[i];
        const dx = pts[i].x - mx, dy = pts[i].y - my;
        sxx += wi * dx * dx; syy += wi * dy * dy; sxy += wi * dx * dy;
      }
      const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy) + Math.PI * 0.5;
      a = Math.cos(theta);
      b = Math.sin(theta);
      c = -(a * mx + b * my);
      for (let i = 0; i < n; i++) {
        const dist = Math.abs(a * pts[i].x + b * pts[i].y + c);
        weights[i] = 1 / (1 + (dist / 2.5) * (dist / 2.5));
      }
    }
    return { a, b, c };
  }

  // Bỏ vùng 14% gần góc bo tròn -> khớp thẳng 4 cạnh -> giao 4 đường thẳng tìm chính xác 4 góc vuông ảo của CCCD!
  function refineQuadBy4EdgeLines(quad, boundaryPts, w, h) {
    const sidePts = [[], [], [], []];
    const sides = [];
    for (let i = 0; i < 4; i++) {
      const p0 = quad[i], p1 = quad[(i + 1) % 4];
      const vx = p1.x - p0.x, vy = p1.y - p0.y;
      const L = Math.max(1, Math.hypot(vx, vy));
      sides.push({ p0, vx, vy, L, L2: L * L });
    }
    const maxDist = Math.max(4, Math.min(w, h) * 0.036);
    for (let bi = 0; bi < boundaryPts.length; bi++) {
      const pt = boundaryPts[bi];
      let bestS = -1, bestD = maxDist;
      for (let si = 0; si < 4; si++) {
        const s = sides[si];
        const t = ((pt.x - s.p0.x) * s.vx + (pt.y - s.p0.y) * s.vy) / s.L2;
        if (t < 0.14 || t > 0.86) continue; // Tránh góc bo tròn của thẻ CCCD kéo cạnh vào trong!
        const projX = s.p0.x + t * s.vx;
        const projY = s.p0.y + t * s.vy;
        const d = Math.hypot(pt.x - projX, pt.y - projY);
        if (d < bestD) { bestD = d; bestS = si; }
      }
      if (bestS >= 0) sidePts[bestS].push(pt);
    }

    const lines = [];
    for (let si = 0; si < 4; si++) {
      let ln = null;
      if (sidePts[si].length >= 8) {
        ln = fitRobustLine(sidePts[si]);
      } else {
        const s = sides[si];
        const a = -s.vy / s.L, b = s.vx / s.L;
        ln = { a, b, c: -(a * s.p0.x + b * s.p0.y) };
      }
      if (!ln) return quad;
      lines.push(ln);
    }

    const refined = [];
    for (let i = 0; i < 4; i++) {
      const pt = intersectLines(lines[(i + 3) % 4], lines[i]);
      if (!pt) return quad;
      if (pt.x < -w * 0.05 || pt.x > w * 1.05 || pt.y < -h * 0.05 || pt.y > h * 1.05) return quad;
      refined.push({
        x: Math.max(0, Math.min(w - 1, pt.x)),
        y: Math.max(0, Math.min(h - 1, pt.y))
      });
    }
    return orderQuadCorners(refined);
  }

  function morphDilate1D(src, w, h, radius) {
    const tmp = new Uint8Array(w * h);
    const dst = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let count = 0;
      const rEnd = Math.min(w - 1, radius);
      for (let x = 0; x <= rEnd; x++) count += src[row + x];
      for (let x = 0; x < w; x++) {
        tmp[row + x] = count > 0 ? 1 : 0;
        const rx = x - radius, ax = x + radius + 1;
        if (rx >= 0) count -= src[row + rx];
        if (ax < w) count += src[row + ax];
      }
    }
    for (let x = 0; x < w; x++) {
      let count = 0;
      const rEnd = Math.min(h - 1, radius);
      for (let y = 0; y <= rEnd; y++) count += tmp[y * w + x];
      for (let y = 0; y < h; y++) {
        dst[y * w + x] = count > 0 ? 1 : 0;
        const ry = y - radius, ay = y + radius + 1;
        if (ry >= 0) count -= tmp[ry * w + x];
        if (ay < h) count += tmp[ay * w + x];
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

  function extractQuadFromFgMask(fgBin, w, h, isCard) {
    const bgMark = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const pushBg = (x, y) => {
      const idx = y * w + x;
      if (fgBin[idx] === 0 && bgMark[idx] === 0) { bgMark[idx] = 1; q[qt++] = idx; }
    };
    for (let x = 0; x < w; x++) { pushBg(x, 0); pushBg(x, h - 1); }
    for (let y = 0; y < h; y++) { pushBg(0, y); pushBg(w - 1, y); }
    while (qh < qt) {
      const cur = q[qh++];
      const cx = cur % w, cy = (cur - cx) / w;
      if (cx > 0) pushBg(cx - 1, cy);
      if (cx < w - 1) pushBg(cx + 1, cy);
      if (cy > 0) pushBg(cx, cy - 1);
      if (cy < h - 1) pushBg(cx, cy + 1);
    }

    const solid = new Uint8Array(w * h);
    let solidCnt = 0;
    for (let i = 0; i < w * h; i++) {
      if (bgMark[i] === 0) { solid[i] = 1; solidCnt++; }
    }
    if (solidCnt / (w * h) > 0.965) {
      return [{ x: 0, y: 0 }, { x: w - 1, y: 0 }, { x: w - 1, y: h - 1 }, { x: 0, y: h - 1 }];
    }

    const compId = new Int32Array(w * h);
    const compAreas = [0];
    let curComp = 0;
    const bfsQ = new Int32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (!solid[i] || compId[i]) continue;
      curComp++;
      let cnt = 0, bh = 0, bt = 0;
      compId[i] = curComp;
      bfsQ[bt++] = i;
      while (bh < bt) {
        const p = bfsQ[bh++];
        cnt++;
        const px = p % w, py = (p - px) / w;
        if (px > 0 && solid[p - 1] && !compId[p - 1]) { compId[p - 1] = curComp; bfsQ[bt++] = p - 1; }
        if (px < w - 1 && solid[p + 1] && !compId[p + 1]) { compId[p + 1] = curComp; bfsQ[bt++] = p + 1; }
        if (py > 0 && solid[p - w] && !compId[p - w]) { compId[p - w] = curComp; bfsQ[bt++] = p - w; }
        if (py < h - 1 && solid[p + w] && !compId[p + w]) { compId[p + w] = curComp; bfsQ[bt++] = p + w; }
      }
      compAreas.push(cnt);
    }
    if (curComp === 0) return null;

    let maxArea = 0, maxComp = 1;
    for (let k = 1; k <= curComp; k++) {
      if (compAreas[k] > maxArea) { maxArea = compAreas[k]; maxComp = k; }
    }
    if (maxArea < w * h * 0.18) return null;

    const keepSet = new Set([maxComp]);
    if (!isCard) {
      for (let k = 1; k <= curComp; k++) {
        if (k !== maxComp && compAreas[k] >= maxArea * 0.22 && compAreas[k] >= w * h * 0.05) {
          keepSet.add(k);
        }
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
    if (boundary.length < 20) return null;
    const hull = computeConvexHull(boundary);
    const roughQuad = findBestQuadFromHull(hull);
    if (!roughQuad) return null;
    return refineQuadBy4EdgeLines(roughQuad, boundary, w, h);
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

    // 1. Làm mượt nhẹ 3x3 khử nhiễu hạt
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

    // 2. Độ lớn biên Sobel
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

    const cp = Math.max(4, Math.round(Math.min(w, h) * 0.04));
    const samplePatchStats = (x0, y0, x1, y1) => {
      const rs = [], gs = [], bs = [];
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * w + x) * 3;
          rs.push(rgb[i]); gs.push(rgb[i + 1]); bs.push(rgb[i + 2]);
        }
      }
      const stat = (arr) => {
        arr.sort((a, b) => a - b);
        const med = arr[Math.floor(arr.length / 2)] || 245;
        let mean = 0;
        for (let i = 0; i < arr.length; i++) mean += arr[i];
        mean /= Math.max(1, arr.length);
        let v = 0;
        for (let i = 0; i < arr.length; i++) v += (arr[i] - mean) * (arr[i] - mean);
        return { med, std: Math.sqrt(v / Math.max(1, arr.length)) };
      };
      const sr = stat(rs), sg = stat(gs), sb = stat(bs);
      return { med: [sr.med, sg.med, sb.med], std: (sr.std + sg.std + sb.std) / 3 };
    };

    const cornerStats = [
      samplePatchStats(0, 0, cp, cp),
      samplePatchStats(w - cp, 0, w, cp),
      samplePatchStats(w - cp, h - cp, w, h),
      samplePatchStats(0, h - cp, cp, h)
    ];

    // Mật độ biên trên 4 dải biên ngoài cùng (phát hiện ảnh đã cắt sát sẵn!)
    let borderHighEdge = 0, borderTotal = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (x < cp || x >= w - cp || y < cp || y >= h - cp) {
          borderTotal++;
          if (grad[y * w + x] > 45) borderHighEdge++;
        }
      }
    }
    const borderEdgeRatio = borderHighEdge / Math.max(1, borderTotal);

    const candidates = [];

    // === ỨNG VIÊN A: Flood-fill bảo thủ từ 4 góc ảnh (dừng CỨNG tại mọi biên > 26 -> không bao giờ tràn vào cắt mất chữ CCCD!) ===
    const bgFlood = new Uint8Array(w * h);
    const seedPts = [[0, 0], [w - 1, 0], [w - 1, h - 1], [0, h - 1]];
    const bfsQueue = new Int32Array(w * h);
    for (let ci = 0; ci < 4; ci++) {
      if (cornerStats[ci].std > 28) continue;
      const ref = cornerStats[ci].med;
      const cTol = Math.max(16, Math.min(42, cornerStats[ci].std * 2.2 + 12));
      const gStop = 26;
      const visited = new Uint8Array(w * h);
      const sx = seedPts[ci][0], sy = seedPts[ci][1];
      const sIdx = sy * w + sx;
      visited[sIdx] = 1;
      let qh = 0, qt = 0;
      bfsQueue[qt++] = sIdx;
      while (qh < qt) {
        const cur = bfsQueue[qh++];
        bgFlood[cur] = 1;
        const cx = cur % w, cy = (cur - cx) / w;
        const tryNb = (nx, ny) => {
          const ni = ny * w + nx;
          if (visited[ni] || grad[ni] > gStop) return;
          const d = Math.hypot(rgb[ni * 3] - ref[0], rgb[ni * 3 + 1] - ref[1], rgb[ni * 3 + 2] - ref[2]);
          if (d <= cTol) { visited[ni] = 1; bfsQueue[qt++] = ni; }
        };
        if (cx > 0) tryNb(cx - 1, cy);
        if (cx < w - 1) tryNb(cx + 1, cy);
        if (cy > 0) tryNb(cx, cy - 1);
        if (cy < h - 1) tryNb(cx, cy + 1);
      }
    }
    let fgA = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) fgA[i] = bgFlood[i] ? 0 : 1;
    fgA = morphClose(fgA, w, h, 4);
    const qa = extractQuadFromFgMask(fgA, w, h, isCard);
    if (qa) candidates.push({ q: qa, name: 'corner_flood' });

    // === ỨNG VIÊN B: Nội suy nền 4 cạnh chống bóng đổ + đóng hình thái học (rất mạnh với bằng đại học 2 trang & bàn gỗ) ===
    const pad = Math.max(3, Math.round(Math.min(w, h) * 0.025));
    const topM = samplePatchStats(0, 0, w, pad).med;
    const botM = samplePatchStats(0, h - pad, w, h).med;
    const leftM = samplePatchStats(0, 0, pad, h).med;
    const rightM = samplePatchStats(w - pad, 0, w, h).med;
    const cdiff = new Float32Array(w * h);
    const bDiffs = [], bGrads = [];
    const wDen = Math.max(1, w - 1), hDen = Math.max(1, h - 1);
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
        cdiff[i] = d;
        if (x < pad || x >= w - pad || y < pad || y >= h - pad) {
          bDiffs.push(d);
          bGrads.push(grad[i]);
        }
      }
    }
    bDiffs.sort((a, b) => a - b);
    bGrads.sort((a, b) => a - b);
    const bp85 = bDiffs[Math.floor(bDiffs.length * 0.85)] || 18;
    const ep85 = bGrads[Math.floor(bGrads.length * 0.85)] || 22;
    const thrC = Math.max(16, Math.min(52, bp85 * 1.4 + 10));
    const thrE = Math.max(30, Math.min(95, ep85 * 1.7 + 20));
    let fgB = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) fgB[i] = (cdiff[i] > thrC || grad[i] > thrE) ? 1 : 0;
    fgB = morphClose(fgB, w, h, isCard ? 6 : 8);
    fgB = morphOpen(fgB, w, h, 2);
    const qb = extractQuadFromFgMask(fgB, w, h, isCard);
    if (qb) candidates.push({ q: qb, name: 'edge_interp' });

    // === ỨNG VIÊN C: Bao lồi thuần biên mạnh (bắt chuẩn CCCD chụp trên nền giấy trắng tinh hoặc bàn tối có bóng!) ===
    const sampledGrads = [];
    for (let i = 0; i < grad.length; i += 4) sampledGrads.push(grad[i]);
    sampledGrads.sort((a, b) => a - b);
    const gThr = Math.max(24, sampledGrads[Math.floor(sampledGrads.length * 0.86)] || 36);
    let fgC = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) fgC[i] = grad[i] > gThr ? 1 : 0;
    fgC = morphClose(fgC, w, h, 7);
    const qc = extractQuadFromFgMask(fgC, w, h, isCard);
    if (qc) candidates.push({ q: qc, name: 'grad_envelope' });

    // === ỨNG VIÊN D: Toàn khung ảnh (bảo vệ ảnh đã cắt sát sẵn không bị cắt lẹm!) ===
    const fullQ = [{ x: 0, y: 0 }, { x: w - 1, y: 0 }, { x: w - 1, y: h - 1 }, { x: 0, y: h - 1 }];
    candidates.push({ q: fullQ, name: 'full_frame' });

    // === CHẤM ĐIỂM ĐA TIÊU CHÍ + BẢO VỆ ANTI-CUT-IN (TUYỆT ĐỐI KHÔNG CẮT VÀO CHỮ/ẢNH BÊN TRONG THẺ) ===
    const detailPts = [];
    for (let y = 2; y < h - 2; y += 2) {
      const row = y * w;
      for (let x = 2; x < w - 2; x += 2) {
        if (grad[row + x] > 65) detailPts.push({ x, y });
      }
    }
    const totalDetail = Math.max(1, detailPts.length);
    const targetAR = isCard ? 1.586 : 1.531;

    const pointInConvexQuad = (px, py, q) => {
      let sign = 0;
      for (let i = 0; i < 4; i++) {
        const a = q[i], b = q[(i + 1) % 4];
        const cr = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
        if (Math.abs(cr) < 1e-6) continue;
        const s = cr > 0 ? 1 : -1;
        if (sign === 0) sign = s;
        else if (sign !== s) return false;
      }
      return true;
    };

    const scoreCandidate = (q, name) => {
      const area = quadArea(q);
      const areaRatio = area / (w * h);
      if (areaRatio < 0.22) return -1e6;

      for (let i = 0; i < 4; i++) {
        const prev = q[(i + 3) % 4], cur = q[i], next = q[(i + 1) % 4];
        const v1x = prev.x - cur.x, v1y = prev.y - cur.y;
        const v2x = next.x - cur.x, v2y = next.y - cur.y;
        const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
        if (l1 < Math.min(w, h) * 0.2 || l2 < Math.min(w, h) * 0.2) return -1e6;
        if (Math.abs((v1x * v2x + v1y * v2y) / (l1 * l2)) > 0.65) return -1e6;
      }

      const wAvg = 0.5 * (Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y) + Math.hypot(q[2].x - q[3].x, q[2].y - q[3].y));
      const hAvg = 0.5 * (Math.hypot(q[3].x - q[0].x, q[3].y - q[0].y) + Math.hypot(q[2].x - q[1].x, q[2].y - q[1].y));
      const ar = Math.max(wAvg, hAvg) / Math.max(1, Math.min(wAvg, hAvg));
      const arErr = Math.abs(ar - targetAR) / targetAR;
      if (isCard && (ar < 1.28 || ar > 1.92)) return -1e5;

      // Đếm tỷ lệ chữ/chi tiết nằm TRONG khung (chặn cắt vào nội dung thẻ!)
      let insideCnt = 0;
      for (let i = 0; i < detailPts.length; i++) {
        if (pointInConvexQuad(detailPts[i].x, detailPts[i].y, q)) insideCnt++;
      }
      const insideDetail = insideCnt / totalDetail;
      const cutInPenalty = Math.max(0, 0.90 - insideDetail) * 18.0;

      // Mức độ trùng khớp với viền cạnh thật trên 4 cạnh
      let edgeScore = 0;
      if (name !== 'full_frame') {
        let hits = 0, samples = 0;
        for (let i = 0; i < 4; i++) {
          const p0 = q[i], p1 = q[(i + 1) % 4];
          for (let s = 0; s < 28; s++) {
            const t = 0.12 + (s / 27) * 0.76;
            const px = Math.round(p0.x + t * (p1.x - p0.x));
            const py = Math.round(p0.y + t * (p1.y - p0.y));
            let gmax = 0;
            const x0 = Math.max(0, px - 2), x1 = Math.min(w - 1, px + 2);
            const y0 = Math.max(0, py - 2), y1 = Math.min(h - 1, py + 2);
            for (let yy = y0; yy <= y1; yy++) {
              const row = yy * w;
              for (let xx = x0; xx <= x1; xx++) {
                if (grad[row + xx] > gmax) gmax = grad[row + xx];
              }
            }
            hits += Math.min(1, gmax / 65);
            samples++;
          }
        }
        edgeScore = hits / Math.max(1, samples);
      } else {
        edgeScore = borderEdgeRatio > 0.04 ? 0.42 : 0.15;
      }

      return edgeScore * 4.5 + insideDetail * 4.0 - arErr * 4.5 - cutInPenalty + (name === 'corner_flood' ? 0.35 : 0);
    };

    let bestQ = fullQ, bestScore = -1e9;
    candidates.forEach((cand) => {
      const sc = scoreCandidate(cand.q, cand.name);
      if (sc > bestScore) { bestScore = sc; bestQ = cand.q; }
    });

    // KHÔNG co vào trong đối với CCCD để không bao giờ cắt phạm chữ sát mép!
    return bestQ.map((p) => ({
      x: Math.max(0, Math.min(1, p.x / (w - 1))),
      y: Math.max(0, Math.min(1, p.y / (h - 1)))
    }));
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
        for (let x = sx0; x < sx1; x++) { sum += mask[row + x]; cnt++; }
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
    let curImg = img, curW = natW, curH = natH;
    const notes = [];

    let corners = detectDocumentCorners(curImg, isCard);
    const est = estimateNaturalQuadSize(curW, curH, corners);
    if (est.avgH > est.avgW * 1.08) {
      const rot90 = await rotateImageDegrees(curImg, 90);
      curImg = rot90.img; curW = rot90.natW; curH = rot90.natH;
      corners = detectDocumentCorners(curImg, isCard);
      notes.push('Đã tự xoay ngang 90°');
    }

    const probeCanvas = dewarpPerspectiveToCanvas(curImg, corners, 320, 208, { sharpen: false, magicEnhance: false });
    if (detectUpsideDownOnDewarpedCanvas(probeCanvas, kind)) {
      const rot180 = await rotateImageDegrees(curImg, 180);
      curImg = rot180.img; curW = rot180.natW; curH = rot180.natH;
      corners = orderQuadCorners(corners.map((p) => ({ x: 1 - p.x, y: 1 - p.y })));
      notes.push('Đã tự lật thẳng ảnh ngược 180°');
    }

    return { img: curImg, natW: curW, natH: curH, corners, autoOrientationNote: notes.join(' • ') };
  }

  // ==================== 4. HOMOGRAPHY DEWARP + CAMSCANNER MAGIC ENHANCE ====================
  function solveInverseHomography(dstW, dstH, srcPts) {
    const dstPts = [{ x: 0, y: 0 }, { x: dstW, y: 0 }, { x: dstW, y: dstH }, { x: 0, y: dstH }];
    const A = [], B = [];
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

  function applyCamScannerMagicEnhance(canvas) {
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    const lw = 48, lh = Math.max(24, Math.round(48 * (h / Math.max(1, w))));
    const lowC = document.createElement('canvas');
    lowC.width = lw;
    lowC.height = lh;
    lowC.getContext('2d').drawImage(canvas, 0, 0, lw, lh);
    const ld = lowC.getContext('2d').getImageData(0, 0, lw, lh).data;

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

    const maxSrcDim = options.forPreview ? Math.max(targetW * 1.4, targetH * 1.4, 1200) : Math.max(natW, natH);
    const srcScale = Math.min(1, maxSrcDim / Math.max(natW, natH));
    const sw = Math.max(32, Math.round(natW * srcScale));
    const sh = Math.max(32, Math.round(natH * srcScale));

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = sw;
    srcCanvas.height = sh;
    srcCanvas.getContext('2d').drawImage(img, 0, 0, sw, sh);
    const srcData = srcCanvas.getContext('2d').getImageData(0, 0, sw, sh).data;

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
    const maxX = sw - 1, maxY = sh - 1;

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
        const x0 = sx | 0, y0 = sy | 0;
        const x1 = x0 < maxX ? x0 + 1 : maxX;
        const y1 = y0 < maxY ? y0 + 1 : maxY;
        const fx = sx - x0, fy = sy - y0;
        const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;

        const i00 = (y0 * sw + x0) * 4, i10 = (y0 * sw + x1) * 4;
        const i01 = (y1 * sw + x0) * 4, i11 = (y1 * sw + x1) * 4;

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

  // ==================== 6. DỰNG ẢNH XEM TRƯỚC NHANH & XUẤT FULL CHẤT LƯỢNG GỐC ====================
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

  async function ingestCccdFile(side, file, playAnim = true) {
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
    if (playAnim && typeof hostCallbacks.playUploadAnimation === 'function') {
      await hostCallbacks.playUploadAnimation(
        extState.cccd[side].previewUrl || loaded.dataUrl,
        file.name,
        1,
        `Tải & cắt viền ${side === 'front' ? 'Mặt trước' : 'Mặt sau'} CCCD thành công`
      );
    }
    return extState.cccd[side];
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
      if (outH > maxH) { outH = maxH; outW = Math.round(outH * finalRatio); }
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
    if (typeof hostCallbacks.playUploadAnimation === 'function') {
      await hostCallbacks.playUploadAnimation(
        extState.diploma.item.previewUrl || loaded.dataUrl,
        file.name,
        1,
        'Tải & nắn phẳng văn bằng thành công'
      );
    }
  }

  function computeDiplomaPlacementMm(wPx, hPx) {
    if (!wPx || !hPx || extState.diploma.fitMode === 'fill') {
      return { x: DIPLOMA_TPL.boxX, y: DIPLOMA_TPL.boxY, w: DIPLOMA_TPL.boxW, h: DIPLOMA_TPL.boxH };
    }
    const imgRatio = wPx / hPx;
    const boxRatio = DIPLOMA_TPL.boxW / DIPLOMA_TPL.boxH;
    let drawW, drawH;
    if (imgRatio >= boxRatio) { drawW = DIPLOMA_TPL.boxW; drawH = drawW / imgRatio; }
    else { drawH = DIPLOMA_TPL.boxH; drawW = drawH * imgRatio; }
    return {
      x: DIPLOMA_TPL.boxX + (DIPLOMA_TPL.boxW - drawW) / 2,
      y: DIPLOMA_TPL.boxY + (DIPLOMA_TPL.boxH - drawH) / 2,
      w: drawW,
      h: drawH
    };
  }

  // ==================== 7. XUẤT PDF / PNG CHẤT LƯỢNG GỐC ====================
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
          if (hiCvs) pdf.addImage(hiCvs.toDataURL('image/png'), 'PNG', CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, undefined, 'NONE');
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
    if (!extState.cccd.front && !extState.cccd.back) throw new Error('Vui lòng tải lên ít nhất 1 ảnh CCCD.');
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

      const x = mmToPx(CCCD_TPL.boxX), w = mmToPx(CCCD_TPL.boxW), h = mmToPx(CCCD_TPL.boxH);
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

  // ==================== 8. POPUP ZOOM PHÓNG TO BIỂU MẪU ====================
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
        title: 'Xem phóng to Biểu mẫu A4 xuất CCCD (Chạm +/- hoặc 2 ngón để zoom)',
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
        title: 'Xem phóng to Biểu mẫu Văn bằng / Chứng chỉ A4 ngang',
        htmlPages: html,
        tabId: null,
        interactive: false
      });
    } else if (mode === 'cert') {
      if (window.CertificateBuilder && typeof window.CertificateBuilder.openZoomedCertPreview === 'function') {
        window.CertificateBuilder.openZoomedCertPreview();
      }
    } else if (mode === 'qr' && extState.qr.cardPngUrl) {
      hostCallbacks.openModal({
        title: 'Xem phóng to Mã QR (1600px sắc nét)',
        size: 'modal-md',
        bodyHtml: `<div style="text-align:center;"><img src="${extState.qr.cardPngUrl}" style="max-width:100%;max-height:74vh;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,0.2);" /></div>`,
        footerHtml: `<button type="button" class="btn btn-sm btn-glass" data-close-modal>Đóng</button>`
      });
    }
  }

  // ==================== 9. VẼ MÃ QR PNG CHẤT LƯỢNG GỐC (LINK & VĂN BẢN) ====================
  function getActiveQrPayload() {
    const q = extState.qr;
    if (q.mode === 'text') return (q.textValue || '').trim();
    return (q.linkValue || '').trim();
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

  async function renderQrCardPngFromParams(params) {
    const payload = String(params.payload || '').trim();
    if (!payload) return { url: '', version: 0 };

    const effectiveEcl = params.useLogo ? 'H' : (params.ecl || 'H');
    const qrObj = generateQrMatrix(payload, effectiveEcl);

    const cardW = 1600;
    const padX = 110, padTop = 95, padBot = 95;
    const maxTextW = cardW - padX * 2;
    const fontFamily = '"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

    const mCtx = document.createElement('canvas').getContext('2d');
    const titleText = (params.title || '').trim();
    const subText = (params.subtitle || '').trim();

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
      ctx.fillStyle = params.fgColor || '#0f172a';
      ctx.font = `700 60px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      titleLines.forEach((line, idx) => ctx.fillText(line, cardW / 2, padTop + idx * titleLineH));
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX, qrY, qrDrawSize, qrDrawSize);

    ctx.fillStyle = params.fgColor || '#0f172a';
    for (let r = 0; r < qrObj.size; r++) {
      for (let c = 0; c < qrObj.size; c++) {
        if (qrObj.modules[r][c]) {
          ctx.fillRect(qrX + (c + quietZone) * modPx, qrY + (r + quietZone) * modPx, modPx, modPx);
        }
      }
    }

    if (params.useLogo) {
      const logoSrc = params.customLogoUrl || hostCallbacks.getAdminLogo() || './assets/icon.svg';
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

    return { url: canvas.toDataURL('image/png'), version: qrObj.version };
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
    const res = await renderQrCardPngFromParams({
      payload,
      title: q.title,
      subtitle: q.subtitle,
      fgColor: q.fgColor,
      ecl: q.ecl,
      useLogo: q.useLogo,
      customLogoUrl: q.customLogoUrl
    });
    q.encodedPayload = payload;
    q.qrVersion = res.version;
    q.cardPngUrl = res.url;
    return q.cardPngUrl;
  }

  // ==================== 10. BỘ KÉO CHỈNH 4 GÓC SIÊU MƯỢT 60FPS ====================
  function mountSmoothCornerEditor(canvasEl, itemObj, onCornersCommitted) {
    if (!canvasEl || !itemObj || !itemObj.img) return null;
    const ctx = canvasEl.getContext('2d');
    const img = itemObj.img;
    const natW = itemObj.natW, natH = itemObj.natH;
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

    const displayBuf = document.createElement('canvas');
    displayBuf.width = canvasEl.width;
    displayBuf.height = canvasEl.height;
    displayBuf.getContext('2d').drawImage(img, 0, 0, displayBuf.width, displayBuf.height);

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

      ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
      for (let i = 0; i < 4; i++) {
        const a = pts[i], b = pts[(i + 1) % 4];
        ctx.beginPath();
        ctx.arc((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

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

      if (dragIdx >= 0) {
        const pNorm = itemObj.corners[dragIdx];
        const loupeR = 44, margin = 10;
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
        ctx.drawImage(loupeBuf, srcCx - srcSpan / 2, srcCy - srcSpan / 2, srcSpan, srcSpan, lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2);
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
          slot.img = rot.img; slot.natW = rot.natW; slot.natH = rot.natH;
          slot.corners = deg === 180
            ? orderQuadCorners(slot.corners.map((p) => ({ x: 1 - p.x, y: 1 - p.y })))
            : detectDocumentCorners(slot.img, true);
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

  // ==================== 11. RENDER SPLIT WORKSPACE + LỊCH SỬ MÃ QR THEO TÀI KHOẢN ====================
  function renderCccdLeftControls() {
    const c = extState.cccd;
    return `
      <div class="ext-section-note">
        Tải lên <strong>2 ảnh Mặt trước &amp; Mặt sau CCCD</strong> (đúng 2 mặt trên 1 tờ A4). Bộ nhận diện 4 cạnh thế hệ mới khớp chính xác mép thẻ mà <strong>không cắt phạm chữ bên trong</strong>, tự xoay đúng chiều, bo cong mềm 4 góc và xuất <strong>PDF</strong> chất lượng gốc.
      </div>

      <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm btn-primary" id="cccdPickBothBtn">${ICO.upload} Chọn nhanh 2 ảnh (Trước &amp; Sau)</button>
        <input type="file" id="cccdPickBothInput" accept="image/*,.pdf" multiple class="hidden" />
        ${(c.front || c.back) ? `<button type="button" class="btn btn-sm btn-glass" id="cccdSwapBtn">⇅ Đổi Trước ↔ Sau</button><button type="button" class="btn btn-sm btn-danger" id="cccdClearAllBtn">${ICO.trash} Xoá làm mới</button>` : ''}
      </div>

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
        Tạo mã QR trực tiếp tại trình duyệt — <strong>0% quảng cáo, dùng vĩnh viễn</strong>, hỗ trợ Link và Văn bản tiếng Việt, tự động lưu lịch sử theo từng tài khoản khi bấm <strong>Tạo / Cập nhật QR</strong> và tải <strong>PNG 1600px</strong> sắc nét.
      </div>

      <div class="field-group">
        <label class="field-label">1. Chọn nguồn tạo mã QR</label>
        <div class="seg-control" id="qrModeSeg" style="width:100%;display:grid;grid-template-columns:repeat(2,1fr);">
          <button type="button" class="seg-btn ${q.mode === 'link' ? 'active' : ''}" data-qrmode="link">🔗 Từ Link</button>
          <button type="button" class="seg-btn ${q.mode === 'text' ? 'active' : ''}" data-qrmode="text">📝 Từ Văn bản</button>
        </div>
      </div>

      ${q.mode === 'link' ? `
        <div class="field-group">
          <label class="field-label">Đường dẫn (Link khoá học, Google Form, Google Drive ảnh/tài liệu...)</label>
          <input class="input-ctl" id="qrLinkInput" type="url" placeholder="https://docs.google.com/forms/..." value="${U().escapeHtml(q.linkValue)}" />
          <div class="field-hint" style="margin-top:4px;">Mã hoá thẳng đường link gốc — quét mở trực tiếp không qua trung gian quảng cáo.</div>
        </div>
      ` : `
        <div class="field-group">
          <label class="field-label">Nội dung văn bản (Hỗ trợ đầy đủ tiếng Việt có dấu)</label>
          <textarea class="textarea-ctl" id="qrTextInput" rows="4" placeholder="Nhập thông tin lớp học, lịch trình, mật khẩu Wi-Fi, hướng dẫn...">${U().escapeHtml(q.textValue)}</textarea>
          <div class="field-hint" style="margin-top:4px;">Điện thoại quét sẽ đọc thẳng đoạn văn bản này kể cả khi ngoại tuyến.</div>
        </div>
      `}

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
            <button type="button" class="btn btn-xs btn-glass" id="qrPickLogoBtn">${ICO.upload} Chọn logo riêng</button>
            <input type="file" id="qrLogoFileInput" accept="image/*" class="hidden" />
            ${q.customLogoUrl ? `<button type="button" class="btn btn-xs btn-glass" id="qrResetLogoBtn">Mặc định</button>` : ''}
          ` : ''}
        </div>
      </div>

      <div class="ext-export-bar">
        <button type="button" class="btn btn-glass ext-mob-zoom-btn" id="extMobZoomBtn">${ICO.eye} Xem QR</button>
        <button type="button" class="btn btn-primary" id="qrBuildBtn">💾 Tạo / Cập nhật QR &amp; Lưu lịch sử</button>
        <button type="button" class="btn btn-success" id="qrDownloadPngBtn" ${!q.cardPngUrl ? 'disabled' : ''}>${ICO.download} Tải PNG gốc</button>
      </div>
    `;
  }

  function renderQrHistorySectionHtml() {
    const q = extState.qr;
    const allItems = (hostCallbacks.getQrHistory ? hostCallbacks.getQrHistory() : [])
      .filter((it) => it && (it.mode === 'link' || it.mode === 'text'));
    const normQ = U().normalizeText(q.historySearch || '').trim();
    const filtered = allItems.filter((it) => {
      if (q.historyFilter !== 'all' && it.mode !== q.historyFilter) return false;
      if (!normQ) return true;
      return U().normalizeText(`${it.title || ''} ${it.subtitle || ''} ${it.payload || ''}`).includes(normQ);
    });

    return `
      <div class="history-search-row">
        <h3 class="card-title" style="font-size:15.5px;">🗂 Lịch sử tạo mã QR (${filtered.length})</h3>
        <input class="input-ctl" id="qrHistorySearchInp" style="max-width:250px;" placeholder="🔍 Tìm theo tiêu đề, link, nội dung..." value="${U().escapeHtml(q.historySearch || '')}" />
      </div>
      <div class="history-filter-bar">
        ${[
          { k: 'all', lbl: 'Tất cả' },
          { k: 'link', lbl: '🔗 Link' },
          { k: 'text', lbl: '📝 Văn bản' }
        ].map((f) => `<button type="button" class="history-filter-pill ${q.historyFilter === f.k ? 'active' : ''}" data-qr-hfilt="${f.k}">${f.lbl}</button>`).join('')}
      </div>
      ${filtered.length === 0 ? `<div class="field-hint" style="padding:10px 0;">Chưa có mã QR nào được lưu cho tài khoản này. Nhập Link hoặc Văn bản rồi bấm <strong>"Tạo / Cập nhật QR &amp; Lưu lịch sử"</strong>.</div>` : ''}
      ${filtered.map((item) => {
        const badgeHtml = item.mode === 'link'
          ? '<span class="fmt-badge fmt-docx">🔗 Link</span>'
          : '<span class="fmt-badge fmt-xlsx">📝 Văn bản</span>';
        const displayTitle = (item.title || '').trim() || (item.payload || '').slice(0, 60);
        const snippet = String(item.payload || '').length > 88 ? `${String(item.payload).slice(0, 88)}...` : String(item.payload || '');
        return `
          <div class="history-item-card">
            <div class="history-item-meta">
              <div class="history-item-title">${U().escapeHtml(displayTitle)} ${badgeHtml}</div>
              <div class="history-item-sub" style="word-break:break-all;">${U().escapeHtml(snippet)}</div>
              <div class="history-item-sub" style="margin-top:2px;">🕒 ${U().formatDateTimeVN(item.updatedAt || item.createdAt)}</div>
            </div>
            <div class="history-item-actions">
              <button type="button" class="btn btn-xs btn-glass" data-qrh-load="${U().escapeHtml(item.id)}" title="Nạp lại để xem hoặc chỉnh sửa">${ICO.eye} Xem</button>
              <button type="button" class="btn btn-xs btn-primary" data-qrh-dl="${U().escapeHtml(item.id)}" title="Tải ngay ảnh PNG 1600px">${ICO.download} PNG</button>
              <button type="button" class="btn btn-xs btn-danger" data-qrh-del="${U().escapeHtml(item.id)}" title="Xoá khỏi lịch sử">${ICO.trash}</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  function renderQrRightPreview() {
    const q = extState.qr;
    return `
      <div class="ext-qr-preview-box" id="qrPreviewStage">
        ${q.cardPngUrl
          ? `<img src="${q.cardPngUrl}" alt="Mã QR" class="ext-qr-preview-img" id="extClickablePreview" title="Bấm để phóng to" />
             <div class="ext-preview-caption">Mã QR chuẩn ISO (V${q.qrVersion}) • 1600px sắc nét • Không quảng cáo</div>`
          : `<div class="ext-slot-empty-lbl" style="padding:48px 16px;">Nhập đường link hoặc văn bản tiếng Việt<br/>để xem trước mã QR sắc nét tại đây</div>`}
      </div>
    `;
  }

  function refreshQrHistoryPanel() {
    const panel = document.getElementById('qrHistoryPanelSection');
    if (!panel || extState.subTab !== 'qr') return;
    panel.innerHTML = renderQrHistorySectionHtml();
    bindQrHistoryEvents(panel);
  }

  let certPreviewObserver = null;

  function attachCertPreviewZoom(scrollBox) {
    if (certPreviewObserver) {
      try { certPreviewObserver.disconnect(); } catch (_) {}
      certPreviewObserver = null;
    }
    if (!scrollBox) return;
    let lastZoom = 0;
    const recalc = () => {
      const avail = Math.max(260, scrollBox.clientWidth - 36);
      const z = Math.max(0.38, Math.min(1.05, avail / 794));
      if (Math.abs(z - lastZoom) < 0.015) return;
      const savedTop = scrollBox.scrollTop;
      lastZoom = z;
      scrollBox.style.setProperty('--cert-zoom', z.toFixed(3));
      if (savedTop > 0) scrollBox.scrollTop = savedTop;
    };
    recalc();
    if (window.ResizeObserver) {
      certPreviewObserver = new ResizeObserver(recalc);
      certPreviewObserver.observe(scrollBox);
    }
  }

  let lastRenderedSubTab = null;

  function renderWorkspace(containerEl, opts = {}) {
    if (!containerEl) return;
    lastContainerEl = containerEl;
    ensureCriticalStylesLoaded();
    const sub = extState.subTab;
    const isSameSub = (lastRenderedSubTab === sub) && !opts.resetScroll;

    // Giữ nguyên vị trí cuộn của cả 2 cột và cửa sổ trình duyệt (cả máy tính lẫn điện thoại!)
    const prevLeftPane = isSameSub ? document.getElementById('splitLeftPane') : null;
    const prevLeftScroll = prevLeftPane ? prevLeftPane.scrollTop : 0;
    const prevRightBox = isSameSub ? document.getElementById('extRightPreviewScroll') : null;
    const prevRightScroll = prevRightBox ? prevRightBox.scrollTop : 0;
    const prevWinScrollY = isSameSub ? (window.scrollY || document.documentElement.scrollTop || 0) : 0;
    lastRenderedSubTab = sub;

    const leftPct = hostCallbacks.getSplitLeftPct ? hostCallbacks.getSplitLeftPct() : 52;
    const CERT = window.CertificateBuilder;

    const toolMetaMap = {
      cccd: { title: 'Ảnh CCCD', icon: ICO.card, preview: 'Xem trước Biểu mẫu A4 CCCD (210 × 297 mm)' },
      diploma: { title: 'Bằng cấp', icon: ICO.diploma, preview: 'Xem trước Văn bằng / Chứng chỉ A4 ngang' },
      cert: { title: 'Chứng chỉ chiêu sinh', icon: ICO.cert, preview: 'Xem trước Chứng chỉ chiêu sinh A4 (210 × 297 mm)' },
      qr: { title: 'Tạo mã QR', icon: ICO.qr, preview: 'Xem trước khung Mã QR (PNG 1600px)' }
    };
    const meta = toolMetaMap[sub] || toolMetaMap.cccd;

    const leftBodyHtml = sub === 'cccd'
      ? renderCccdLeftControls()
      : (sub === 'diploma'
        ? renderDiplomaLeftControls()
        : (sub === 'cert' && CERT ? CERT.renderLeftControls() : renderQrLeftControls()));

    const rightBodyHtml = sub === 'cccd'
      ? renderCccdRightPreview()
      : (sub === 'diploma'
        ? renderDiplomaRightPreview()
        : (sub === 'cert' && CERT ? CERT.renderRightPreview() : renderQrRightPreview()));

    containerEl.innerHTML = `
      <div class="tab-split-container" id="tabSplitContainer" style="--split-left-pct:${leftPct}%;">
        <div class="split-left-pane" id="splitLeftPane">
          <div class="glass-panel workspace-card ext-hero-card">
            <div class="card-header-bar">
              <h2 class="card-title ext-gradient-title">${meta.icon} ${meta.title}</h2>
              <span class="ext-section-pill">Mở rộng</span>
            </div>
            <div id="extSubLeftBody">${leftBodyHtml}</div>
          </div>
          ${sub === 'qr' ? `<section class="glass-panel history-panel" id="qrHistoryPanelSection">${renderQrHistorySectionHtml()}</section>` : ''}
          ${sub === 'cert' && CERT && typeof CERT.renderCertHistorySectionHtml === 'function' ? `<section class="glass-panel history-panel" id="certHistoryPanelSection">${CERT.renderCertHistorySectionHtml()}</section>` : ''}
        </div>

        <div class="split-resizer" id="splitResizer" title="Kéo sang trái/phải để chỉnh độ rộng (Nhấp đúp để đặt 50/50)"></div>

        <div class="glass-panel split-right-pane" id="splitRightPane">
          <div class="card-header-bar" style="margin-bottom:10px;padding-bottom:8px;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h3 class="card-title" style="font-size:14.5px;">${meta.preview}</h3>
              <button type="button" class="view-expand-btn" id="extViewZoomBtn" title="Phóng to nổi để zoom xem chi tiết">
                ${ICO.eye} <span>View</span>
              </button>
            </div>
          </div>
          <div class="preview-scroll-box ext-right-preview-scroll" id="extRightPreviewScroll">${rightBodyHtml}</div>
        </div>
      </div>
    `;

    if (typeof hostCallbacks.bindSplitResizer === 'function') {
      hostCallbacks.bindSplitResizer();
    }

    const zoomBtn = containerEl.querySelector('#extViewZoomBtn');
    if (zoomBtn) zoomBtn.onclick = () => openZoomedA4Preview(sub);
    const mobZoomBtn = containerEl.querySelector('#extMobZoomBtn');
    if (mobZoomBtn) mobZoomBtn.onclick = () => openZoomedA4Preview(sub);
    const clickPrev = containerEl.querySelector('#extClickablePreview');
    if (clickPrev) clickPrev.onclick = () => openZoomedA4Preview(sub);

    if (sub === 'cccd') bindCccdEvents(containerEl);
    else if (sub === 'diploma') bindDiplomaEvents(containerEl);
    else if (sub === 'cert' && CERT) {
      attachCertPreviewZoom(containerEl.querySelector('#extRightPreviewScroll'));
      CERT.bindEvents(containerEl, () => renderWorkspace(containerEl));
    } else bindQrEvents(containerEl);

    if (isSameSub) {
      const restoreAllScrolls = () => {
        const newLeft = document.getElementById('splitLeftPane');
        if (newLeft && prevLeftScroll > 0) newLeft.scrollTop = prevLeftScroll;
        const newRight = document.getElementById('extRightPreviewScroll');
        if (newRight && prevRightScroll > 0) newRight.scrollTop = prevRightScroll;
        if (prevWinScrollY > 0 && window.innerWidth <= 1120) {
          window.scrollTo(0, prevWinScrollY);
        }
      };
      restoreAllScrolls();
      requestAnimationFrame(restoreAllScrolls);
    }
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
          let firstPreview = '';
          if (files[0]) {
            const s1 = await ingestCccdFile('front', files[0], false);
            firstPreview = s1.previewUrl;
          }
          if (files[1]) {
            await ingestCccdFile('back', files[1], false);
          }
          pickBothInp.value = '';
          if (typeof hostCallbacks.playUploadAnimation === 'function') {
            await hostCallbacks.playUploadAnimation(firstPreview, files[0].name, Math.min(2, files.length), 'Tải ảnh CCCD & cắt viền thành công');
          }
          rerender();
          hostCallbacks.showToast('Đã cắt sát viền & đặt ảnh CCCD vào đúng biểu mẫu A4!', 'success');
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
            await ingestCccdFile(side, f, true);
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
            await ingestCccdFile(side, f, true);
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
        slot.img = rot.img; slot.natW = rot.natW; slot.natH = rot.natH;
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
    if (sharpCb) sharpCb.onchange = () => { c.sharpen = sharpCb.checked; if (c.front) rebuildCccdPreview('front'); if (c.back) rebuildCccdPreview('back'); rerender(); };
    const magicCb = containerEl.querySelector('#cccdMagicCb');
    if (magicCb) magicCb.onchange = () => { c.magicEnhance = magicCb.checked; if (c.front) rebuildCccdPreview('front'); if (c.back) rebuildCccdPreview('back'); rerender(); };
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
      d.item.img = rot.img; d.item.natW = rot.natW; d.item.natH = rot.natH;
      d.item.corners = deg === 180
        ? orderQuadCorners(d.item.corners.map((p) => ({ x: 1 - p.x, y: 1 - p.y })))
        : detectDocumentCorners(d.item.img, false);
      d.item.autoOrientationNote = '';
      rebuildDiplomaPreview();
      rerender();
    };

    const autoBtn = containerEl.querySelector('#dipAutoDetectBtn');
    if (autoBtn) autoBtn.onclick = () => { if (!d.item) return; d.item.corners = detectDocumentCorners(d.item.img, false); rebuildDiplomaPreview(); rerender(); hostCallbacks.showToast('Đã tự nhận diện lại 4 góc văn bằng!', 'info', 1800); };
    const rotL = containerEl.querySelector('#dipRotLBtn');
    if (rotL) rotL.onclick = () => rotateDiploma(-90);
    const rotR = containerEl.querySelector('#dipRotRBtn');
    if (rotR) rotR.onclick = () => rotateDiploma(90);
    const flip180 = containerEl.querySelector('#dipFlip180Btn');
    if (flip180) flip180.onclick = () => rotateDiploma(180);
    const resetBtn = containerEl.querySelector('#dipResetFullBtn');
    if (resetBtn) resetBtn.onclick = () => { if (!d.item) return; d.item.corners = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]; rebuildDiplomaPreview(); rerender(); };
    const clearBtn = containerEl.querySelector('#dipClearBtn');
    if (clearBtn) clearBtn.onclick = () => { d.item = null; rerender(); };

    containerEl.querySelectorAll('#dipFitModeSeg [data-fit]').forEach((b) => {
      b.onclick = () => { d.fitMode = b.dataset.fit; if (d.item) rebuildDiplomaPreview(); rerender(); };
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

  function bindQrHistoryEvents(panel) {
    if (!panel) return;
    const q = extState.qr;

    const searchInp = panel.querySelector('#qrHistorySearchInp');
    if (searchInp) {
      searchInp.oninput = (e) => {
        q.historySearch = e.target.value;
        const pos = e.target.selectionStart;
        refreshQrHistoryPanel();
        const re = document.getElementById('qrHistorySearchInp');
        if (re) { re.focus(); re.setSelectionRange(pos, pos); }
      };
    }

    panel.querySelectorAll('[data-qr-hfilt]').forEach((btn) => {
      btn.onclick = () => {
        q.historyFilter = btn.dataset.qrHfilt;
        refreshQrHistoryPanel();
      };
    });

    const getById = (id) => (hostCallbacks.getQrHistory ? hostCallbacks.getQrHistory() : []).find((x) => x.id === id);

    panel.querySelectorAll('[data-qrh-load]').forEach((btn) => {
      btn.onclick = async () => {
        const item = getById(btn.dataset.qrhLoad);
        if (!item) return;
        q.mode = item.mode === 'text' ? 'text' : 'link';
        if (q.mode === 'link') q.linkValue = item.payload || '';
        else q.textValue = item.payload || '';
        q.title = item.title || '';
        q.subtitle = item.subtitle || '';
        q.fgColor = item.fgColor || '#0f172a';
        q.useLogo = !!item.useLogo;
        await renderQrCardPng();
        if (lastContainerEl) renderWorkspace(lastContainerEl);
        const lp = document.getElementById('splitLeftPane');
        if (lp) lp.scrollTo({ top: 0, behavior: 'smooth' });
        hostCallbacks.showToast('Đã nạp mã QR từ lịch sử!', 'info', 1800);
      };
    });

    panel.querySelectorAll('[data-qrh-dl]').forEach((btn) => {
      btn.onclick = async () => {
        const item = getById(btn.dataset.qrhDl);
        if (!item) return;
        try {
          const res = await renderQrCardPngFromParams({
            payload: item.payload,
            title: item.title,
            subtitle: item.subtitle,
            fgColor: item.fgColor || '#0f172a',
            ecl: 'H',
            useLogo: !!item.useLogo,
            customLogoUrl: ''
          });
          const titlePart = (item.title || '').trim() ? ` - ${item.title.trim().slice(0, 45)}` : '';
          const fname = safeDownloadFilename(`Mã QR${titlePart} ${buildTodayFileSuffix()}`, 'png');
          triggerDataUrlDownload(res.url, fname);
          hostCallbacks.showToast(`Đã tải "${fname}" chất lượng gốc!`, 'success', 2200);
        } catch (err) {
          hostCallbacks.showToast('Lỗi tạo PNG QR: ' + err.message, 'error');
        }
      };
    });

    panel.querySelectorAll('[data-qrh-del]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.qrhDel;
        const item = getById(id);
        const label = (item && (item.title || item.payload)) || 'Mã QR đã lưu';
        hostCallbacks.showConfirmDelete(`Bạn có chắc chắn muốn xoá mã QR "${String(label).slice(0, 50)}" khỏi lịch sử?`, async () => {
          await hostCallbacks.deleteQrHistoryItem(id);
          refreshQrHistoryPanel();
          hostCallbacks.showToast('Đã xoá mã QR khỏi lịch sử', 'success');
        }, String(label).slice(0, 40));
      };
    });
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
            : `<div class="ext-slot-empty-lbl" style="padding:48px 16px;">Nhập đường link hoặc văn bản tiếng Việt<br/>để xem trước mã QR sắc nét tại đây</div>`;
          const imgClick = stage.querySelector('#extClickablePreview');
          if (imgClick) imgClick.onclick = () => openZoomedA4Preview('qr');
        }
        if (dlBtn) dlBtn.disabled = !q.cardPngUrl;
        return !!q.cardPngUrl;
      } catch (err) {
        if (showErrToast) hostCallbacks.showToast(err.message, 'error', 3600);
        return false;
      }
    };

    const scheduleLiveQr = () => {
      if (liveQrTimer) clearTimeout(liveQrTimer);
      liveQrTimer = setTimeout(() => updateQrPreviewOnly(false), 180);
    };

    containerEl.querySelectorAll('#qrModeSeg [data-qrmode]').forEach((b) => {
      b.onclick = () => {
        q.mode = b.dataset.qrmode === 'text' ? 'text' : 'link';
        rerender();
        updateQrPreviewOnly(false);
      };
    });

    const linkInp = containerEl.querySelector('#qrLinkInput');
    if (linkInp) linkInp.oninput = () => { q.linkValue = linkInp.value; scheduleLiveQr(); };

    const txtInp = containerEl.querySelector('#qrTextInput');
    if (txtInp) txtInp.oninput = () => { q.textValue = txtInp.value; scheduleLiveQr(); };

    const titleInp = containerEl.querySelector('#qrTitleInput');
    if (titleInp) titleInp.oninput = () => { q.title = titleInp.value; scheduleLiveQr(); };

    const subInp = containerEl.querySelector('#qrSubInput');
    if (subInp) subInp.oninput = () => { q.subtitle = subInp.value; scheduleLiveQr(); };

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
        if (typeof hostCallbacks.playUploadAnimation === 'function') {
          await hostCallbacks.playUploadAnimation(loaded.dataUrl, f.name, 1, 'Đã tải Logo chèn tâm mã QR thành công');
        }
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
        const ok = await updateQrPreviewOnly(true);
        if (!ok) return;
        const payload = getActiveQrPayload();
        if (payload && (q.mode === 'link' || q.mode === 'text') && typeof hostCallbacks.saveQrHistoryItem === 'function') {
          await hostCallbacks.saveQrHistoryItem({
            mode: q.mode,
            payload,
            title: (q.title || '').trim(),
            subtitle: (q.subtitle || '').trim(),
            fgColor: q.fgColor || '#0f172a',
            useLogo: !!q.useLogo
          });
          refreshQrHistoryPanel();
          hostCallbacks.showToast('Đã tạo mã QR & lưu vào lịch sử tài khoản!', 'success', 2200);
        } else {
          hostCallbacks.showToast('Đã tạo mã QR sắc nét!', 'success', 1800);
        }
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

    bindQrHistoryEvents(containerEl.querySelector('#qrHistoryPanelSection'));

    if (getActiveQrPayload() && !q.cardPngUrl) {
      updateQrPreviewOnly(false);
    }
  }

  function init(callbacks = {}) {
    hostCallbacks = { ...hostCallbacks, ...callbacks };
    if (window.CertificateBuilder && typeof window.CertificateBuilder.init === 'function') {
      window.CertificateBuilder.init({
        showToast: hostCallbacks.showToast,
        openScaledA4Modal: hostCallbacks.openScaledA4Modal,
        playUploadAnimation: hostCallbacks.playUploadAnimation,
        showConfirmDelete: hostCallbacks.showConfirmDelete,
        getCurrentUser: hostCallbacks.getCurrentUser,
        isAdmin: hostCallbacks.isAdmin,
        getUsersBasic: hostCallbacks.getUsersBasic,
        getCertHistory: hostCallbacks.getCertHistory,
        saveCertHistoryItem: hostCallbacks.saveCertHistoryItem,
        deleteCertHistoryItem: hostCallbacks.deleteCertHistoryItem,
        getCertAssets: hostCallbacks.getCertAssets,
        saveCertUnitAssets: hostCallbacks.saveCertUnitAssets,
        getPositionsConfig: hostCallbacks.getPositionsConfig,
        openPositionsSettings: hostCallbacks.openPositionsSettings
      });
    }
  }

  function setSubTab(subId) {
    if (['cccd', 'diploma', 'cert', 'qr'].includes(subId)) {
      extState.subTab = subId;
    }
  }

  function refreshCertHistoryPanel() {
    const CERT = window.CertificateBuilder;
    if (extState.subTab === 'cert' && CERT && typeof CERT.refreshCertHistoryPanel === 'function') {
      CERT.refreshCertHistoryPanel(lastContainerEl);
    }
  }

  function refreshCertAssetsView() {
    const CERT = window.CertificateBuilder;
    if (!CERT) return;
    if (typeof CERT.onRemoteAssetsSynced === 'function') {
      CERT.onRemoteAssetsSynced();
    }
    if (extState.subTab === 'cert' && lastContainerEl) {
      // Luôn cập nhật tại chỗ (in-place) khi đồng bộ từ máy chủ — tuyệt đối KHÔNG phá DOM gây nhảy cuộn lên đầu trang!
      if (typeof CERT.refreshAssetsInPlace === 'function') {
        CERT.refreshAssetsInPlace(lastContainerEl);
      }
    }
  }

  return {
    init,
    setSubTab,
    renderWorkspace,
    refreshQrHistoryPanel,
    refreshCertHistoryPanel,
    refreshCertAssetsView,
    openZoomedA4Preview,
    getActiveSubTab: () => extState.subTab,
    generateQrMatrix
  };
})();
