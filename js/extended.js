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

  // ==================== MODULE STATE ====================
  const extState = {
    subTab: 'cccd', // 'cccd' | 'diploma' | 'qr'
    cccd: {
      front: null, // { name, img, natW, natH, corners: [{x,y}x4 normalized 0..1], previewUrl, exportUrl, autoRotated }
      back: null,
      cornerRadiusMm: CCCD_TPL.defaultRadiusMm,
      showBorder: true,
      sharpen: true,
      autoRotate: true
    },
    diploma: {
      item: null, // { name, img, natW, natH, corners, previewUrl, exportUrl, naturalRatio }
      fitMode: 'balanced', // 'balanced' (không méo chữ, cân đều 4 cạnh) | 'fill' (khít toàn bộ khung mẫu)
      showBorder: true,
      sharpen: true,
      enhanceLight: false,
      autoRotate: true,
      dragIdx: -1
    },
    qr: {
      mode: 'link', // 'link' | 'text' | 'image'
      linkValue: '',
      textValue: '',
      imageFile: null, // { name, dataUrl, mime, size, r2Url, r2Key, viewUrl }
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
    getCurrentUser: () => null,
    getAdminLogo: () => './assets/icon.svg'
  };

  function U() { return window.AppUtils; }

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

  // ==================== 1. BỘ XỬ LÝ ẢNH GỐC (KHÔNG NÉN) + TỰ NHẬN DIỆN 4 GÓC + NẮN PHỐI CẢNH HOMOGRAPHY ====================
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
            const viewport = page.getViewport({ scale: 3.0 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport }).promise;
            const dataUrl = canvas.toDataURL('image/png');
            const img = new Image();
            img.onload = () => resolve({ img, dataUrl, natW: img.naturalWidth || canvas.width, natH: img.naturalHeight || canvas.height, mime: 'image/png' });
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
          img,
          dataUrl,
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

  function rotateImageClockwise90(img) {
    return new Promise((resolve) => {
      const c = document.createElement('canvas');
      c.width = img.naturalHeight || img.height;
      c.height = img.naturalWidth || img.width;
      const ctx = c.getContext('2d');
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -(img.naturalWidth || img.width) / 2, -(img.naturalHeight || img.height) / 2);
      const dataUrl = c.toDataURL('image/png');
      const out = new Image();
      out.onload = () => resolve({ img: out, dataUrl, natW: c.width, natH: c.height });
      out.src = dataUrl;
    });
  }

  function orderQuadCorners(pts) {
    // Sắp xếp 4 điểm theo thứ tự: 0=Trên-Trái (TL), 1=Trên-Phải (TR), 2=Dưới-Phải (BR), 3=Dưới-Trái (BL)
    const cx = pts.reduce((s, p) => s + p.x, 0) / 4;
    const cy = pts.reduce((s, p) => s + p.y, 0) / 4;
    const sortedByAngle = [...pts].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    // Tìm điểm có (x + y) nhỏ nhất làm TL
    let tlIdx = 0;
    let minSum = Infinity;
    sortedByAngle.forEach((p, idx) => {
      const s = p.x + p.y;
      if (s < minSum) { minSum = s; tlIdx = idx; }
    });
    const out = [];
    for (let i = 0; i < 4; i++) out.push(sortedByAngle[(tlIdx + i) % 4]);
    return out;
  }

  function computeConvexHull(points) {
    if (points.length <= 3) return points;
    const pts = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (let i = 0; i < pts.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pts[i]) <= 0) {
        lower.pop();
      }
      lower.push(pts[i]);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pts[i]) <= 0) {
        upper.pop();
      }
      upper.push(pts[i]);
    }
    upper.pop();
    lower.pop();
    return lower.concat(upper);
  }

  function quadArea(q) {
    let a = 0;
    for (let i = 0; i < 4; i++) {
      const p1 = q[i];
      const p2 = q[(i + 1) % 4];
      a += p1.x * p2.y - p2.x * p1.y;
    }
    return Math.abs(a) * 0.5;
  }

  function findBestQuadFromHull(hull) {
    const n = hull.length;
    if (n < 4) return null;
    // Khởi tạo 4 góc theo 4 hướng đường chéo cực trị
    let iTL = 0, iTR = 0, iBR = 0, iBL = 0;
    let minSum = Infinity, maxSum = -Infinity, maxDiff = -Infinity, minDiff = Infinity;
    for (let i = 0; i < n; i++) {
      const p = hull[i];
      const s = p.x + p.y;
      const d = p.x - p.y;
      if (s < minSum) { minSum = s; iTL = i; }
      if (s > maxSum) { maxSum = s; iBR = i; }
      if (d > maxDiff) { maxDiff = d; iTR = i; }
      if (d < minDiff) { minDiff = d; iBL = i; }
    }
    const idxs = [iTL, iTR, iBR, iBL];
    // Tinh chỉnh lặp theo đỉnh của bao lồi để tối đa hoá diện tích tứ giác bao quanh tài liệu
    let improved = true;
    let rounds = 0;
    while (improved && rounds < 10) {
      improved = false;
      rounds++;
      let curArea = quadArea(idxs.map((k) => hull[k]));
      for (let slot = 0; slot < 4; slot++) {
        let bestK = idxs[slot];
        for (let cand = 0; cand < n; cand++) {
          if (idxs.includes(cand)) continue;
          const trial = [...idxs];
          trial[slot] = cand;
          const a = quadArea(trial.map((k) => hull[k]));
          if (a > curArea + 0.5) {
            curArea = a;
            bestK = cand;
            improved = true;
          }
        }
        idxs[slot] = bestK;
      }
    }
    return orderQuadCorners(idxs.map((k) => hull[k]));
  }

  function detectDocumentCorners(img, isCard = true) {
    const maxDim = 420;
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const w = Math.max(40, Math.round(natW * scale));
    const h = Math.max(40, Math.round(natH * scale));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    // 1. Lấy mẫu màu nền từ 4 dải biên ngoài cùng (3%)
    const borderSamples = [];
    const padX = Math.max(2, Math.round(w * 0.03));
    const padY = Math.max(2, Math.round(h * 0.03));
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        if (x < padX || x >= w - padX || y < padY || y >= h - padY) {
          const idx = (y * w + x) * 4;
          borderSamples.push([data[idx], data[idx + 1], data[idx + 2]]);
        }
      }
    }
    const medianChannel = (arr, ch) => {
      const vals = arr.map((p) => p[ch]).sort((a, b) => a - b);
      return vals[Math.floor(vals.length / 2)] || 255;
    };
    const bgR = medianChannel(borderSamples, 0);
    const bgG = medianChannel(borderSamples, 1);
    const bgB = medianChannel(borderSamples, 2);

    // Tính độ lệch chuẩn của nền biên
    const bgDists = borderSamples.map((p) => Math.hypot(p[0] - bgR, p[1] - bgG, p[2] - bgB)).sort((a, b) => a - b);
    const bgP80 = bgDists[Math.floor(bgDists.length * 0.8)] || 18;
    const isLightWhiteBg = (bgR > 225 && bgG > 225 && bgB > 225 && bgP80 < 36);

    // 2. Tạo ảnh xám & độ lớn biên Sobel để hỗ trợ nhận diện tài liệu nền sáng trên nền sáng
    const gray = new Float32Array(w * h);
    const distMap = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
      gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      distMap[i] = Math.hypot(r - bgR, g - bgG, b - bgB);
    }

    const edgeMag = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const gx = -gray[i - w - 1] + gray[i - w + 1] - 2 * gray[i - 1] + 2 * gray[i + 1] - gray[i + w - 1] + gray[i + w + 1];
        const gy = -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
        edgeMag[i] = Math.hypot(gx, gy);
      }
    }

    // 3. Đánh dấu điểm nền (0) bằng Flood-Fill từ toàn bộ 4 cạnh biên ngoài
    const bgThreshold = isLightWhiteBg
      ? Math.max(18, Math.min(40, bgP80 * 1.45 + 10))
      : Math.max(26, Math.min(68, bgP80 * 1.55 + 16));
    const edgeStopThreshold = isLightWhiteBg ? 48 : 68;

    const visitedBg = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let qHead = 0, qTail = 0;

    const tryPushBg = (x, y) => {
      const idx = y * w + x;
      if (visitedBg[idx]) return;
      if (distMap[idx] <= bgThreshold && edgeMag[idx] <= edgeStopThreshold) {
        visitedBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      tryPushBg(x, 0);
      tryPushBg(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      tryPushBg(0, y);
      tryPushBg(w - 1, y);
    }

    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx > 0) tryPushBg(cx - 1, cy);
      if (cx < w - 1) tryPushBg(cx + 1, cy);
      if (cy > 0) tryPushBg(cx, cy - 1);
      if (cy < h - 1) tryPushBg(cx, cy + 1);
    }

    // 4. Tìm vùng liên thông tiền cảnh lớn nhất (visitedBg === 0)
    const compId = new Int32Array(w * h);
    let bestComp = 0;
    let bestCount = 0;
    let curComp = 0;
    const bfsQ = new Int32Array(w * h);

    for (let i = 0; i < w * h; i++) {
      if (visitedBg[i] || compId[i]) continue;
      curComp++;
      let cnt = 0;
      let bh = 0, bt = 0;
      compId[i] = curComp;
      bfsQ[bt++] = i;
      while (bh < bt) {
        const p = bfsQ[bh++];
        cnt++;
        const px = p % w;
        const py = (p - px) / w;
        if (px > 0 && !visitedBg[p - 1] && !compId[p - 1]) { compId[p - 1] = curComp; bfsQ[bt++] = p - 1; }
        if (px < w - 1 && !visitedBg[p + 1] && !compId[p + 1]) { compId[p + 1] = curComp; bfsQ[bt++] = p + 1; }
        if (py > 0 && !visitedBg[p - w] && !compId[p - w]) { compId[p - w] = curComp; bfsQ[bt++] = p - w; }
        if (py < h - 1 && !visitedBg[p + w] && !compId[p + w]) { compId[p + w] = curComp; bfsQ[bt++] = p + w; }
      }
      if (cnt > bestCount) {
        bestCount = cnt;
        bestComp = curComp;
      }
    }

    const totalPx = w * h;
    const ratio = bestCount / totalPx;

    if (bestComp > 0 && ratio >= 0.12 && ratio <= 0.985) {
      // Lấy các điểm biên của vùng tiền cảnh lớn nhất
      const boundary = [];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (compId[i] !== bestComp) continue;
          const isEdge = x === 0 || y === 0 || x === w - 1 || y === h - 1
            || compId[i - 1] !== bestComp || compId[i + 1] !== bestComp
            || compId[i - w] !== bestComp || compId[i + w] !== bestComp;
          if (isEdge) boundary.push({ x, y });
        }
      }

      const hull = computeConvexHull(boundary);
      const quad = findBestQuadFromHull(hull);
      if (quad) {
        const qA = quadArea(quad) / totalPx;
        if (qA >= 0.14 && qA <= 0.99) {
          // Lùi nhẹ vào trong 0.35% để cắt sạch hoàn toàn viền nền thừa 4 cạnh
          const cx = quad.reduce((s, p) => s + p.x, 0) / 4;
          const cy = quad.reduce((s, p) => s + p.y, 0) / 4;
          const insetFactor = isCard ? 0.994 : 0.996;
          return quad.map((p) => ({
            x: Math.max(0, Math.min(1, (cx + (p.x - cx) * insetFactor) / w)),
            y: Math.max(0, Math.min(1, (cy + (p.y - cy) * insetFactor) / h))
          }));
        }
      }
    }

    // 5. Fallback: Cắt sạch viền trắng xung quanh (nếu ảnh scan sạch trên nền trắng)
    let minX = w, minY = h, maxX = 0, maxY = 0, foundNonWhite = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (data[i] < 242 || data[i + 1] < 242 || data[i + 2] < 242) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          foundNonWhite = true;
        }
      }
    }
    if (foundNonWhite && (maxX - minX) > w * 0.25 && (maxY - minY) > h * 0.25) {
      return [
        { x: minX / w, y: minY / h },
        { x: (maxX + 1) / w, y: minY / h },
        { x: (maxX + 1) / w, y: (maxY + 1) / h },
        { x: minX / w, y: (maxY + 1) / h }
      ];
    }

    // Mặc định khung 4% lề an toàn để người dùng dễ kéo
    return [
      { x: 0.03, y: 0.03 },
      { x: 0.97, y: 0.03 },
      { x: 0.97, y: 0.97 },
      { x: 0.03, y: 0.97 }
    ];
  }

  // Giải hệ phương trình tuyến tính 8x8 tìm ma trận Homography nghịch đảo: (dst u,v) -> (src x,y)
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

    // Khử Gauss chọn trụ toàn phần theo cột
    const N = 8;
    for (let col = 0; col < N; col++) {
      let maxRow = col;
      let maxVal = Math.abs(A[col][col]);
      for (let r = col + 1; r < N; r++) {
        if (Math.abs(A[r][col]) > maxVal) {
          maxVal = Math.abs(A[r][col]);
          maxRow = r;
        }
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
    return B; // [h0, h1, h2, h3, h4, h5, h6, h7]
  }

  function applyGentleUnsharpMask(imgData, strength = 0.22) {
    const w = imgData.width, h = imgData.height;
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = (row + x) * 4;
        for (let c = 0; c < 3; c++) {
          const blur = (
            src[i - w * 4 - 4 + c] + 2 * src[i - w * 4 + c] + src[i - w * 4 + 4 + c] +
            2 * src[i - 4 + c] + 4 * src[i + c] + 2 * src[i + 4 + c] +
            src[i + w * 4 - 4 + c] + 2 * src[i + w * 4 + c] + src[i + w * 4 + 4 + c]
          ) * 0.0625;
          const val = src[i + c] + (src[i + c] - blur) * strength;
          dst[i + c] = val < 0 ? 0 : (val > 255 ? 255 : Math.round(val));
        }
      }
    }
  }

  function applyAutoLevelsDocument(imgData) {
    // Cân bằng sáng nhẹ giữ nguyên màu chữ & con dấu đỏ của bằng đại học
    const d = imgData.data;
    const hist = new Uint32Array(256);
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      hist[lum]++;
    }
    const total = d.length / 4;
    let lo = 0, hi = 255, acc = 0;
    for (let k = 0; k < 256; k++) {
      acc += hist[k];
      if (acc >= total * 0.01) { lo = k; break; }
    }
    acc = 0;
    for (let k = 255; k >= 0; k--) {
      acc += hist[k];
      if (acc >= total * 0.015) { hi = k; break; }
    }
    if (hi - lo < 40) return;
    const loCut = Math.min(lo, 35);
    const hiCut = Math.max(hi, 215);
    const scale = 255 / (hiCut - loCut);
    for (let i = 0; i < d.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const v = (d[i + c] - loCut) * scale;
        d[i + c] = v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
      }
    }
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

  function dewarpPerspectiveToCanvas(img, normCorners, targetW, targetH, options = {}) {
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = natW;
    srcCanvas.height = natH;
    const sCtx = srcCanvas.getContext('2d');
    sCtx.drawImage(img, 0, 0, natW, natH);
    const srcData = sCtx.getImageData(0, 0, natW, natH).data;

    const srcPts = normCorners.map((p) => ({ x: p.x * (natW - 1), y: p.y * (natH - 1) }));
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
    const maxX = natW - 1;
    const maxY = natH - 1;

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
          dst[outIdx] = 255;
          dst[outIdx + 1] = 255;
          dst[outIdx + 2] = 255;
          dst[outIdx + 3] = 255;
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

        const i00 = (y0 * natW + x0) * 4;
        const i10 = (y0 * natW + x1) * 4;
        const i01 = (y1 * natW + x0) * 4;
        const i11 = (y1 * natW + x1) * 4;

        dst[outIdx] = (srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11 + 0.5) | 0;
        dst[outIdx + 1] = (srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11 + 0.5) | 0;
        dst[outIdx + 2] = (srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11 + 0.5) | 0;
        dst[outIdx + 3] = 255;
      }
    }

    if (options.enhanceLight) applyAutoLevelsDocument(outImgData);
    if (options.sharpen) applyGentleUnsharpMask(outImgData, 0.20);
    dCtx.putImageData(outImgData, 0, 0);

    // Nếu có bo góc mềm (CCCD), cắt bo góc anti-aliased nền trắng sạch để nhúng PNG vào PDF không bị lem góc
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

  // ==================== 2. PURE-JS ISO/IEC 18004 QR CODE ENGINE (KHÔNG CDN, KHÔNG QUẢNG CÁO, HỖ TRỢ FULL UTF-8 TIẾNG VIỆT) ====================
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
  const QR_FORMAT_ECL_BITS = [1, 0, 3, 2]; // L=0, M=1, Q=2, H=3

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
    while (res.length < na) {
      res.splice(1, 0, pos);
      pos -= step;
    }
    return res;
  }

  function qrRsMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >> 7) * 0x11D);
      z ^= ((y >> i) & 1) * x;
    }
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
      for (let j = 0; j < div.length; j++) {
        res[j] ^= qrRsMul(div[j], factor);
      }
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
        const needBits = 4 + ccBits + bytes.length * 8;
        if (needBits <= qrNumDataCodewords(v, tryEcl) * 8) {
          version = v;
          ecl = tryEcl;
          break;
        }
      }
      if (version) break;
    }
    if (!version) throw new Error('Nội dung quá dài để mã hoá vào mã QR (tối đa ~2.900 ký tự).');

    const capCw = qrNumDataCodewords(version, ecl);
    const ccBits = version <= 9 ? 8 : 16;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(bytes.length, ccBits);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    pushBits(0, Math.min(4, capCw * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xEC, 0x11];
    let pIdx = 0;
    while (bits.length < capCw * 8) {
      pushBits(padBytes[pIdx % 2], 8);
      pIdx++;
    }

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
        if (i !== shortLen - eccLen || j >= numShort) {
          finalCw.push(blocks[j].dat[i]);
        }
      }
    }
    for (let i = 0; i < eccLen; i++) {
      for (let j = 0; j < numBlocks; j++) {
        finalCw.push(blocks[j].ecc[i]);
      }
    }

    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setFunc = (x, y, dark) => {
      modules[y][x] = dark ? 1 : 0;
      isFunc[y][x] = 1;
    };

    for (let i = 0; i < size; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }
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
    drawFinder(3, 3);
    drawFinder(size - 4, 3);
    drawFinder(3, size - 4);

    const alignPos = qrAlignmentPositions(version);
    for (let i = 0; i < alignPos.length; i++) {
      for (let j = 0; j < alignPos.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === alignPos.length - 1) || (i === alignPos.length - 1 && j === 0)) continue;
        const cx = alignPos[i], cy = alignPos[j];
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            setFunc(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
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
        setFunc(a, b, bit);
        setFunc(b, a, bit);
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
      toggleMask(m);
      drawFormat(m);
      const p = penalty();
      if (p < bestPen) { bestPen = p; bestMask = m; }
      toggleMask(m);
    }
    toggleMask(bestMask);
    drawFormat(bestMask);
    return { modules, size, version, ecl };
  }

  // ==================== 3. XỬ LÝ LOGIC TỪNG MỤC (CCCD / BẰNG CẤP / MÃ QR) ====================
  function rebuildCccdSlotImage(side) {
    const slot = extState.cccd[side];
    if (!slot || !slot.img) return;
    // Xuất độ phân giải cao (~380 DPI trên 103.29 x 66.50 mm = 1545 x 995 px) giữ chữ cực nét
    const natEst = estimateNaturalQuadSize(slot.natW, slot.natH, slot.corners);
    const targetW = Math.max(1280, Math.min(2000, Math.round(natEst.width)));
    const targetH = Math.round(targetW * (CCCD_TPL.boxH / CCCD_TPL.boxW));
    const rPx = (extState.cccd.cornerRadiusMm / CCCD_TPL.boxW) * targetW;

    const canvas = dewarpPerspectiveToCanvas(slot.img, slot.corners, targetW, targetH, {
      sharpen: extState.cccd.sharpen,
      cornerRadiusPx: rPx
    });
    slot.exportUrl = canvas.toDataURL('image/png');
    slot.previewUrl = slot.exportUrl;
  }

  async function ingestCccdFile(side, file) {
    const loaded = await loadFileAsOriginalImage(file);
    let img = loaded.img;
    let natW = loaded.natW;
    let natH = loaded.natH;
    let autoRotated = false;

    if (extState.cccd.autoRotate && natH > natW * 1.12) {
      const rot = await rotateImageClockwise90(img);
      img = rot.img;
      natW = rot.natW;
      natH = rot.natH;
      autoRotated = true;
    }

    const corners = detectDocumentCorners(img, true);
    extState.cccd[side] = {
      name: file.name,
      img,
      natW,
      natH,
      corners,
      autoRotated,
      previewUrl: '',
      exportUrl: ''
    };
    rebuildCccdSlotImage(side);
  }

  function rebuildDiplomaImage() {
    const item = extState.diploma.item;
    if (!item || !item.img) return;
    const natEst = estimateNaturalQuadSize(item.natW, item.natH, item.corners);
    const tplRatio = DIPLOMA_TPL.boxW / DIPLOMA_TPL.boxH; // ~1.531
    const naturalRatio = natEst.avgW / Math.max(1, natEst.avgH);
    item.naturalRatio = naturalRatio;

    let outW, outH;
    if (extState.diploma.fitMode === 'fill') {
      outW = Math.max(1800, Math.min(3080, Math.round(natEst.width)));
      outH = Math.round(outW / tplRatio);
    } else {
      // Giữ tỉ lệ tự nhiên (nếu lệch rất nhỏ <= 4.5% so với khung mẫu thì tự cân nhẹ vừa khít 4 cạnh không nhận thấy méo)
      const ratioDiff = Math.abs(naturalRatio - tplRatio) / tplRatio;
      const finalRatio = ratioDiff <= 0.045 ? tplRatio : naturalRatio;
      outW = Math.max(1600, Math.min(3080, Math.round(natEst.width)));
      outH = Math.round(outW / finalRatio);
      if (outH > 2200) {
        outH = 2200;
        outW = Math.round(outH * finalRatio);
      }
    }

    const canvas = dewarpPerspectiveToCanvas(item.img, item.corners, outW, outH, {
      sharpen: extState.diploma.sharpen,
      enhanceLight: extState.diploma.enhanceLight
    });
    item.exportUrl = canvas.toDataURL('image/png');
    item.exportW = outW;
    item.exportH = outH;
  }

  async function ingestDiplomaFile(file) {
    const loaded = await loadFileAsOriginalImage(file);
    let img = loaded.img;
    let natW = loaded.natW;
    let natH = loaded.natH;
    let autoRotated = false;

    if (extState.diploma.autoRotate && natH > natW * 1.12) {
      const rot = await rotateImageClockwise90(img);
      img = rot.img;
      natW = rot.natW;
      natH = rot.natH;
      autoRotated = true;
    }

    const corners = detectDocumentCorners(img, false);
    extState.diploma.item = {
      name: file.name,
      img,
      natW,
      natH,
      corners,
      autoRotated,
      exportUrl: '',
      exportW: 0,
      exportH: 0,
      naturalRatio: DIPLOMA_TPL.boxW / DIPLOMA_TPL.boxH
    };
    rebuildDiplomaImage();
  }

  function computeDiplomaPlacementMm(item) {
    if (!item || !item.exportW || !item.exportH) {
      return { x: DIPLOMA_TPL.boxX, y: DIPLOMA_TPL.boxY, w: DIPLOMA_TPL.boxW, h: DIPLOMA_TPL.boxH };
    }
    if (extState.diploma.fitMode === 'fill') {
      return { x: DIPLOMA_TPL.boxX, y: DIPLOMA_TPL.boxY, w: DIPLOMA_TPL.boxW, h: DIPLOMA_TPL.boxH };
    }
    const imgRatio = item.exportW / item.exportH;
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

  // ==================== 4. XUẤT PDF CHẤT LƯỢNG GỐC (KHÔNG NÉN, KHÔNG NHOÈ) ====================
  function exportCccdPdf() {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFCtor) throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    if (!extState.cccd.front && !extState.cccd.back) {
      throw new Error('Vui lòng tải lên ít nhất 1 ảnh mặt trước hoặc mặt sau CCCD.');
    }

    const pdf = new jsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const r = extState.cccd.cornerRadiusMm;

    const drawSlot = (slot, yPos) => {
      if (slot && slot.exportUrl) {
        pdf.addImage(slot.exportUrl, 'PNG', CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, undefined, 'NONE');
      }
      if (extState.cccd.showBorder) {
        pdf.setDrawColor(CCCD_TPL.borderRgb[0], CCCD_TPL.borderRgb[1], CCCD_TPL.borderRgb[2]);
        pdf.setLineWidth(CCCD_TPL.borderWidthMm);
        if (r > 0.2) {
          pdf.roundedRect(CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, r, r, 'S');
        } else {
          pdf.rect(CCCD_TPL.boxX, yPos, CCCD_TPL.boxW, CCCD_TPL.boxH, 'S');
        }
      }
    };

    drawSlot(extState.cccd.front, CCCD_TPL.boxTopY);
    drawSlot(extState.cccd.back, CCCD_TPL.boxBotY);

    const fname = safeDownloadFilename(`CCCD ${buildTodayFileSuffix()}`, 'pdf');
    pdf.save(fname);
    return fname;
  }

  function exportCccdA4Png() {
    if (!extState.cccd.front && !extState.cccd.back) {
      throw new Error('Vui lòng tải lên ít nhất 1 ảnh CCCD.');
    }
    const DPI = 300;
    const mmToPx = (mm) => Math.round((mm / 25.4) * DPI);
    const c = document.createElement('canvas');
    c.width = mmToPx(CCCD_TPL.pageW);
    c.height = mmToPx(CCCD_TPL.pageH);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);

    const loadImg = (src) => new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });

    return Promise.all([
      extState.cccd.front ? loadImg(extState.cccd.front.exportUrl) : null,
      extState.cccd.back ? loadImg(extState.cccd.back.exportUrl) : null
    ]).then(([fImg, bImg]) => {
      const x = mmToPx(CCCD_TPL.boxX);
      const w = mmToPx(CCCD_TPL.boxW);
      const h = mmToPx(CCCD_TPL.boxH);
      const r = mmToPx(extState.cccd.cornerRadiusMm);
      const slots = [
        { img: fImg, y: mmToPx(CCCD_TPL.boxTopY) },
        { img: bImg, y: mmToPx(CCCD_TPL.boxBotY) }
      ];
      slots.forEach((s) => {
        if (s.img) ctx.drawImage(s.img, x, s.y, w, h);
        if (extState.cccd.showBorder) {
          ctx.strokeStyle = 'rgb(165,165,165)';
          ctx.lineWidth = Math.max(2, Math.round(DPI * 0.014));
          drawRoundedPath(ctx, x, s.y, w, h, r);
          ctx.stroke();
        }
      });
      const fname = safeDownloadFilename(`CCCD ${buildTodayFileSuffix()}`, 'png');
      triggerDataUrlDownload(c.toDataURL('image/png'), fname);
      return fname;
    });
  }

  function exportDiplomaPdf() {
    const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFCtor) throw new Error('Thư viện xuất PDF chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
    const item = extState.diploma.item;
    if (!item || !item.exportUrl) {
      throw new Error('Vui lòng tải lên ảnh văn bằng / chứng chỉ trước khi xuất.');
    }

    const pdf = new jsPDFCtor({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pos = computeDiplomaPlacementMm(item);

    pdf.addImage(item.exportUrl, 'PNG', pos.x, pos.y, pos.w, pos.h, undefined, 'NONE');
    if (extState.diploma.showBorder) {
      pdf.setDrawColor(DIPLOMA_TPL.borderRgb[0], DIPLOMA_TPL.borderRgb[1], DIPLOMA_TPL.borderRgb[2]);
      pdf.setLineWidth(DIPLOMA_TPL.borderWidthMm);
      pdf.rect(DIPLOMA_TPL.boxX, DIPLOMA_TPL.boxY, DIPLOMA_TPL.boxW, DIPLOMA_TPL.boxH, 'S');
    }

    const fname = safeDownloadFilename(`Bằng cấp ${buildTodayFileSuffix()}`, 'pdf');
    pdf.save(fname);
    return fname;
  }

  // ==================== 5. VẼ KHUNG ẢNH MÃ QR SẮC NÉT (PNG CHẤT LƯỢNG GỐC, KHÔNG QUẢNG CÁO) ====================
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
        if (ctx.measureText(test).width <= maxWidth) {
          cur = test;
        } else {
          lines.push(cur);
          cur = words[i];
        }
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

    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');

    const titleText = (q.title || '').trim();
    const subText = (q.subtitle || '').trim();

    mCtx.font = '700 62px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const titleLines = titleText ? wrapCanvasTextLines(mCtx, titleText, maxTextW) : [];
    const titleLineH = 78;
    const titleBlockH = titleLines.length > 0 ? (titleLines.length * titleLineH + 42) : 0;

    mCtx.font = '600 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const subLines = subText ? wrapCanvasTextLines(mCtx, subText, maxTextW) : [];
    const subLineH = 52;
    const subBlockH = subLines.length > 0 ? (subLines.length * subLineH + 44) : 0;

    // Tính kích thước điểm ảnh QR nguyên bội (pixel-perfect, sắc nét tuyệt đối không bị răng cưa/nhoè)
    const quietZone = 4;
    const totalMods = qrObj.size + quietZone * 2;
    const qrTargetSize = 1160;
    const modPx = Math.max(8, Math.floor(qrTargetSize / totalMods));
    const qrDrawSize = modPx * totalMods;
    const qrX = Math.round((cardW - qrDrawSize) / 2);
    const qrY = padTop + titleBlockH;
    const cardH = qrY + qrDrawSize + subBlockH + padBot;

    const canvas = document.createElement('canvas');
    canvas.width = cardW;
    canvas.height = cardH;
    const ctx = canvas.getContext('2d');

    // Nền trắng tinh khiết + khung viền bo mềm sang trọng
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cardW, cardH);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 6;
    drawRoundedPath(ctx, 24, 24, cardW - 48, cardH - 48, 44);
    ctx.stroke();

    // Vẽ Tiêu đề sắc nét phía trên mã QR
    if (titleLines.length > 0) {
      ctx.fillStyle = q.fgColor || '#0f172a';
      ctx.font = '700 62px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      titleLines.forEach((line, idx) => {
        ctx.fillText(line, cardW / 2, padTop + idx * titleLineH);
      });
    }

    // Vẽ khung nền trắng chứa QR & từng ô vuông sắc nét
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

    // Chèn Logo giữa mã QR nếu bật (với nền trắng bo góc an toàn 19% để máy quét đọc tức thì)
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

    // Vẽ phụ đề / ghi chú dưới mã QR
    if (subLines.length > 0) {
      ctx.fillStyle = '#475569';
      ctx.font = '600 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const subStartY = qrY + qrDrawSize + 36;
      subLines.forEach((line, idx) => {
        ctx.fillText(line, cardW / 2, subStartY + idx * subLineH);
      });
    }

    q.cardPngUrl = canvas.toDataURL('image/png');
    return q.cardPngUrl;
  }

  // ==================== 6. BỘ CHỈNH 4 GÓC TRỰC QUAN CÓ KÍNH LÚP PHÓNG ĐẠI ====================
  function mountCornerEditorCanvas(canvasEl, itemObj, onCornersCommitted) {
    if (!canvasEl || !itemObj || !itemObj.img) return;
    const ctx = canvasEl.getContext('2d');
    const img = itemObj.img;
    const natW = itemObj.natW;
    const natH = itemObj.natH;
    const DPR = Math.min(2, window.devicePixelRatio || 1.5);

    const wrapW = Math.max(280, canvasEl.parentElement ? canvasEl.parentElement.clientWidth - 4 : 520);
    const maxH = 420;
    const fitScale = Math.min(wrapW / natW, maxH / natH, 1);
    const cssW = Math.max(220, Math.round(natW * fitScale));
    const cssH = Math.max(160, Math.round(natH * fitScale));

    canvasEl.style.width = `${cssW}px`;
    canvasEl.style.height = `${cssH}px`;
    canvasEl.width = Math.round(cssW * DPR);
    canvasEl.height = Math.round(cssH * DPR);

    let dragIdx = -1;

    function drawOverlay() {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.drawImage(img, 0, 0, cssW, cssH);

      const pts = itemObj.corners.map((p) => ({ x: p.x * cssW, y: p.y * cssH }));

      // Phủ tối nhẹ vùng nền thừa bên ngoài 4 góc
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.rect(0, 0, cssW, cssH);
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.closePath();
      ctx.fill('evenodd');
      ctx.restore();

      // Vẽ khung 4 cạnh nối các góc
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.closePath();
      ctx.stroke();

      // Vẽ 4 nút kéo góc (1, 2, 3, 4)
      const labels = ['TL', 'TR', 'BR', 'BL'];
      pts.forEach((p, idx) => {
        const isActive = idx === dragIdx;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isActive ? 13 : 10.5, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#2563eb' : 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isActive ? '#ffffff' : '#2563eb';
        ctx.stroke();

        ctx.fillStyle = isActive ? '#ffffff' : '#1d4ed8';
        ctx.font = '700 8.5px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labels[idx], p.x, p.y + 0.5);
      });
      ctx.restore();

      // Kính lúp phóng đại góc đang kéo để căn sát mép chuẩn từng pixel!
      if (dragIdx >= 0) {
        const pNorm = itemObj.corners[dragIdx];
        const loupeR = 46;
        const margin = 12;
        const lx = (pNorm.x > 0.5) ? (margin + loupeR) : (cssW - margin - loupeR);
        const ly = margin + loupeR;

        const srcCx = pNorm.x * natW;
        const srcCy = pNorm.y * natH;
        const srcSpan = Math.max(40, Math.min(natW, natH) * 0.14);

        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2);
        ctx.drawImage(
          img,
          srcCx - srcSpan / 2, srcCy - srcSpan / 2, srcSpan, srcSpan,
          lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2
        );
        // Tâm chữ thập đỏ trong kính lúp
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(lx - 14, ly); ctx.lineTo(lx + 14, ly);
        ctx.moveTo(lx, ly - 14); ctx.lineTo(lx, ly + 14);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    function getLocalNorm(e) {
      const rect = canvasEl.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1)));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / (rect.height || 1)));
      return { x, y };
    }

    canvasEl.onpointerdown = (e) => {
      e.preventDefault();
      const p = getLocalNorm(e);
      let best = -1, bestD = 0.095;
      itemObj.corners.forEach((c, idx) => {
        const d = Math.hypot((c.x - p.x) * (cssW / Math.max(cssW, cssH)), (c.y - p.y) * (cssH / Math.max(cssW, cssH)));
        if (d < bestD) { bestD = d; best = idx; }
      });
      if (best >= 0) {
        dragIdx = best;
        try { canvasEl.setPointerCapture(e.pointerId); } catch (_) {}
        drawOverlay();
      }
    };

    canvasEl.onpointermove = (e) => {
      if (dragIdx < 0) return;
      e.preventDefault();
      itemObj.corners[dragIdx] = getLocalNorm(e);
      drawOverlay();
    };

    const endDrag = () => {
      if (dragIdx < 0) return;
      dragIdx = -1;
      itemObj.corners = orderQuadCorners(itemObj.corners);
      drawOverlay();
      if (typeof onCornersCommitted === 'function') onCornersCommitted();
    };
    canvasEl.onpointerup = endDrag;
    canvasEl.onpointercancel = endDrag;

    drawOverlay();
    return { redraw: drawOverlay };
  }

  function openCccdCornerFineTuneModal(side, onApplied) {
    const slot = extState.cccd[side];
    if (!slot || !slot.img) return;
    const label = side === 'front' ? 'Mặt trước CCCD' : 'Mặt sau CCCD';

    hostCallbacks.openModal({
      title: `✂️ Căn chỉnh 4 góc — ${label}`,
      size: 'modal-lg',
      bodyHtml: `
        <div class="ext-corner-hint">
          Kéo 4 nút góc <strong>(TL, TR, BR, BL)</strong> bám sát đúng 4 góc thẻ CCCD — kính lúp phóng đại sẽ hiện tự động khi bạn kéo.
        </div>
        <div class="ext-corner-stage">
          <canvas id="cccdCornerCanvas" class="ext-corner-canvas"></canvas>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px;">
          <button type="button" class="btn btn-xs btn-glass" id="cccdAutoDetectBtn">🔄 Tự nhận diện lại</button>
          <button type="button" class="btn btn-xs btn-glass" id="cccdRotate90Btn">↻ Xoay ảnh 90°</button>
          <button type="button" class="btn btn-xs btn-glass" id="cccdResetFullBtn">⛶ Chọn toàn ảnh</button>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-glass" data-close-modal>Huỷ</button>
        <button type="button" class="btn btn-sm btn-primary" id="cccdCornerApplyBtn">✔ Áp dụng &amp; Cắt nét</button>
      `,
      onMount: (root) => {
        const cvs = root.querySelector('#cccdCornerCanvas');
        let editor = mountCornerEditorCanvas(cvs, slot);

        root.querySelector('#cccdAutoDetectBtn').onclick = () => {
          slot.corners = detectDocumentCorners(slot.img, true);
          editor = mountCornerEditorCanvas(cvs, slot);
          hostCallbacks.showToast('Đã tự nhận diện lại 4 góc thẻ CCCD!', 'info', 1800);
        };
        root.querySelector('#cccdRotate90Btn').onclick = async () => {
          const rot = await rotateImageClockwise90(slot.img);
          slot.img = rot.img;
          slot.natW = rot.natW;
          slot.natH = rot.natH;
          slot.corners = detectDocumentCorners(slot.img, true);
          editor = mountCornerEditorCanvas(cvs, slot);
        };
        root.querySelector('#cccdResetFullBtn').onclick = () => {
          slot.corners = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
          editor.redraw();
        };
        root.querySelector('#cccdCornerApplyBtn').onclick = () => {
          rebuildCccdSlotImage(side);
          hostCallbacks.closeModal();
          if (typeof onApplied === 'function') onApplied();
          hostCallbacks.showToast(`Đã cập nhật ${label} sắc nét vào khung mẫu A4!`, 'success', 2000);
        };
      }
    });
  }

  // ==================== 7. GIAO DIỆN TAB 6: CHỨC NĂNG MỞ RỘNG ====================
  function renderCccdSubTab() {
    const c = extState.cccd;
    const rPctW = (c.cornerRadiusMm / CCCD_TPL.boxW) * 100;
    const rPctH = (c.cornerRadiusMm / CCCD_TPL.boxH) * 100;
    const borderStyle = c.showBorder ? '1px solid rgb(165, 165, 165)' : '1px dashed rgba(148, 163, 184, 0.45)';

    return `
      <div class="ext-split-layout">
        <!-- Cột điều khiển trái -->
        <div class="ext-ctrl-col">
          <div class="ext-section-note">
            Tải lên <strong>2 ảnh mặt trước &amp; mặt sau CCCD</strong> (giữ nguyên chất lượng gốc). Hệ thống tự cắt sát viền, bỏ nền thừa, nắn phẳng không méo chữ, bo cong mềm 4 góc và đặt đúng khung biểu mẫu A4 để xuất <strong>PDF</strong>.
          </div>

          <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" id="cccdPickBothBtn">📂 Chọn nhanh 2 ảnh (Trước &amp; Sau)</button>
            <input type="file" id="cccdPickBothInput" accept="image/*,.pdf" multiple class="hidden" />
            ${(c.front || c.back) ? `<button type="button" class="btn btn-sm btn-glass" id="cccdSwapBtn">⇅ Đổi vị trí Trên/Dưới</button><button type="button" class="btn btn-sm btn-danger" id="cccdClearAllBtn">🧹 Xoá làm mới</button>` : ''}
          </div>

          <div class="ext-cccd-upload-grid">
            ${[
              { key: 'front', title: '1. Mặt trước CCCD', slot: c.front },
              { key: 'back', title: '2. Mặt sau CCCD', slot: c.back }
            ].map(({ key, title, slot }) => `
              <div class="ext-upload-card ${slot ? 'has-img' : ''}" data-cccd-drop="${key}">
                <div class="ext-upload-card-head">
                  <strong>${title}</strong>
                  ${slot ? `<span class="ext-badge-ok">✓ Đã cắt nét</span>` : `<span class="field-hint">Chưa tải ảnh</span>`}
                </div>
                <div class="ext-cccd-thumb-box" data-cccd-trigger="${key}" title="Bấm để tải hoặc thay ảnh ${title}">
                  ${slot && slot.previewUrl
                    ? `<img src="${slot.previewUrl}" alt="${title}" />`
                    : `<div class="ext-drop-placeholder">🪪<br/><span>Bấm tải ảnh hoặc kéo thả vào đây</span></div>`}
                </div>
                <input type="file" id="cccdFile_${key}" accept="image/*,.pdf" class="hidden" />
                <div class="ext-upload-card-actions">
                  <button type="button" class="btn btn-xs btn-glass" data-cccd-trigger="${key}">${slot ? '🔄 Đổi ảnh' : '➕ Tải ảnh'}</button>
                  ${slot ? `
                    <button type="button" class="btn btn-xs btn-primary" data-cccd-edit="${key}">✂️ Chỉnh 4 góc</button>
                    <button type="button" class="btn btn-xs btn-glass" data-cccd-rot="${key}" title="Xoay 90°">↻ 90°</button>
                    <button type="button" class="btn btn-xs btn-danger" data-cccd-del="${key}" title="Xoá ảnh">✕</button>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="ext-options-box">
            <div class="ext-opt-row">
              <label for="cccdRadiusRange">Bo cong mềm 4 góc ảnh: <strong id="cccdRadiusVal">${c.cornerRadiusMm.toFixed(1)} mm</strong></label>
              <input type="range" id="cccdRadiusRange" min="0" max="8" step="0.5" value="${c.cornerRadiusMm}" style="width:160px;accent-color:var(--primary);" />
            </div>
            <div class="ext-opt-checks">
              <label><input type="checkbox" id="cccdShowBorderCb" ${c.showBorder ? 'checked' : ''} /> Viền khung biểu mẫu A4</label>
              <label><input type="checkbox" id="cccdSharpenCb" ${c.sharpen ? 'checked' : ''} /> Tăng nét nhẹ chữ (không nhoè)</label>
              <label><input type="checkbox" id="cccdAutoRotCb" ${c.autoRotate ? 'checked' : ''} /> Tự xoay ngang ảnh chụp dọc</label>
            </div>
          </div>

          <div class="ext-export-bar">
            <button type="button" class="btn btn-danger" id="exportCccdPdfBtn" ${(!c.front && !c.back) ? 'disabled' : ''}>📕 Xuất file PDF chuẩn A4 (Mặc định)</button>
            <button type="button" class="btn btn-glass" id="exportCccdPngBtn" ${(!c.front && !c.back) ? 'disabled' : ''}>🖼 Tải ảnh PNG (300 DPI)</button>
          </div>
        </div>

        <!-- Cột xem trước A4 dọc bên phải -->
        <div class="ext-preview-col">
          <div class="ext-preview-title">📄 Xem trước Biểu mẫu A4 xuất CCCD (210 × 297 mm)</div>
          <div class="ext-a4-paper portrait">
            <div class="ext-a4-slot" style="left:${(CCCD_TPL.boxX / CCCD_TPL.pageW * 100).toFixed(2)}%;top:${(CCCD_TPL.boxTopY / CCCD_TPL.pageH * 100).toFixed(2)}%;width:${(CCCD_TPL.boxW / CCCD_TPL.pageW * 100).toFixed(2)}%;height:${(CCCD_TPL.boxH / CCCD_TPL.pageH * 100).toFixed(2)}%;border:${borderStyle};border-radius:${rPctW.toFixed(2)}% / ${rPctH.toFixed(2)}%;">
              ${c.front && c.front.previewUrl
                ? `<img src="${c.front.previewUrl}" alt="Mặt trước" />`
                : `<span class="ext-slot-empty-lbl">Mặt trước CCCD<br/>(103,3 × 66,5 mm)</span>`}
            </div>
            <div class="ext-a4-slot" style="left:${(CCCD_TPL.boxX / CCCD_TPL.pageW * 100).toFixed(2)}%;top:${(CCCD_TPL.boxBotY / CCCD_TPL.pageH * 100).toFixed(2)}%;width:${(CCCD_TPL.boxW / CCCD_TPL.pageW * 100).toFixed(2)}%;height:${(CCCD_TPL.boxH / CCCD_TPL.pageH * 100).toFixed(2)}%;border:${borderStyle};border-radius:${rPctW.toFixed(2)}% / ${rPctH.toFixed(2)}%;">
              ${c.back && c.back.previewUrl
                ? `<img src="${c.back.previewUrl}" alt="Mặt sau" />`
                : `<span class="ext-slot-empty-lbl">Mặt sau CCCD<br/>(103,3 × 66,5 mm)</span>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDiplomaSubTab() {
    const d = extState.diploma;
    const item = d.item;
    const pos = computeDiplomaPlacementMm(item);
    const borderStyle = d.showBorder ? '1px solid rgb(165, 165, 165)' : '1px dashed rgba(148, 163, 184, 0.45)';

    return `
      <div class="ext-split-layout">
        <!-- Cột điều khiển & chỉnh 4 góc trái -->
        <div class="ext-ctrl-col">
          <div class="ext-section-note">
            Tải lên ảnh chụp <strong>Bằng đại học / Văn bằng / Chứng chỉ</strong> bị nghiêng, méo hoặc dư nền. Hệ thống tự nhận diện 4 góc, xoá viền thừa, <strong>nắn phẳng phối cảnh thành hình chữ nhật chuẩn</strong> không méo chữ và chèn đúng khung A4 ngang để xuất <strong>PDF</strong>.
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <button type="button" class="btn btn-sm btn-primary" id="dipPickBtn">📂 ${item ? 'Đổi ảnh bằng cấp' : 'Tải ảnh Bằng cấp / Chứng chỉ'}</button>
            <input type="file" id="dipFileInput" accept="image/*,.pdf" class="hidden" />
            ${item ? `
              <button type="button" class="btn btn-sm btn-glass" id="dipAutoDetectBtn">🔄 Tự nhận diện góc</button>
              <button type="button" class="btn btn-sm btn-glass" id="dipRotate90Btn">↻ Xoay 90°</button>
              <button type="button" class="btn btn-sm btn-glass" id="dipResetFullBtn">⛶ Toàn ảnh</button>
              <button type="button" class="btn btn-sm btn-danger" id="dipClearBtn">🧹 Xoá</button>
            ` : ''}
          </div>

          ${item ? `
            <div class="ext-corner-hint" style="margin-bottom:8px;">
              ✨ Đã tự phát hiện 4 góc — bạn có thể kéo trực tiếp 4 nút <strong>TL / TR / BR / BL</strong> bên dưới (có kính lúp phóng đại) để căn chuẩn từng milimet:
            </div>
            <div class="ext-corner-stage">
              <canvas id="diplomaCornerCanvas" class="ext-corner-canvas"></canvas>
            </div>
          ` : `
            <div class="ext-upload-dropzone" id="dipDropzone">
              <div style="font-size:34px;margin-bottom:6px;">🎓</div>
              <strong>Bấm để chọn hoặc kéo thả ảnh Bằng đại học / Chứng chỉ vào đây</strong>
              <span class="field-hint">Hỗ trợ JPG, PNG, WebP hoặc PDF — Giữ nguyên chất lượng gốc không nén mờ</span>
            </div>
          `}

          <div class="ext-options-box" style="margin-top:12px;">
            <div class="ext-opt-row" style="margin-bottom:8px;">
              <span>Chế độ căn khung mẫu:</span>
              <div class="seg-control" id="dipFitModeSeg">
                <button type="button" class="seg-btn ${d.fitMode === 'balanced' ? 'active' : ''}" data-fit="balanced">Cân đều không méo chữ</button>
                <button type="button" class="seg-btn ${d.fitMode === 'fill' ? 'active' : ''}" data-fit="fill">Khít 100% khung mẫu</button>
              </div>
            </div>
            <div class="ext-opt-checks">
              <label><input type="checkbox" id="dipShowBorderCb" ${d.showBorder ? 'checked' : ''} /> Viền khung biểu mẫu</label>
              <label><input type="checkbox" id="dipSharpenCb" ${d.sharpen ? 'checked' : ''} /> Tăng nét chữ &amp; hoa văn</label>
              <label><input type="checkbox" id="dipEnhanceLightCb" ${d.enhanceLight ? 'checked' : ''} /> Làm sáng nền ảnh chụp tối</label>
              <label><input type="checkbox" id="dipAutoRotCb" ${d.autoRotate ? 'checked' : ''} /> Tự xoay ngang</label>
            </div>
          </div>

          <div class="ext-export-bar">
            <button type="button" class="btn btn-danger" id="exportDiplomaPdfBtn" ${!item ? 'disabled' : ''}>📕 Xuất file PDF chuẩn A4 Ngang</button>
            <button type="button" class="btn btn-glass" id="exportDiplomaPngBtn" ${!item ? 'disabled' : ''}>🖼 Tải ảnh đã nắn phẳng (PNG gốc)</button>
          </div>
        </div>

        <!-- Cột xem trước A4 ngang bên phải -->
        <div class="ext-preview-col">
          <div class="ext-preview-title">📄 Xem trước Biểu mẫu Văn bằng chứng chỉ — A4 Ngang (297 × 210 mm)</div>
          <div class="ext-a4-paper landscape">
            <div class="ext-a4-frame-border" style="left:${(DIPLOMA_TPL.boxX / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;top:${(DIPLOMA_TPL.boxY / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;width:${(DIPLOMA_TPL.boxW / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;height:${(DIPLOMA_TPL.boxH / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;border:${borderStyle};">
              ${!item ? `<span class="ext-slot-empty-lbl">Khung Văn bằng / Chứng chỉ<br/>(260,9 × 170,4 mm)</span>` : ''}
            </div>
            ${item && item.exportUrl ? `
              <img class="ext-a4-diploma-img" src="${item.exportUrl}" alt="Bằng cấp đã nắn phẳng"
                style="left:${(pos.x / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;top:${(pos.y / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;width:${(pos.w / DIPLOMA_TPL.pageW * 100).toFixed(2)}%;height:${(pos.h / DIPLOMA_TPL.pageH * 100).toFixed(2)}%;" />
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderQrSubTab() {
    const q = extState.qr;
    const colors = [
      { hex: '#0f172a', label: 'Đen chuẩn' },
      { hex: '#1e3a8a', label: 'Xanh Navy' },
      { hex: '#2563eb', label: 'Xanh dương' },
      { hex: '#047857', label: 'Xanh ngọc' }
    ];

    return `
      <div class="ext-split-layout">
        <div class="ext-ctrl-col">
          <div class="ext-section-note">
            Tạo mã QR trực tiếp tại trình duyệt — <strong>tuyệt đối không quảng cáo, dùng vĩnh viễn</strong>, kèm tiêu đề sắc nét trên khung ảnh và tải xuống <strong>PNG chất lượng gốc (1600px)</strong>.
          </div>

          <div class="field-group">
            <label class="field-label">1. Chọn nguồn tạo mã QR</label>
            <div class="seg-control" id="qrModeSeg" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
              <button type="button" class="seg-btn ${q.mode === 'link' ? 'active' : ''}" data-qrmode="link">🔗 Từ Link</button>
              <button type="button" class="seg-btn ${q.mode === 'text' ? 'active' : ''}" data-qrmode="text">📝 Từ Văn bản</button>
              <button type="button" class="seg-btn ${q.mode === 'image' ? 'active' : ''}" data-qrmode="image">🖼 Từ Hình ảnh</button>
            </div>
          </div>

          ${q.mode === 'link' ? `
            <div class="field-group">
              <label class="field-label">Đường dẫn (Link khoá học, Google Form, Tài liệu...)</label>
              <input class="input-ctl" id="qrLinkInput" type="url" placeholder="https://docs.google.com/forms/..." value="${U().escapeHtml(q.linkValue)}" />
              <div class="field-hint" style="margin-top:4px;">Mã QR chứa trực tiếp link gốc, quét mở thẳng trang đích không qua trung gian quảng cáo.</div>
            </div>
          ` : ''}

          ${q.mode === 'text' ? `
            <div class="field-group">
              <label class="field-label">Nội dung văn bản (Hỗ trợ đầy đủ tiếng Việt có dấu)</label>
              <textarea class="textarea-ctl" id="qrTextInput" rows="4" placeholder="Nhập thông tin lớp học, lịch trình, mật khẩu Wi-Fi, ghi chú...">${U().escapeHtml(q.textValue)}</textarea>
              <div class="field-hint" style="margin-top:4px;">Khi quét mã, điện thoại hiển thị trực tiếp đoạn văn bản này kể cả khi không có mạng.</div>
            </div>
          ` : ''}

          ${q.mode === 'image' ? `
            <div class="field-group">
              <label class="field-label">Tải ảnh để tạo mã QR (Giữ nguyên chất lượng gốc)</label>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
                <button type="button" class="btn btn-sm btn-primary" id="qrPickImgBtn" ${q.imageUploading ? 'disabled' : ''}>
                  ${q.imageUploading ? '⏳ Đang tải ảnh lên kho riêng...' : '📤 Tải ảnh lên tạo mã QR'}
                </button>
                <input type="file" id="qrImgFileInput" accept="image/*" class="hidden" />
                ${q.imageFile ? `<button type="button" class="btn btn-xs btn-danger" id="qrClearImgBtn">✕ Xoá ảnh</button>` : ''}
              </div>
              ${q.imageFile ? `
                <div class="ext-qr-img-status">
                  <img src="${q.imageFile.dataUrl}" alt="Ảnh QR" />
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(q.imageFile.name)}</div>
                    <div class="field-hint">${q.imageFile.r2Url ? '✅ Đã lưu trên kho Cloudflare R2 riêng của bạn (không quảng cáo)' : '⚠️ Chưa kết nối được Cloudflare R2 — hãy dán link ảnh trực tiếp bên dưới'}</div>
                  </div>
                </div>
                <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;margin-top:8px;cursor:pointer;">
                  <input type="checkbox" id="qrImgViewerCb" ${q.imageUseViewerPage ? 'checked' : ''} /> Mở trang xem ảnh kèm Tiêu đề sạch (không quảng cáo)
                </label>
              ` : ''}
              <div style="margin-top:10px;">
                <label class="field-label" style="font-size:12px;">Hoặc dán sẵn đường link ảnh trực tiếp (nếu có):</label>
                <input class="input-ctl" id="qrImgDirectUrlInp" type="url" placeholder="https://..." value="${U().escapeHtml(q.imageDirectUrl)}" />
              </div>
            </div>
          ` : ''}

          <div class="form-row-2">
            <div class="field-group">
              <label class="field-label">2. Tiêu đề hiển thị trên khung QR</label>
              <input class="input-ctl" id="qrTitleInput" placeholder="VD: PHIẾU KHẢO SÁT CUỐI KHÓA" value="${U().escapeHtml(q.title)}" />
            </div>
            <div class="field-group">
              <label class="field-label">Phụ đề dưới mã QR (tuỳ chọn)</label>
              <input class="input-ctl" id="qrSubInput" placeholder="VD: Quét mã bằng Zalo hoặc Camera" value="${U().escapeHtml(q.subtitle)}" />
            </div>
          </div>

          <div class="ext-options-box">
            <div class="ext-opt-row" style="margin-bottom:8px;">
              <span>Màu mã QR:</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${colors.map((cl) => `
                  <button type="button" class="ext-color-dot ${q.fgColor === cl.hex ? 'active' : ''}" data-qrcolor="${cl.hex}" title="${cl.label}" style="background:${cl.hex};"></button>
                `).join('')}
              </div>
            </div>
            <div class="ext-opt-checks">
              <label><input type="checkbox" id="qrUseLogoCb" ${q.useLogo ? 'checked' : ''} /> Chèn Logo vào tâm mã QR</label>
              ${q.useLogo ? `
                <button type="button" class="btn btn-xs btn-glass" id="qrPickLogoBtn">🖼 Chọn logo riêng</button>
                <input type="file" id="qrLogoFileInput" accept="image/*" class="hidden" />
                ${q.customLogoUrl ? `<button type="button" class="btn btn-xs btn-glass" id="qrResetLogoBtn">Dùng logo mặc định</button>` : ''}
              ` : ''}
            </div>
          </div>

          <div class="ext-export-bar">
            <button type="button" class="btn btn-primary" id="qrBuildBtn">⚡ Tạo / Cập nhật mã QR</button>
            <button type="button" class="btn btn-success" id="qrDownloadPngBtn" ${!q.cardPngUrl ? 'disabled' : ''}>📥 Tải ảnh QR (PNG chất lượng gốc)</button>
          </div>
        </div>

        <!-- Cột xem trước mã QR bên phải -->
        <div class="ext-preview-col">
          <div class="ext-preview-title">📱 Xem trước khung ảnh QR (PNG 1600px sắc nét)</div>
          <div class="ext-qr-preview-box" id="qrPreviewStage">
            ${q.cardPngUrl
              ? `<img src="${q.cardPngUrl}" alt="Mã QR" class="ext-qr-preview-img" />
                 <div class="field-hint" style="margin-top:8px;">Mã QR chuẩn ISO • Phiên bản V${q.qrVersion} • Không quảng cáo</div>`
              : `<div class="ext-slot-empty-lbl" style="padding:48px 16px;">📱<br/>Nhập đường link, văn bản hoặc tải ảnh lên<br/>để xem trước mã QR sắc nét tại đây</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderWorkspace(containerEl) {
    if (!containerEl) return;
    const sub = extState.subTab;

    containerEl.innerHTML = `
      <div class="glass-panel workspace-card ext-workspace-card">
        <div class="card-header-bar">
          <h2 class="card-title">🧩 Chức năng mở rộng</h2>
          <div class="seg-control" id="extSubTabSeg">
            <button type="button" class="seg-btn ${sub === 'cccd' ? 'active' : ''}" data-extsub="cccd">🪪 Tạo ảnh CCCD</button>
            <button type="button" class="seg-btn ${sub === 'diploma' ? 'active' : ''}" data-extsub="diploma">🎓 Tạo bằng cấp</button>
            <button type="button" class="seg-btn ${sub === 'qr' ? 'active' : ''}" data-extsub="qr">📱 Tạo mã QR</button>
          </div>
        </div>
        <div id="extSubBody">
          ${sub === 'cccd' ? renderCccdSubTab() : (sub === 'diploma' ? renderDiplomaSubTab() : renderQrSubTab())}
        </div>
      </div>
    `;

    containerEl.querySelectorAll('#extSubTabSeg [data-extsub]').forEach((btn) => {
      btn.onclick = () => {
        extState.subTab = btn.dataset.extsub;
        renderWorkspace(containerEl);
      };
    });

    if (sub === 'cccd') bindCccdEvents(containerEl);
    else if (sub === 'diploma') bindDiplomaEvents(containerEl);
    else bindQrEvents(containerEl);
  }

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
          hostCallbacks.showToast('Đang tự động cắt viền & nắn phẳng ảnh CCCD...', 'info', 2000);
          if (files[0]) await ingestCccdFile('front', files[0]);
          if (files[1]) await ingestCccdFile('back', files[1]);
          pickBothInp.value = '';
          rerender();
          hostCallbacks.showToast('Đã cắt sát viền & đặt ảnh CCCD vào đúng khung A4!', 'success');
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
            hostCallbacks.showToast(`Đã tự cắt viền ${side === 'front' ? 'mặt trước' : 'mặt sau'} CCCD!`, 'success', 2000);
          } catch (err) {
            hostCallbacks.showToast('Lỗi đọc ảnh: ' + err.message, 'error', 3500);
          }
        };
      }
      const dropCard = containerEl.querySelector(`[data-cccd-drop="${side}"]`);
      if (dropCard) {
        dropCard.ondragover = (e) => { e.preventDefault(); dropCard.classList.add('is-dragover'); };
        dropCard.ondragleave = () => dropCard.classList.remove('is-dragover');
        dropCard.ondrop = async (e) => {
          e.preventDefault();
          dropCard.classList.remove('is-dragover');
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
        const slot = c[side];
        if (!slot || !slot.img) return;
        const rot = await rotateImageClockwise90(slot.img);
        slot.img = rot.img;
        slot.natW = rot.natW;
        slot.natH = rot.natH;
        slot.corners = detectDocumentCorners(slot.img, true);
        rebuildCccdSlotImage(side);
        rerender();
      };
    });
    containerEl.querySelectorAll('[data-cccd-del]').forEach((btn) => {
      btn.onclick = () => {
        c[btn.dataset.cccdDel] = null;
        rerender();
      };
    });

    const swapBtn = containerEl.querySelector('#cccdSwapBtn');
    if (swapBtn) {
      swapBtn.onclick = () => {
        [c.front, c.back] = [c.back, c.front];
        rerender();
      };
    }
    const clearBtn = containerEl.querySelector('#cccdClearAllBtn');
    if (clearBtn) {
      clearBtn.onclick = () => {
        c.front = null;
        c.back = null;
        rerender();
      };
    }

    const radRange = containerEl.querySelector('#cccdRadiusRange');
    if (radRange) {
      radRange.oninput = () => {
        c.cornerRadiusMm = Number(radRange.value);
        const lbl = containerEl.querySelector('#cccdRadiusVal');
        if (lbl) lbl.textContent = `${c.cornerRadiusMm.toFixed(1)} mm`;
      };
      radRange.onchange = () => {
        if (c.front) rebuildCccdSlotImage('front');
        if (c.back) rebuildCccdSlotImage('back');
        rerender();
      };
    }
    const borderCb = containerEl.querySelector('#cccdShowBorderCb');
    if (borderCb) borderCb.onchange = () => { c.showBorder = borderCb.checked; rerender(); };
    const sharpCb = containerEl.querySelector('#cccdSharpenCb');
    if (sharpCb) {
      sharpCb.onchange = () => {
        c.sharpen = sharpCb.checked;
        if (c.front) rebuildCccdSlotImage('front');
        if (c.back) rebuildCccdSlotImage('back');
        rerender();
      };
    }
    const autoRotCb = containerEl.querySelector('#cccdAutoRotCb');
    if (autoRotCb) autoRotCb.onchange = () => { c.autoRotate = autoRotCb.checked; };

    const pdfBtn = containerEl.querySelector('#exportCccdPdfBtn');
    if (pdfBtn) {
      pdfBtn.onclick = () => {
        try {
          const fname = exportCccdPdf();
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
          hostCallbacks.showToast('Đang tự động nhận diện 4 góc & nắn phẳng văn bằng...', 'info', 2000);
          await ingestDiplomaFile(f);
          fileInp.value = '';
          rerender();
          hostCallbacks.showToast('Đã nắn phẳng bằng cấp chuẩn hình chữ nhật & đặt vào khung A4 ngang!', 'success', 2600);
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
          mountCornerEditorCanvas(cvs, d.item, () => {
            rebuildDiplomaImage();
            const imgPreview = containerEl.querySelector('.ext-a4-diploma-img');
            if (imgPreview && d.item && d.item.exportUrl) {
              const pos = computeDiplomaPlacementMm(d.item);
              imgPreview.src = d.item.exportUrl;
              imgPreview.style.left = `${(pos.x / DIPLOMA_TPL.pageW * 100).toFixed(2)}%`;
              imgPreview.style.top = `${(pos.y / DIPLOMA_TPL.pageH * 100).toFixed(2)}%`;
              imgPreview.style.width = `${(pos.w / DIPLOMA_TPL.pageW * 100).toFixed(2)}%`;
              imgPreview.style.height = `${(pos.h / DIPLOMA_TPL.pageH * 100).toFixed(2)}%`;
            }
          });
        });
      }
    }

    const autoBtn = containerEl.querySelector('#dipAutoDetectBtn');
    if (autoBtn) {
      autoBtn.onclick = () => {
        if (!d.item) return;
        d.item.corners = detectDocumentCorners(d.item.img, false);
        rebuildDiplomaImage();
        rerender();
        hostCallbacks.showToast('Đã tự nhận diện lại 4 góc bằng cấp!', 'info', 1800);
      };
    }
    const rotBtn = containerEl.querySelector('#dipRotate90Btn');
    if (rotBtn) {
      rotBtn.onclick = async () => {
        if (!d.item) return;
        const rot = await rotateImageClockwise90(d.item.img);
        d.item.img = rot.img;
        d.item.natW = rot.natW;
        d.item.natH = rot.natH;
        d.item.corners = detectDocumentCorners(d.item.img, false);
        rebuildDiplomaImage();
        rerender();
      };
    }
    const resetBtn = containerEl.querySelector('#dipResetFullBtn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (!d.item) return;
        d.item.corners = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
        rebuildDiplomaImage();
        rerender();
      };
    }
    const clearBtn = containerEl.querySelector('#dipClearBtn');
    if (clearBtn) {
      clearBtn.onclick = () => { d.item = null; rerender(); };
    }

    containerEl.querySelectorAll('#dipFitModeSeg [data-fit]').forEach((b) => {
      b.onclick = () => {
        d.fitMode = b.dataset.fit;
        if (d.item) rebuildDiplomaImage();
        rerender();
      };
    });
    const borderCb = containerEl.querySelector('#dipShowBorderCb');
    if (borderCb) borderCb.onchange = () => { d.showBorder = borderCb.checked; rerender(); };
    const sharpCb = containerEl.querySelector('#dipSharpenCb');
    if (sharpCb) sharpCb.onchange = () => { d.sharpen = sharpCb.checked; if (d.item) rebuildDiplomaImage(); rerender(); };
    const lightCb = containerEl.querySelector('#dipEnhanceLightCb');
    if (lightCb) lightCb.onchange = () => { d.enhanceLight = lightCb.checked; if (d.item) rebuildDiplomaImage(); rerender(); };
    const autoRotCb = containerEl.querySelector('#dipAutoRotCb');
    if (autoRotCb) autoRotCb.onchange = () => { d.autoRotate = autoRotCb.checked; };

    const pdfBtn = containerEl.querySelector('#exportDiplomaPdfBtn');
    if (pdfBtn) {
      pdfBtn.onclick = () => {
        try {
          const fname = exportDiplomaPdf();
          hostCallbacks.showToast(`Xuất file "${fname}" thành công!`, 'success', 2600);
        } catch (err) {
          hostCallbacks.showToast(err.message, 'error', 3600);
        }
      };
    }
    const pngBtn = containerEl.querySelector('#exportDiplomaPngBtn');
    if (pngBtn) {
      pngBtn.onclick = () => {
        if (!d.item || !d.item.exportUrl) return;
        const fname = safeDownloadFilename(`Bằng cấp ${buildTodayFileSuffix()}`, 'png');
        triggerDataUrlDownload(d.item.exportUrl, fname);
        hostCallbacks.showToast(`Đã tải "${fname}" chất lượng gốc!`, 'success', 2200);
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
            ? `<img src="${q.cardPngUrl}" alt="Mã QR" class="ext-qr-preview-img" />
               <div class="field-hint" style="margin-top:8px;">Mã QR chuẩn ISO • Phiên bản V${q.qrVersion} • Không quảng cáo</div>`
            : `<div class="ext-slot-empty-lbl" style="padding:48px 16px;">📱<br/>Nhập đường link, văn bản hoặc tải ảnh lên<br/>để xem trước mã QR sắc nét tại đây</div>`;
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
          const baseOrigin = window.location.origin;
          const tParam = q.title.trim() ? `&title=${encodeURIComponent(q.title.trim())}` : '';
          q.imageFile.viewUrl = `${baseOrigin}/api/r2?key=${encodeURIComponent(q.imageFile.r2Key)}&view=1${tParam}`;
        }
        scheduleLiveQr();
      };
    }

    const subInp = containerEl.querySelector('#qrSubInput');
    if (subInp) subInp.oninput = () => { q.subtitle = subInp.value; scheduleLiveQr(); };

    const directUrlInp = containerEl.querySelector('#qrImgDirectUrlInp');
    if (directUrlInp) directUrlInp.oninput = () => { q.imageDirectUrl = directUrlInp.value; scheduleLiveQr(); };

    const viewerCb = containerEl.querySelector('#qrImgViewerCb');
    if (viewerCb) {
      viewerCb.onchange = () => {
        q.imageUseViewerPage = viewerCb.checked;
        updateQrPreviewOnly(false);
      };
    }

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
            hostCallbacks.showToast('Không kết nối được kho Cloudflare R2 (hãy dán link ảnh trực tiếp nếu đang chạy cục bộ).', 'error', 4000);
          }
        } catch (err) {
          q.imageUploading = false;
          rerender();
          hostCallbacks.showToast('Lỗi xử lý ảnh QR: ' + err.message, 'error', 3600);
        }
      };
    }

    const clrImgBtn = containerEl.querySelector('#qrClearImgBtn');
    if (clrImgBtn) {
      clrImgBtn.onclick = () => {
        q.imageFile = null;
        q.cardPngUrl = '';
        rerender();
      };
    }

    containerEl.querySelectorAll('[data-qrcolor]').forEach((dot) => {
      dot.onclick = () => {
        q.fgColor = dot.dataset.qrcolor;
        rerender();
        updateQrPreviewOnly(false);
      };
    });

    const useLogoCb = containerEl.querySelector('#qrUseLogoCb');
    if (useLogoCb) {
      useLogoCb.onchange = () => {
        q.useLogo = useLogoCb.checked;
        rerender();
        updateQrPreviewOnly(false);
      };
    }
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
    if (resetLogoBtn) {
      resetLogoBtn.onclick = () => {
        q.customLogoUrl = '';
        rerender();
        updateQrPreviewOnly(false);
      };
    }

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
    generateQrMatrix
  };
})();
