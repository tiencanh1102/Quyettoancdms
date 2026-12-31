window.CertificateBuilder = (() => {
  const BLUE_INK = '#2F5496'; // Màu xanh chuẩn theo file mẫu Word (RGB 47, 84, 150)
  const STYLES_STORAGE_KEY = 'qtdt_cert_styles_v2';
  const FRAME_DEFAULT_STORAGE_KEY = 'qtdt_cert_frame_default_v1';
  const CUSTOM_FONTS_DB_KEY = 'customCertFonts';
  const DEFAULT_STAMP_OFFSET_X_MM = -21;  // Chuẩn quy định văn thư: con dấu chùm lên 1/3 chữ ký phía bên trái
  const DEFAULT_STAMP_OFFSET_Y_MM = -2.5; // Căn tâm con dấu hài hoà với chữ ký, không đè tên người ký
  const DEFAULT_STAMP_DIAMETER_MM = 36;

  // ==================== 15 MẪU KHUNG VIỀN CHỨNG CHỈ VECTOR CAO CẤP ====================
  const CERT_FRAME_TEMPLATES = [
    { id: 'classic_gold_double',  name: '01. Cổ điển Vàng Kim',     defaultColor: '#B8860B', accent: '#E5C158' },
    { id: 'navy_royal',           name: '02. Xanh Navy Hoàng Gia',  defaultColor: '#2F5496', accent: '#C99A2E' },
    { id: 'red_heritage',         name: '03. Đỏ Son Bằng Khen',     defaultColor: '#B91C1C', accent: '#CA8A04' },
    { id: 'greek_meander',        name: '04. Hồi Văn Truyền Thống', defaultColor: '#9A6B16', accent: '#D4AF37' },
    { id: 'ornate_corner',        name: '05. Hoa Góc Tân Cổ Điển',  defaultColor: '#1E3A8A', accent: '#B8860B' },
    { id: 'ribbon_corner',        name: '06. Ruy-băng Hiện Đại',    defaultColor: '#2F5496', accent: '#D97706' },
    { id: 'diamond_filigree',     name: '07. Hạt Kim Cương',        defaultColor: '#8B5A2B', accent: '#D4AF37' },
    { id: 'bamboo_emerald',       name: '08. Bo Góc Thanh Lịch',    defaultColor: '#0F766E', accent: '#C99A2E' },
    { id: 'minimal_exec',         name: '09. Tối Giản ISO',         defaultColor: '#1E293B', accent: '#2F5496' },
    { id: 'imperial_scroll',      name: '10. Triện Cổ Bốn Góc',     defaultColor: '#991B1B', accent: '#B45309' },
    { id: 'gold_bevel_navy',      name: '11. Góc Vàng Đa Giác',     defaultColor: '#31384D', accent: '#C99D42' },
    { id: 'crimson_black_ribbon', name: '12. Đa Góc Đỏ Vàng',       defaultColor: '#B91C1C', accent: '#F0B429' },
    { id: 'art_deco_weave',       name: '13. Đan Dây Art Deco',     defaultColor: '#2B6A94', accent: '#6495B8' },
    { id: 'layered_geo_navy',     name: '14. Đa Tầng Hình Học',     defaultColor: '#1B2A4A', accent: '#D4A745' },
    { id: 'art_deco_royal',       name: '15. Art Deco Hoàng Gia',   defaultColor: '#1E293B', accent: '#C99D42' }
  ];

  const DEFAULT_FRAME_CFG = {
    enabled: false,
    styleId: 'classic_gold_double',
    color: '#B8860B',
    thickness: 1.0,
    single: { left: 10, right: 10, top: 12, bottom: 12 },
    half:   { left: 10, right: 10, top: 6,  bottom: 6 }
  };

  function clampFrameInsets(ins, isHalf) {
    const src = ins || {};
    const maxX = 45;
    const maxY = isHalf ? 24 : 60;
    const minM = 2.5;
    let left = Math.max(minM, Math.min(maxX, Number.isFinite(Number(src.left)) ? Number(src.left) : 10));
    let right = Math.max(minM, Math.min(maxX, Number.isFinite(Number(src.right)) ? Number(src.right) : 10));
    let top = Math.max(minM, Math.min(maxY, Number.isFinite(Number(src.top)) ? Number(src.top) : (isHalf ? 6 : 12)));
    let bottom = Math.max(minM, Math.min(maxY, Number.isFinite(Number(src.bottom)) ? Number(src.bottom) : (isHalf ? 6 : 12)));
    if (210 - left - right < 110) {
      const ex = (110 - (210 - left - right)) / 2;
      left = Math.max(minM, left - ex);
      right = Math.max(minM, right - ex);
    }
    const slotH = isHalf ? 148.5 : 297;
    const minH = isHalf ? 90 : 140;
    if (slotH - top - bottom < minH) {
      const ex = (minH - (slotH - top - bottom)) / 2;
      top = Math.max(minM, top - ex);
      bottom = Math.max(minM, bottom - ex);
    }
    return {
      left: Math.round(left * 10) / 10,
      right: Math.round(right * 10) / 10,
      top: Math.round(top * 10) / 10,
      bottom: Math.round(bottom * 10) / 10
    };
  }

  function normalizeFrameConfig(raw) {
    const r = (raw && typeof raw === 'object') ? raw : {};
    const validId = CERT_FRAME_TEMPLATES.some((t) => t.id === r.styleId) ? r.styleId : DEFAULT_FRAME_CFG.styleId;
    const tpl = CERT_FRAME_TEMPLATES.find((t) => t.id === validId) || CERT_FRAME_TEMPLATES[0];
    return {
      enabled: !!r.enabled,
      styleId: validId,
      color: (typeof r.color === 'string' && /^#[0-9a-f]{6}$/i.test(r.color)) ? r.color : tpl.defaultColor,
      thickness: Math.max(0.6, Math.min(2.0, Number(r.thickness) || 1.0)),
      single: clampFrameInsets(r.single, false),
      half: clampFrameInsets(r.half, true)
    };
  }

  function loadDefaultFrameLocal() {
    try {
      const raw = localStorage.getItem(FRAME_DEFAULT_STORAGE_KEY);
      if (raw) return normalizeFrameConfig(JSON.parse(raw));
    } catch (_) {}
    return normalizeFrameConfig(DEFAULT_FRAME_CFG);
  }

  function saveDefaultFrameLocal(cfg) {
    try {
      localStorage.setItem(FRAME_DEFAULT_STORAGE_KEY, JSON.stringify(normalizeFrameConfig(cfg)));
    } catch (_) {}
  }

  function getActiveFrameInsets(frameCfg, isHalf) {
    return clampFrameInsets(isHalf ? frameCfg.half : frameCfg.single, isHalf);
  }

  // ==================== BỘ VẼ 10 KHUNG CHỨNG CHỈ: SVG (XEM TRƯỚC / ZOOM / THUMBNAIL) & CANVAS 2D (PDF 240 DPI) ====================
  function buildFrameSvgMarkup(frameCfg, wMm, hMm, isThumb = false) {
    const tpl = CERT_FRAME_TEMPLATES.find((t) => t.id === frameCfg.styleId) || CERT_FRAME_TEMPLATES[0];
    const c1 = frameCfg.color || tpl.defaultColor;
    const c2 = tpl.accent || '#D4AF37';
    const th = (Number(frameCfg.thickness) || 1.0) * (isThumb ? 1.55 : 1.0);
    const W = Math.max(20, Number(wMm) || 190);
    const H = Math.max(20, Number(hMm) || 273);
    const pad = Math.min(W, H) * 0.015;
    const x0 = pad, y0 = pad, x1 = W - pad, y1 = H - pad;
    const fw = x1 - x0, fh = y1 - y0;
    const s = Math.min(fw, fh);
    const parts = [];

    const rectEl = (x, y, w, h, stroke, sw, rx = 0, fill = 'none', dash = '') =>
      `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${Math.max(0.5, w).toFixed(2)}" height="${Math.max(0.5, h).toFixed(2)}" rx="${rx.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}"${dash ? ` stroke-dasharray="${dash}"` : ''} />`;
    const lineEl = (ax, ay, bx, by, stroke, sw) =>
      `<line x1="${ax.toFixed(2)}" y1="${ay.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" />`;
    const polyEl = (pts, fill, stroke = 'none', sw = 0) =>
      `<polygon points="${pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" />`;
    const pathEl = (d, stroke, sw, fill = 'none') =>
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" />`;
    const circEl = (cx, cy, r, fill, stroke = 'none', sw = 0) =>
      `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" />`;

    const id = tpl.id;
    if (id === 'classic_gold_double') {
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(5.5, s * 0.055);
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.45 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.55 * th));
      parts.push(rectEl(x0 + g * 1.55, y0 + g * 1.55, fw - g * 3.1, fh - g * 3.1, c1, 0.35 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(pathEl(`M${cx + dx * g} ${cy + dy * cs} L${cx + dx * g} ${cy + dy * g} L${cx + dx * cs} ${cy + dy * g}`, c1, 1.2 * th));
        parts.push(rectEl(cx + (dx > 0 ? g * 0.3 : -g * 1.6), cy + (dy > 0 ? g * 0.3 : -g * 1.6), g * 1.3, g * 1.3, c1, 0.45 * th, 0, c2));
      });
    } else if (id === 'navy_royal') {
      const g = Math.max(2.4, s * 0.022);
      const cs = Math.max(6, s * 0.065);
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.8 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.7 * th));
      parts.push(rectEl(x0 + g * 1.7, y0 + g * 1.7, fw - g * 3.4, fh - g * 3.4, c1, 0.4 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(polyEl([[cx, cy], [cx + dx * cs, cy], [cx + dx * (cs - g), cy + dy * g], [cx + dx * g, cy + dy * g], [cx + dx * g, cy + dy * (cs - g)], [cx, cy + dy * cs]], c2));
        parts.push(circEl(cx + dx * g * 2.1, cy + dy * g * 2.1, Math.max(0.7, g * 0.34), c1));
      });
    } else if (id === 'red_heritage') {
      const g = Math.max(2.4, s * 0.022);
      const cs = Math.max(6, s * 0.06);
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.55 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.8 * th));
      parts.push(rectEl(x0 + g * 1.8, y0 + g * 1.8, fw - g * 3.6, fh - g * 3.6, c1, 0.35 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(pathEl(`M${cx + dx * cs} ${cy + dy * g * 0.3} Q${cx + dx * g * 2.4} ${cy + dy * g * 2.4} ${cx + dx * g * 0.3} ${cy + dy * cs}`, c1, 0.9 * th));
        parts.push(polyEl([[cx + dx * g * 1.2, cy + dy * g * 0.4], [cx + dx * g * 2.0, cy + dy * g * 1.2], [cx + dx * g * 1.2, cy + dy * g * 2.0], [cx + dx * g * 0.4, cy + dy * g * 1.2]], c2, c1, 0.3 * th));
      });
    } else if (id === 'greek_meander') {
      const band = Math.max(3.6, s * 0.03);
      parts.push(rectEl(x0, y0, fw, fh, c1, 0.95 * th));
      parts.push(rectEl(x0 + band, y0 + band, fw - band * 2, fh - band * 2, c1, 0.95 * th));
      parts.push(rectEl(x0 + band + 1.2, y0 + band + 1.2, fw - (band + 1.2) * 2, fh - (band + 1.2) * 2, c2, 0.4 * th));
      const targetStep = Math.max(4.5, band * 1.35);
      const spanX = Math.max(10, fw - band * 2);
      const spanY = Math.max(10, fh - band * 2);
      const cntX = Math.max(4, Math.round(spanX / targetStep));
      const cntY = Math.max(4, Math.round(spanY / targetStep));
      const stepX = spanX / cntX;
      const stepY = spanY / cntY;
      const drawZig = (px, py, ux, uy, nx, ny, count, stp) => {
        let d = '';
        for (let i = 0; i < count; i++) {
          const bx = px + ux * (i * stp);
          const by = py + uy * (i * stp);
          const p1x = bx + nx * (band * 0.22), p1y = by + ny * (band * 0.22);
          const p2x = bx + ux * (stp * 0.72) + nx * (band * 0.22), p2y = by + uy * (stp * 0.72) + ny * (band * 0.22);
          const p3x = bx + ux * (stp * 0.72) + nx * (band * 0.78), p3y = by + uy * (stp * 0.72) + ny * (band * 0.78);
          const p4x = bx + ux * (stp * 0.28) + nx * (band * 0.78), p4y = by + uy * (stp * 0.28) + ny * (band * 0.78);
          const p5x = bx + ux * (stp * 0.28) + nx * (band * 0.50), p5y = by + uy * (stp * 0.28) + ny * (band * 0.50);
          d += `M${p1x.toFixed(2)} ${p1y.toFixed(2)} L${p2x.toFixed(2)} ${p2y.toFixed(2)} L${p3x.toFixed(2)} ${p3y.toFixed(2)} L${p4x.toFixed(2)} ${p4y.toFixed(2)} L${p5x.toFixed(2)} ${p5y.toFixed(2)} `;
        }
        if (d) parts.push(pathEl(d, c1, 0.55 * th));
      };
      drawZig(x0 + band, y0, 1, 0, 0, 1, cntX, stepX);
      drawZig(x0 + band, y1, 1, 0, 0, -1, cntX, stepX);
      drawZig(x0, y0 + band, 0, 1, 1, 0, cntY, stepY);
      drawZig(x1, y0 + band, 0, 1, -1, 0, cntY, stepY);
      [[x0, y0], [x1 - band, y0], [x1 - band, y1 - band], [x0, y1 - band]].forEach(([cx, cy]) => {
        parts.push(rectEl(cx + band * 0.22, cy + band * 0.22, band * 0.56, band * 0.56, c1, 0.5 * th, 0, c2));
      });
    } else if (id === 'ornate_corner') {
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(9, s * 0.095);
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.15 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.5 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(pathEl(`M${cx + dx * g} ${cy + dy * cs} C${cx + dx * g} ${cy + dy * cs * 0.35}, ${cx + dx * cs * 0.35} ${cy + dy * g}, ${cx + dx * cs} ${cy + dy * g}`, c1, 1.25 * th));
        parts.push(pathEl(`M${cx + dx * g * 1.9} ${cy + dy * cs * 0.78} Q${cx + dx * g * 2.2} ${cy + dy * g * 2.2} ${cx + dx * cs * 0.78} ${cy + dy * g * 1.9}`, c2, 0.75 * th));
        parts.push(circEl(cx + dx * g * 1.7, cy + dy * g * 1.7, Math.max(0.85, g * 0.42), c1));
      });
    } else if (id === 'ribbon_corner') {
      const cs = Math.max(10, s * 0.11);
      const g = Math.max(2.2, s * 0.018);
      parts.push(rectEl(x0, y0, fw, fh, c1, 0.85 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.45 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(polyEl([[cx, cy], [cx + dx * cs, cy], [cx, cy + dy * cs]], c1));
        parts.push(polyEl([[cx + dx * (cs * 0.56), cy], [cx + dx * (cs * 0.76), cy], [cx, cy + dy * (cs * 0.76)], [cx, cy + dy * (cs * 0.56)]], c2));
      });
    } else if (id === 'diamond_filigree') {
      const g = Math.max(2.8, s * 0.025);
      parts.push(rectEl(x0, y0, fw, fh, c1, 0.9 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c1, 0.65 * th));
      const step = Math.max(4.5, g * 1.85);
      const r = g * 0.36;
      const addDiamond = (cx, cy) => parts.push(polyEl([[cx, cy - r], [cx + r * 1.15, cy], [cx, cy + r], [cx - r * 1.15, cy]], c2, c1, 0.25 * th));
      for (let x = x0 + g + step * 0.5; x < x1 - g - step * 0.2; x += step) {
        addDiamond(x, y0 + g * 0.5);
        addDiamond(x, y1 - g * 0.5);
      }
      for (let y = y0 + g + step * 0.5; y < y1 - g - step * 0.2; y += step) {
        addDiamond(x0 + g * 0.5, y);
        addDiamond(x1 - g * 0.5, y);
      }
      [[x0 + g * 0.5, y0 + g * 0.5], [x1 - g * 0.5, y0 + g * 0.5], [x1 - g * 0.5, y1 - g * 0.5], [x0 + g * 0.5, y1 - g * 0.5]].forEach(([cx, cy]) => {
        parts.push(circEl(cx, cy, g * 0.38, c1));
      });
    } else if (id === 'bamboo_emerald') {
      const rx = Math.max(4.5, s * 0.04);
      const g = Math.max(2.4, s * 0.022);
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.35 * th, rx));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.55 * th, Math.max(1.5, rx - g * 0.7)));
      [[x0 + rx * 0.65, y0 + rx * 0.65], [x1 - rx * 0.65, y0 + rx * 0.65], [x1 - rx * 0.65, y1 - rx * 0.65], [x0 + rx * 0.65, y1 - rx * 0.65]].forEach(([cx, cy]) => {
        parts.push(circEl(cx, cy, Math.max(1.0, g * 0.45), c2, c1, 0.4 * th));
      });
    } else if (id === 'minimal_exec') {
      const g = Math.max(2.0, s * 0.018);
      const cs = Math.max(8, s * 0.085);
      parts.push(rectEl(x0 + g * 0.5, y0 + g * 0.5, fw - g, fh - g, c1, 0.45 * th));
      parts.push(rectEl(x0 + g * 1.4, y0 + g * 1.4, fw - g * 2.8, fh - g * 2.8, c2, 0.35 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(pathEl(`M${cx} ${cy + dy * cs} L${cx} ${cy} L${cx + dx * cs} ${cy}`, c1, 1.75 * th));
      });
    } else if (id === 'imperial_scroll') {
      // 10. Triện Cổ Bốn Góc
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(7.5, s * 0.075);
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.35 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.5 * th));
      parts.push(rectEl(x0 + g * 2.1, y0 + g * 2.1, fw - g * 4.2, fh - g * 4.2, c1, 0.7 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        const bx = cx + dx * g * 2.1, by = cy + dy * g * 2.1;
        const p = cs * 0.55;
        parts.push(pathEl(`M${bx} ${by + dy * p} L${bx + dx * p} ${by + dy * p} L${bx + dx * p} ${by}`, c1, 0.85 * th));
        parts.push(lineEl(bx + dx * p * 0.45, by, bx + dx * p * 0.45, by + dy * p * 0.45, c2, 0.6 * th));
        parts.push(lineEl(bx, by + dy * p * 0.45, bx + dx * p * 0.45, by + dy * p * 0.45, c2, 0.6 * th));
      });
    } else if (id === 'gold_bevel_navy') {
      // 11. Góc Vàng Đa Giác (viền dày màu than/navy + 4 góc chữ L vát nổi vàng kim 2 tông sang trọng)
      const band = Math.max(4.6, s * 0.046) * (0.72 + 0.28 * th);
      const gap = Math.max(1.8, s * 0.015);
      const arm = Math.max(14, s * 0.145);
      const leg = Math.max(4.2, s * 0.042);
      // 4 thanh viền đặc bao quanh
      parts.push(polyEl([[x0, y0], [x1, y0], [x1 - band, y0 + band], [x0 + band, y0 + band]], c1));
      parts.push(polyEl([[x1, y0], [x1, y1], [x1 - band, y1 - band], [x1 - band, y0 + band]], c1));
      parts.push(polyEl([[x1, y1], [x0, y1], [x0 + band, y1 - band], [x1 - band, y1 - band]], c1));
      parts.push(polyEl([[x0, y1], [x0, y0], [x0 + band, y0 + band], [x0 + band, y1 - band]], c1));
      // 4 góc chữ L vàng kim 2 mảng sáng/tối vát 45°
      const c2Light = '#E2C16B';
      const ix0 = x0 + band + gap, iy0 = y0 + band + gap;
      const ix1 = x1 - band - gap, iy1 = y1 - band - gap;
      [[ix0, iy0, 1, 1], [ix1, iy0, -1, 1], [ix1, iy1, -1, -1], [ix0, iy1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        // Cánh ngang (tông sáng)
        parts.push(polyEl([
          [cx, cy],
          [cx + dx * arm, cy],
          [cx + dx * (arm - leg * 0.85), cy + dy * leg],
          [cx + dx * leg, cy + dy * leg]
        ], c2Light));
        // Cánh dọc (tông đậm tạo khối 3D vát)
        parts.push(polyEl([
          [cx, cy],
          [cx + dx * leg, cy + dy * leg],
          [cx + dx * leg, cy + dy * (arm - leg * 0.85)],
          [cx, cy + dy * arm]
        ], c2));
      });
    } else if (id === 'crimson_black_ribbon') {
      // 12. Đa Góc Đỏ Vàng (viền băng đỏ rực vát chéo phối góc đen & chỉ vàng kim sắc nét)
      const b = Math.max(4.4, s * 0.044) * (0.72 + 0.28 * th);
      const bDark = b * 0.68;
      const splitX = fw * 0.74;
      const splitY = fh * 0.16;
      const ch = b * 1.15;
      const blk = '#111827';
      // Góc Đen trên-phải & dưới-trái
      parts.push(polyEl([
        [x0 + splitX - ch * 0.3, y0],
        [x1, y0],
        [x1, y0 + splitY + ch * 0.3],
        [x1 - bDark, y0 + splitY + ch * 0.3],
        [x1 - bDark, y0 + bDark],
        [x0 + splitX - ch * 0.3, y0 + bDark]
      ], blk));
      parts.push(polyEl([
        [x1 - splitX + ch * 0.3, y1],
        [x0, y1],
        [x0, y1 - splitY - ch * 0.3],
        [x0 + bDark, y1 - splitY - ch * 0.3],
        [x0 + bDark, y1 - bDark],
        [x1 - splitX + ch * 0.3, y1 - bDark]
      ], blk));
      // Mảng Đỏ lớn trên-trái (chữ L vát chéo 2 đầu)
      parts.push(polyEl([
        [x0, y0],
        [x0 + splitX + ch * 0.45, y0],
        [x0 + splitX - ch * 0.55, y0 + b],
        [x0 + b, y0 + b],
        [x0 + b, y1 - splitY - ch * 0.55],
        [x0, y1 - splitY + ch * 0.45]
      ], c1));
      // Mảng Đỏ lớn dưới-phải (chữ L đối xứng vát chéo 2 đầu)
      parts.push(polyEl([
        [x1, y1],
        [x1 - splitX - ch * 0.45, y1],
        [x1 - splitX + ch * 0.55, y1 - b],
        [x1 - b, y1 - b],
        [x1 - b, y0 + splitY + ch * 0.55],
        [x1, y0 + splitY - ch * 0.45]
      ], c1));
      // Đường chỉ vàng kim chạy khép kín dọc theo mép trong của cả 2 mảng đỏ & đen!
      const trim = [
        `M${(x0 + b).toFixed(2)} ${(y0 + b).toFixed(2)}`,
        `L${(x0 + splitX - ch * 0.55).toFixed(2)} ${(y0 + b).toFixed(2)}`,
        `L${(x0 + splitX + ch * 0.45).toFixed(2)} ${(y0 + bDark).toFixed(2)}`,
        `L${(x1 - bDark).toFixed(2)} ${(y0 + bDark).toFixed(2)}`,
        `L${(x1 - bDark).toFixed(2)} ${(y0 + splitY - ch * 0.45).toFixed(2)}`,
        `L${(x1 - b).toFixed(2)} ${(y0 + splitY + ch * 0.55).toFixed(2)}`,
        `L${(x1 - b).toFixed(2)} ${(y1 - b).toFixed(2)}`,
        `L${(x1 - splitX + ch * 0.55).toFixed(2)} ${(y1 - b).toFixed(2)}`,
        `L${(x1 - splitX - ch * 0.45).toFixed(2)} ${(y1 - bDark).toFixed(2)}`,
        `L${(x0 + bDark).toFixed(2)} ${(y1 - bDark).toFixed(2)}`,
        `L${(x0 + bDark).toFixed(2)} ${(y1 - splitY + ch * 0.45).toFixed(2)}`,
        `L${(x0 + b).toFixed(2)} ${(y1 - splitY - ch * 0.55).toFixed(2)} Z`
      ].join(' ');
      parts.push(pathEl(trim, c2, 1.05 * th));
      // Đường phân cách chéo vàng giữa đỏ & đen
      parts.push(lineEl(x0 + splitX + ch * 0.45, y0, x0 + splitX - ch * 0.55, y0 + b, c2, 0.9 * th));
      parts.push(lineEl(x1, y0 + splitY - ch * 0.45, x1 - b, y0 + splitY + ch * 0.55, c2, 0.9 * th));
      parts.push(lineEl(x1 - splitX - ch * 0.45, y1, x1 - splitX + ch * 0.55, y1 - b, c2, 0.9 * th));
      parts.push(lineEl(x0, y1 - splitY + ch * 0.45, x0 + b, y1 - splitY - ch * 0.55, c2, 0.9 * th));
    } else if (id === 'art_deco_weave') {
      // 13. Đan Dây Art Deco (hai đường song song đan ô vuông lồng nhau thanh mảnh ở 4 góc)
      const g = Math.max(2.0, s * 0.017);
      const u = Math.max(4.6, s * 0.042);
      const sw = 0.72 * th;
      // 2 đường thẳng song song chạy giữa 4 góc (chừa khoảng u*2.2 ở mỗi góc để nối họa tiết đan dây)
      const inset = u * 2.15;
      // Cạnh trên & dưới
      parts.push(lineEl(x0 + inset, y0 + g, x1 - inset, y0 + g, c1, sw));
      parts.push(lineEl(x0 + inset, y0 + g * 2.2, x1 - inset, y0 + g * 2.2, c1, sw));
      parts.push(lineEl(x0 + inset, y1 - g, x1 - inset, y1 - g, c1, sw));
      parts.push(lineEl(x0 + inset, y1 - g * 2.2, x1 - inset, y1 - g * 2.2, c1, sw));
      // Cạnh trái & phải
      parts.push(lineEl(x0 + g, y0 + inset, x0 + g, y1 - inset, c1, sw));
      parts.push(lineEl(x0 + g * 2.2, y0 + inset, x0 + g * 2.2, y1 - inset, c1, sw));
      parts.push(lineEl(x1 - g, y0 + inset, x1 - g, y1 - inset, c1, sw));
      parts.push(lineEl(x1 - g * 2.2, y0 + inset, x1 - g * 2.2, y1 - inset, c1, sw));
      // Đường chỉ mờ tinh tế sát mép trong
      parts.push(rectEl(x0 + g * 3.1, y0 + g * 3.1, fw - g * 6.2, fh - g * 6.2, c2, 0.28 * th));
      // 4 cụm đan dây Art Deco đối xứng tại 4 góc
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        // Ô vuông góc ngoài
        const ox = dx > 0 ? cx : cx - u * 1.35;
        const oy = dy > 0 ? cy : cy - u * 1.35;
        parts.push(rectEl(ox, oy, u * 1.35, u * 1.35, c1, sw));
        // Ô vuông góc trong lồng lệch (tạo hiệu ứng đan chữ thập Art Deco)
        const ix = dx > 0 ? cx + u * 0.62 : cx - u * 1.97;
        const iy = dy > 0 ? cy + u * 0.62 : cy - u * 1.97;
        parts.push(rectEl(ix, iy, u * 1.35, u * 1.35, c1, sw));
        // Thanh nối vào 2 đường song song ngang & dọc
        parts.push(pathEl(`M${(cx + dx * u * 1.35).toFixed(2)} ${(cy + dy * g).toFixed(2)} L${(cx + dx * inset).toFixed(2)} ${(cy + dy * g).toFixed(2)}`, c1, sw));
        parts.push(pathEl(`M${(cx + dx * u * 1.97).toFixed(2)} ${(cy + dy * g * 2.2).toFixed(2)} L${(cx + dx * inset).toFixed(2)} ${(cy + dy * g * 2.2).toFixed(2)}`, c1, sw));
        parts.push(pathEl(`M${(cx + dx * g).toFixed(2)} ${(cy + dy * u * 1.35).toFixed(2)} L${(cx + dx * g).toFixed(2)} ${(cy + dy * inset).toFixed(2)}`, c1, sw));
        parts.push(pathEl(`M${(cx + dx * g * 2.2).toFixed(2)} ${(cy + dy * u * 1.97).toFixed(2)} L${(cx + dx * g * 2.2).toFixed(2)} ${(cy + dy * inset).toFixed(2)}`, c1, sw));
      });
    } else if (id === 'layered_geo_navy') {
      // 14. Đa Tầng Hình Học (khối đa giác xếp tầng navy & dải ruy-băng chéo vàng kim 4 góc)
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(15, s * 0.165);
      const midTone = '#334E7B';
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.5 * th));
      parts.push(rectEl(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.7 * th));
      parts.push(rectEl(x0 + g * 1.85, y0 + g * 1.85, fw - g * 3.7, fh - g * 3.7, c1, 0.4 * th));
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        // Lớp tam giác nền lớn
        parts.push(polyEl([[cx, cy], [cx + dx * cs, cy], [cx, cy + dy * cs]], c1));
        // Lớp vát trung gian tạo chiều sâu đa tầng
        parts.push(polyEl([[cx, cy], [cx + dx * cs * 0.62, cy], [cx, cy + dy * cs * 0.62]], midTone));
        // Dải ruy-băng vàng kim kép cắt chéo góc
        parts.push(polyEl([
          [cx + dx * cs * 0.66, cy],
          [cx + dx * cs * 0.80, cy],
          [cx, cy + dy * cs * 0.80],
          [cx, cy + dy * cs * 0.66]
        ], c2));
        parts.push(lineEl(cx + dx * cs * 0.92, cy, cx, cy + dy * cs * 0.92, c2, 0.55 * th));
      });
    } else {
      // 15. art_deco_royal — Art Deco Hoàng Gia (khung vát bậc hoàng gia, chỉ đôi vàng kim & hạt thoi giữa cạnh)
      const g = Math.max(2.3, s * 0.02);
      const ch = Math.max(7.5, s * 0.072);
      const octPath = (ox0, oy0, ox1, oy1, cut) => [
        `M${(ox0 + cut).toFixed(2)} ${oy0.toFixed(2)}`,
        `L${(ox1 - cut).toFixed(2)} ${oy0.toFixed(2)}`,
        `L${ox1.toFixed(2)} ${(oy0 + cut).toFixed(2)}`,
        `L${ox1.toFixed(2)} ${(oy1 - cut).toFixed(2)}`,
        `L${(ox1 - cut).toFixed(2)} ${oy1.toFixed(2)}`,
        `L${(ox0 + cut).toFixed(2)} ${oy1.toFixed(2)}`,
        `L${ox0.toFixed(2)} ${(oy1 - cut).toFixed(2)}`,
        `L${ox0.toFixed(2)} ${(oy0 + cut).toFixed(2)} Z`
      ].join(' ');
      parts.push(rectEl(x0, y0, fw, fh, c1, 1.15 * th));
      parts.push(pathEl(octPath(x0 + g * 0.6, y0 + g * 0.6, x1 - g * 0.6, y1 - g * 0.6, ch), c2, 0.85 * th));
      parts.push(pathEl(octPath(x0 + g * 1.5, y0 + g * 1.5, x1 - g * 1.5, y1 - g * 1.5, ch * 0.82), c1, 0.55 * th));
      // 4 góc trang trí Art Deco hình quạt/khánh
      [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        parts.push(polyEl([[cx, cy], [cx + dx * ch * 0.72, cy], [cx, cy + dy * ch * 0.72]], c1));
        parts.push(lineEl(cx + dx * ch * 0.3, cy + dy * ch * 0.3, cx + dx * ch * 1.15, cy + dy * ch * 1.15, c2, 0.65 * th));
        parts.push(circEl(cx + dx * ch * 0.95, cy + dy * ch * 0.95, Math.max(0.8, g * 0.36), c2, c1, 0.3 * th));
      });
      // Hạt thoi vàng điểm nhấn tại trung điểm 4 cạnh
      const r = Math.max(1.3, g * 0.62);
      [[(x0 + x1) / 2, y0 + g * 0.6], [(x0 + x1) / 2, y1 - g * 0.6], [x0 + g * 0.6, (y0 + y1) / 2], [x1 - g * 0.6, (y0 + y1) / 2]].forEach(([mx, my]) => {
        parts.push(polyEl([[mx, my - r], [mx + r * 1.35, my], [mx, my + r], [mx - r * 1.35, my]], c2, c1, 0.35 * th));
      });
    }

    return `<svg viewBox="0 0 ${W.toFixed(2)} ${H.toFixed(2)}" preserveAspectRatio="none" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
  }

  function drawCertFrameToCanvas(ctx, slotLeftMm, slotTopMm, wMm, hMm, mmToPx, frameCfg) {
    if (!frameCfg || !frameCfg.enabled) return;
    const tpl = CERT_FRAME_TEMPLATES.find((t) => t.id === frameCfg.styleId) || CERT_FRAME_TEMPLATES[0];
    const c1 = frameCfg.color || tpl.defaultColor;
    const c2 = tpl.accent || '#D4AF37';
    const th = Number(frameCfg.thickness) || 1.0;

    const pad = Math.min(wMm, hMm) * 0.015;
    const x0 = slotLeftMm + pad, y0 = slotTopMm + pad;
    const x1 = slotLeftMm + wMm - pad, y1 = slotTopMm + hMm - pad;
    const fw = x1 - x0, fh = y1 - y0;
    const s = Math.min(fw, fh);

    const drawRect = (x, y, w, h, stroke, swMm, rxMm = 0, fill = null) => {
      const px = mmToPx(x), py = mmToPx(y), pw = mmToPx(w), ph = mmToPx(h), r = mmToPx(rxMm);
      ctx.beginPath();
      if (r > 0.5) {
        ctx.moveTo(px + r, py);
        ctx.arcTo(px + pw, py, px + pw, py + ph, r);
        ctx.arcTo(px + pw, py + ph, px, py + ph, r);
        ctx.arcTo(px, py + ph, px, py, r);
        ctx.arcTo(px, py, px + pw, py, r);
        ctx.closePath();
      } else {
        ctx.rect(px, py, pw, ph);
      }
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke && swMm > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = mmToPx(swMm); ctx.stroke(); }
    };
    const drawPoly = (pts, fill, stroke = null, swMm = 0) => {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(mmToPx(p[0]), mmToPx(p[1]));
        else ctx.lineTo(mmToPx(p[0]), mmToPx(p[1]));
      });
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke && swMm > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = mmToPx(swMm); ctx.stroke(); }
    };
    const drawCirc = (cx, cy, rMm, fill, stroke = null, swMm = 0) => {
      ctx.beginPath();
      ctx.arc(mmToPx(cx), mmToPx(cy), mmToPx(rMm), 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke && swMm > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = mmToPx(swMm); ctx.stroke(); }
    };
    const drawLine = (ax, ay, bx, by, stroke, swMm) => {
      ctx.beginPath();
      ctx.moveTo(mmToPx(ax), mmToPx(ay));
      ctx.lineTo(mmToPx(bx), mmToPx(by));
      ctx.strokeStyle = stroke;
      ctx.lineWidth = mmToPx(swMm);
      ctx.stroke();
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const id = tpl.id;
    const corners4 = [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]];

    if (id === 'classic_gold_double') {
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(5.5, s * 0.055);
      drawRect(x0, y0, fw, fh, c1, 1.45 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.55 * th);
      drawRect(x0 + g * 1.55, y0 + g * 1.55, fw - g * 3.1, fh - g * 3.1, c1, 0.35 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(mmToPx(cx + dx * g), mmToPx(cy + dy * cs));
        ctx.lineTo(mmToPx(cx + dx * g), mmToPx(cy + dy * g));
        ctx.lineTo(mmToPx(cx + dx * cs), mmToPx(cy + dy * g));
        ctx.strokeStyle = c1; ctx.lineWidth = mmToPx(1.2 * th); ctx.stroke();
        drawRect(cx + (dx > 0 ? g * 0.3 : -g * 1.6), cy + (dy > 0 ? g * 0.3 : -g * 1.6), g * 1.3, g * 1.3, c1, 0.45 * th, 0, c2);
      });
    } else if (id === 'navy_royal') {
      const g = Math.max(2.4, s * 0.022);
      const cs = Math.max(6, s * 0.065);
      drawRect(x0, y0, fw, fh, c1, 1.8 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.7 * th);
      drawRect(x0 + g * 1.7, y0 + g * 1.7, fw - g * 3.4, fh - g * 3.4, c1, 0.4 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        drawPoly([[cx, cy], [cx + dx * cs, cy], [cx + dx * (cs - g), cy + dy * g], [cx + dx * g, cy + dy * g], [cx + dx * g, cy + dy * (cs - g)], [cx, cy + dy * cs]], c2);
        drawCirc(cx + dx * g * 2.1, cy + dy * g * 2.1, Math.max(0.7, g * 0.34), c1);
      });
    } else if (id === 'red_heritage') {
      const g = Math.max(2.4, s * 0.022);
      const cs = Math.max(6, s * 0.06);
      drawRect(x0, y0, fw, fh, c1, 1.55 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.8 * th);
      drawRect(x0 + g * 1.8, y0 + g * 1.8, fw - g * 3.6, fh - g * 3.6, c1, 0.35 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(mmToPx(cx + dx * cs), mmToPx(cy + dy * g * 0.3));
        ctx.quadraticCurveTo(mmToPx(cx + dx * g * 2.4), mmToPx(cy + dy * g * 2.4), mmToPx(cx + dx * g * 0.3), mmToPx(cy + dy * cs));
        ctx.strokeStyle = c1; ctx.lineWidth = mmToPx(0.9 * th); ctx.stroke();
        drawPoly([[cx + dx * g * 1.2, cy + dy * g * 0.4], [cx + dx * g * 2.0, cy + dy * g * 1.2], [cx + dx * g * 1.2, cy + dy * g * 2.0], [cx + dx * g * 0.4, cy + dy * g * 1.2]], c2, c1, 0.3 * th);
      });
    } else if (id === 'greek_meander') {
      const band = Math.max(3.6, s * 0.03);
      drawRect(x0, y0, fw, fh, c1, 0.95 * th);
      drawRect(x0 + band, y0 + band, fw - band * 2, fh - band * 2, c1, 0.95 * th);
      drawRect(x0 + band + 1.2, y0 + band + 1.2, fw - (band + 1.2) * 2, fh - (band + 1.2) * 2, c2, 0.4 * th);
      const targetStep = Math.max(4.5, band * 1.35);
      const spanX = Math.max(10, fw - band * 2);
      const spanY = Math.max(10, fh - band * 2);
      const cntX = Math.max(4, Math.round(spanX / targetStep));
      const cntY = Math.max(4, Math.round(spanY / targetStep));
      const stepX = spanX / cntX;
      const stepY = spanY / cntY;
      const drawZig = (px, py, ux, uy, nx, ny, count, stp) => {
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const bx = px + ux * (i * stp), by = py + uy * (i * stp);
          ctx.moveTo(mmToPx(bx + nx * band * 0.22), mmToPx(by + ny * band * 0.22));
          ctx.lineTo(mmToPx(bx + ux * stp * 0.72 + nx * band * 0.22), mmToPx(by + uy * stp * 0.72 + ny * band * 0.22));
          ctx.lineTo(mmToPx(bx + ux * stp * 0.72 + nx * band * 0.78), mmToPx(by + uy * stp * 0.72 + ny * band * 0.78));
          ctx.lineTo(mmToPx(bx + ux * stp * 0.28 + nx * band * 0.78), mmToPx(by + uy * stp * 0.28 + ny * band * 0.78));
          ctx.lineTo(mmToPx(bx + ux * stp * 0.28 + nx * band * 0.50), mmToPx(by + uy * stp * 0.28 + ny * band * 0.50));
        }
        ctx.strokeStyle = c1; ctx.lineWidth = mmToPx(0.55 * th); ctx.stroke();
      };
      drawZig(x0 + band, y0, 1, 0, 0, 1, cntX, stepX);
      drawZig(x0 + band, y1, 1, 0, 0, -1, cntX, stepX);
      drawZig(x0, y0 + band, 0, 1, 1, 0, cntY, stepY);
      drawZig(x1, y0 + band, 0, 1, -1, 0, cntY, stepY);
      [[x0, y0], [x1 - band, y0], [x1 - band, y1 - band], [x0, y1 - band]].forEach(([cx, cy]) => {
        drawRect(cx + band * 0.22, cy + band * 0.22, band * 0.56, band * 0.56, c1, 0.5 * th, 0, c2);
      });
    } else if (id === 'ornate_corner') {
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(9, s * 0.095);
      drawRect(x0, y0, fw, fh, c1, 1.15 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.5 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(mmToPx(cx + dx * g), mmToPx(cy + dy * cs));
        ctx.bezierCurveTo(mmToPx(cx + dx * g), mmToPx(cy + dy * cs * 0.35), mmToPx(cx + dx * cs * 0.35), mmToPx(cy + dy * g), mmToPx(cx + dx * cs), mmToPx(cy + dy * g));
        ctx.strokeStyle = c1; ctx.lineWidth = mmToPx(1.25 * th); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(mmToPx(cx + dx * g * 1.9), mmToPx(cy + dy * cs * 0.78));
        ctx.quadraticCurveTo(mmToPx(cx + dx * g * 2.2), mmToPx(cy + dy * g * 2.2), mmToPx(cx + dx * cs * 0.78), mmToPx(cy + dy * g * 1.9));
        ctx.strokeStyle = c2; ctx.lineWidth = mmToPx(0.75 * th); ctx.stroke();
        drawCirc(cx + dx * g * 1.7, cy + dy * g * 1.7, Math.max(0.85, g * 0.42), c1);
      });
    } else if (id === 'ribbon_corner') {
      const cs = Math.max(10, s * 0.11);
      const g = Math.max(2.2, s * 0.018);
      drawRect(x0, y0, fw, fh, c1, 0.85 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.45 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        drawPoly([[cx, cy], [cx + dx * cs, cy], [cx, cy + dy * cs]], c1);
        drawPoly([[cx + dx * (cs * 0.56), cy], [cx + dx * (cs * 0.76), cy], [cx, cy + dy * (cs * 0.76)], [cx, cy + dy * (cs * 0.56)]], c2);
      });
    } else if (id === 'diamond_filigree') {
      const g = Math.max(2.8, s * 0.025);
      drawRect(x0, y0, fw, fh, c1, 0.9 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c1, 0.65 * th);
      const step = Math.max(4.5, g * 1.85);
      const r = g * 0.36;
      const addD = (cx, cy) => drawPoly([[cx, cy - r], [cx + r * 1.15, cy], [cx, cy + r], [cx - r * 1.15, cy]], c2, c1, 0.25 * th);
      for (let x = x0 + g + step * 0.5; x < x1 - g - step * 0.2; x += step) { addD(x, y0 + g * 0.5); addD(x, y1 - g * 0.5); }
      for (let y = y0 + g + step * 0.5; y < y1 - g - step * 0.2; y += step) { addD(x0 + g * 0.5, y); addD(x1 - g * 0.5, y); }
      [[x0 + g * 0.5, y0 + g * 0.5], [x1 - g * 0.5, y0 + g * 0.5], [x1 - g * 0.5, y1 - g * 0.5], [x0 + g * 0.5, y1 - g * 0.5]].forEach(([cx, cy]) => {
        drawCirc(cx, cy, g * 0.38, c1);
      });
    } else if (id === 'bamboo_emerald') {
      const rx = Math.max(4.5, s * 0.04);
      const g = Math.max(2.4, s * 0.022);
      drawRect(x0, y0, fw, fh, c1, 1.35 * th, rx);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.55 * th, Math.max(1.5, rx - g * 0.7));
      [[x0 + rx * 0.65, y0 + rx * 0.65], [x1 - rx * 0.65, y0 + rx * 0.65], [x1 - rx * 0.65, y1 - rx * 0.65], [x0 + rx * 0.65, y1 - rx * 0.65]].forEach(([cx, cy]) => {
        drawCirc(cx, cy, Math.max(1.0, g * 0.45), c2, c1, 0.4 * th);
      });
    } else if (id === 'minimal_exec') {
      const g = Math.max(2.0, s * 0.018);
      const cs = Math.max(8, s * 0.085);
      drawRect(x0 + g * 0.5, y0 + g * 0.5, fw - g, fh - g, c1, 0.45 * th);
      drawRect(x0 + g * 1.4, y0 + g * 1.4, fw - g * 2.8, fh - g * 2.8, c2, 0.35 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(mmToPx(cx), mmToPx(cy + dy * cs));
        ctx.lineTo(mmToPx(cx), mmToPx(cy));
        ctx.lineTo(mmToPx(cx + dx * cs), mmToPx(cy));
        ctx.strokeStyle = c1; ctx.lineWidth = mmToPx(1.75 * th); ctx.stroke();
      });
    } else if (id === 'imperial_scroll') {
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(7.5, s * 0.075);
      drawRect(x0, y0, fw, fh, c1, 1.35 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.5 * th);
      drawRect(x0 + g * 2.1, y0 + g * 2.1, fw - g * 4.2, fh - g * 4.2, c1, 0.7 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        const bx = cx + dx * g * 2.1, by = cy + dy * g * 2.1;
        const p = cs * 0.55;
        ctx.beginPath();
        ctx.moveTo(mmToPx(bx), mmToPx(by + dy * p));
        ctx.lineTo(mmToPx(bx + dx * p), mmToPx(by + dy * p));
        ctx.lineTo(mmToPx(bx + dx * p), mmToPx(by));
        ctx.strokeStyle = c1; ctx.lineWidth = mmToPx(0.85 * th); ctx.stroke();
        drawLine(bx + dx * p * 0.45, by, bx + dx * p * 0.45, by + dy * p * 0.45, c2, 0.6 * th);
        drawLine(bx, by + dy * p * 0.45, bx + dx * p * 0.45, by + dy * p * 0.45, c2, 0.6 * th);
      });
    } else if (id === 'gold_bevel_navy') {
      const band = Math.max(4.6, s * 0.046) * (0.72 + 0.28 * th);
      const gap = Math.max(1.8, s * 0.015);
      const arm = Math.max(14, s * 0.145);
      const leg = Math.max(4.2, s * 0.042);
      drawPoly([[x0, y0], [x1, y0], [x1 - band, y0 + band], [x0 + band, y0 + band]], c1);
      drawPoly([[x1, y0], [x1, y1], [x1 - band, y1 - band], [x1 - band, y0 + band]], c1);
      drawPoly([[x1, y1], [x0, y1], [x0 + band, y1 - band], [x1 - band, y1 - band]], c1);
      drawPoly([[x0, y1], [x0, y0], [x0 + band, y0 + band], [x0 + band, y1 - band]], c1);
      const c2Light = '#E2C16B';
      const ix0 = x0 + band + gap, iy0 = y0 + band + gap;
      const ix1 = x1 - band - gap, iy1 = y1 - band - gap;
      [[ix0, iy0, 1, 1], [ix1, iy0, -1, 1], [ix1, iy1, -1, -1], [ix0, iy1, 1, -1]].forEach(([cx, cy, dx, dy]) => {
        drawPoly([[cx, cy], [cx + dx * arm, cy], [cx + dx * (arm - leg * 0.85), cy + dy * leg], [cx + dx * leg, cy + dy * leg]], c2Light);
        drawPoly([[cx, cy], [cx + dx * leg, cy + dy * leg], [cx + dx * leg, cy + dy * (arm - leg * 0.85)], [cx, cy + dy * arm]], c2);
      });
    } else if (id === 'crimson_black_ribbon') {
      const b = Math.max(4.4, s * 0.044) * (0.72 + 0.28 * th);
      const bDark = b * 0.68;
      const splitX = fw * 0.74;
      const splitY = fh * 0.16;
      const ch = b * 1.15;
      const blk = '#111827';
      drawPoly([
        [x0 + splitX - ch * 0.3, y0], [x1, y0], [x1, y0 + splitY + ch * 0.3],
        [x1 - bDark, y0 + splitY + ch * 0.3], [x1 - bDark, y0 + bDark], [x0 + splitX - ch * 0.3, y0 + bDark]
      ], blk);
      drawPoly([
        [x1 - splitX + ch * 0.3, y1], [x0, y1], [x0, y1 - splitY - ch * 0.3],
        [x0 + bDark, y1 - splitY - ch * 0.3], [x0 + bDark, y1 - bDark], [x1 - splitX + ch * 0.3, y1 - bDark]
      ], blk);
      drawPoly([
        [x0, y0], [x0 + splitX + ch * 0.45, y0], [x0 + splitX - ch * 0.55, y0 + b],
        [x0 + b, y0 + b], [x0 + b, y1 - splitY - ch * 0.55], [x0, y1 - splitY + ch * 0.45]
      ], c1);
      drawPoly([
        [x1, y1], [x1 - splitX - ch * 0.45, y1], [x1 - splitX + ch * 0.55, y1 - b],
        [x1 - b, y1 - b], [x1 - b, y0 + splitY + ch * 0.55], [x1, y0 + splitY - ch * 0.45]
      ], c1);
      const trimPts = [
        [x0 + b, y0 + b], [x0 + splitX - ch * 0.55, y0 + b], [x0 + splitX + ch * 0.45, y0 + bDark],
        [x1 - bDark, y0 + bDark], [x1 - bDark, y0 + splitY - ch * 0.45], [x1 - b, y0 + splitY + ch * 0.55],
        [x1 - b, y1 - b], [x1 - splitX + ch * 0.55, y1 - b], [x1 - splitX - ch * 0.45, y1 - bDark],
        [x0 + bDark, y1 - bDark], [x0 + bDark, y1 - splitY + ch * 0.45], [x0 + b, y1 - splitY - ch * 0.55]
      ];
      drawPoly(trimPts, null, c2, 1.05 * th);
      drawLine(x0 + splitX + ch * 0.45, y0, x0 + splitX - ch * 0.55, y0 + b, c2, 0.9 * th);
      drawLine(x1, y0 + splitY - ch * 0.45, x1 - b, y0 + splitY + ch * 0.55, c2, 0.9 * th);
      drawLine(x1 - splitX - ch * 0.45, y1, x1 - splitX + ch * 0.55, y1 - b, c2, 0.9 * th);
      drawLine(x0, y1 - splitY + ch * 0.45, x0 + b, y1 - splitY - ch * 0.55, c2, 0.9 * th);
    } else if (id === 'art_deco_weave') {
      const g = Math.max(2.0, s * 0.017);
      const u = Math.max(4.6, s * 0.042);
      const sw = 0.72 * th;
      const inset = u * 2.15;
      drawLine(x0 + inset, y0 + g, x1 - inset, y0 + g, c1, sw);
      drawLine(x0 + inset, y0 + g * 2.2, x1 - inset, y0 + g * 2.2, c1, sw);
      drawLine(x0 + inset, y1 - g, x1 - inset, y1 - g, c1, sw);
      drawLine(x0 + inset, y1 - g * 2.2, x1 - inset, y1 - g * 2.2, c1, sw);
      drawLine(x0 + g, y0 + inset, x0 + g, y1 - inset, c1, sw);
      drawLine(x0 + g * 2.2, y0 + inset, x0 + g * 2.2, y1 - inset, c1, sw);
      drawLine(x1 - g, y0 + inset, x1 - g, y1 - inset, c1, sw);
      drawLine(x1 - g * 2.2, y0 + inset, x1 - g * 2.2, y1 - inset, c1, sw);
      drawRect(x0 + g * 3.1, y0 + g * 3.1, fw - g * 6.2, fh - g * 6.2, c2, 0.28 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        const ox = dx > 0 ? cx : cx - u * 1.35;
        const oy = dy > 0 ? cy : cy - u * 1.35;
        drawRect(ox, oy, u * 1.35, u * 1.35, c1, sw);
        const ix = dx > 0 ? cx + u * 0.62 : cx - u * 1.97;
        const iy = dy > 0 ? cy + u * 0.62 : cy - u * 1.97;
        drawRect(ix, iy, u * 1.35, u * 1.35, c1, sw);
        drawLine(cx + dx * u * 1.35, cy + dy * g, cx + dx * inset, cy + dy * g, c1, sw);
        drawLine(cx + dx * u * 1.97, cy + dy * g * 2.2, cx + dx * inset, cy + dy * g * 2.2, c1, sw);
        drawLine(cx + dx * g, cy + dy * u * 1.35, cx + dx * g, cy + dy * inset, c1, sw);
        drawLine(cx + dx * g * 2.2, cy + dy * u * 1.97, cx + dx * g * 2.2, cy + dy * inset, c1, sw);
      });
    } else if (id === 'layered_geo_navy') {
      const g = Math.max(2.2, s * 0.02);
      const cs = Math.max(15, s * 0.165);
      const midTone = '#334E7B';
      drawRect(x0, y0, fw, fh, c1, 1.5 * th);
      drawRect(x0 + g, y0 + g, fw - g * 2, fh - g * 2, c2, 0.7 * th);
      drawRect(x0 + g * 1.85, y0 + g * 1.85, fw - g * 3.7, fh - g * 3.7, c1, 0.4 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        drawPoly([[cx, cy], [cx + dx * cs, cy], [cx, cy + dy * cs]], c1);
        drawPoly([[cx, cy], [cx + dx * cs * 0.62, cy], [cx, cy + dy * cs * 0.62]], midTone);
        drawPoly([
          [cx + dx * cs * 0.66, cy], [cx + dx * cs * 0.80, cy],
          [cx, cy + dy * cs * 0.80], [cx, cy + dy * cs * 0.66]
        ], c2);
        drawLine(cx + dx * cs * 0.92, cy, cx, cy + dy * cs * 0.92, c2, 0.55 * th);
      });
    } else {
      // 15. art_deco_royal
      const g = Math.max(2.3, s * 0.02);
      const ch = Math.max(7.5, s * 0.072);
      const drawOct = (ox0, oy0, ox1, oy1, cut, stroke, swMm) => {
        drawPoly([
          [ox0 + cut, oy0], [ox1 - cut, oy0], [ox1, oy0 + cut], [ox1, oy1 - cut],
          [ox1 - cut, oy1], [ox0 + cut, oy1], [ox0, oy1 - cut], [ox0, oy0 + cut]
        ], null, stroke, swMm);
      };
      drawRect(x0, y0, fw, fh, c1, 1.15 * th);
      drawOct(x0 + g * 0.6, y0 + g * 0.6, x1 - g * 0.6, y1 - g * 0.6, ch, c2, 0.85 * th);
      drawOct(x0 + g * 1.5, y0 + g * 1.5, x1 - g * 1.5, y1 - g * 1.5, ch * 0.82, c1, 0.55 * th);
      corners4.forEach(([cx, cy, dx, dy]) => {
        drawPoly([[cx, cy], [cx + dx * ch * 0.72, cy], [cx, cy + dy * ch * 0.72]], c1);
        drawLine(cx + dx * ch * 0.3, cy + dy * ch * 0.3, cx + dx * ch * 1.15, cy + dy * ch * 1.15, c2, 0.65 * th);
        drawCirc(cx + dx * ch * 0.95, cy + dy * ch * 0.95, Math.max(0.8, g * 0.36), c2, c1, 0.3 * th);
      });
      const r = Math.max(1.3, g * 0.62);
      [[(x0 + x1) / 2, y0 + g * 0.6], [(x0 + x1) / 2, y1 - g * 0.6], [x0 + g * 0.6, (y0 + y1) / 2], [x1 - g * 0.6, (y0 + y1) / 2]].forEach(([mx, my]) => {
        drawPoly([[mx, my - r], [mx + r * 1.35, my], [mx, my + r], [mx - r * 1.35, my]], c2, c1, 0.35 * th);
      });
    }
    ctx.restore();
  }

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

  const _fontLoadPromises = new Map();
  function preloadSingleFontById(fontId) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve(false);
    const fObj = getFontOptionById(fontId);
    const target = fObj.isCustom ? fObj.familyRaw : (fObj.loadName || '');
    if (!target) return Promise.resolve(false);
    if (document.fonts.check && document.fonts.check(`400 28px '${target}'`)) return Promise.resolve(false);
    if (_fontLoadPromises.has(target)) return _fontLoadPromises.get(target);
    const tasks = [document.fonts.load(`400 28px '${target}'`).catch(() => null)];
    if (!fObj.singleWeight400) {
      tasks.push(document.fonts.load(`700 28px '${target}'`).catch(() => null));
    }
    const p = Promise.race([
      Promise.allSettled(tasks).then(() => true),
      new Promise((res) => setTimeout(() => res(false), 3000))
    ]);
    _fontLoadPromises.set(target, p);
    return p;
  }

  function getEffectiveStyleForBlock(blockKey) {
    const base = certState.styles[blockKey] || DEFAULT_BLOCK_STYLES.student;
    const hp = certState.hoverFontPreview;
    if (!hp || !hp.fontId) return base;
    const applies = (hp.blockKey === blockKey)
      || (hp.blockKey === 'student' && blockKey === 'prefix' && certState.syncPrefixWithStudent);
    if (!applies) return base;
    const fObj = getFontOptionById(hp.fontId);
    const nextBold = (fObj.singleWeight400 || hp.fontId === 'vn_script_local') ? false : base.bold;
    return { ...base, fontId: hp.fontId, bold: nextBold };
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
    stampDiameterMm: DEFAULT_STAMP_DIAMETER_MM,
    stampOffsetXMm: DEFAULT_STAMP_OFFSET_X_MM,
    stampOffsetYMm: DEFAULT_STAMP_OFFSET_Y_MM,
    sigRandomCount: 0,      // 0 = Ngẫu nhiên tất cả mẫu có sẵn; 1 = Cố định 1 mẫu; 2..10 = Ngẫu nhiên K mẫu
    stampRandomCount: 0,    // 0 = Ngẫu nhiên tất cả mẫu có sẵn; 1 = Cố định 1 mẫu; 2..10 = Ngẫu nhiên K mẫu
    fixedSigIdx: 0,
    fixedStampIdx: 0,
    hoverFontPreview: null, // { blockKey, fontId } khi di chuột trên danh sách font
    stampSeed: Math.floor(Date.now() % 100000),
    previewPageIdx: 0,
    frame: loadDefaultFrameLocal(),
    historySearch: '',
    historyUnitFilter: 'all',
    historyOwnerFilter: 'all',
    unitHydrated: false
  };

  let hostCallbacks = {
    showToast: () => {},
    openScaledA4Modal: null,
    playUploadAnimation: async () => {},
    showConfirmDelete: (msg, onOk) => { if (typeof onOk === 'function') onOk(); },
    getCurrentUser: () => null,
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

  function U() { return window.AppUtils; }

  // ==================== ĐỌC & LƯU TÀI NGUYÊN THEO TỪNG ĐƠN VỊ (TỐI ĐA 10 CHỮ KÝ & 10 CON DẤU) ====================
  function normalizeAssetArray(arr, singleLegacy) {
    if (Array.isArray(arr)) {
      const cleaned = arr.filter((x) => typeof x === 'string' && x.length > 0).slice(0, 10);
      if (cleaned.length > 0) return cleaned;
    }
    if (typeof singleLegacy === 'string' && singleLegacy.length > 0) return [singleLegacy];
    return [];
  }

  function getUnitSavedAsset(unitKey) {
    const all = (hostCallbacks.getCertAssets && hostCallbacks.getCertAssets()) || {};
    const posAll = (hostCallbacks.getPositionsConfig && hostCallbacks.getPositionsConfig()) || {};
    const posUnit = (unitKey === 'CDMS' || unitKey === 'AMSCT') ? (posAll[unitKey] || {}) : {};
    const def = DEFAULT_UNIT_META[unitKey] || DEFAULT_UNIT_META.CDMS;
    const saved = all[unitKey] || {};
    const signatures = normalizeAssetArray(saved.signatures, saved.signature);
    const stamps = normalizeAssetArray(saved.stamps, saved.stamp);
    const fallbackSigner = (posUnit.director || '').trim() || def.signerName;
    const resolvedSigner = (saved.signerName !== undefined && String(saved.signerName).trim() !== '')
      ? saved.signerName
      : fallbackSigner;
    return {
      unitLine1: saved.unitLine1 !== undefined ? saved.unitLine1 : def.unitLine1,
      unitLine2: saved.unitLine2 !== undefined ? saved.unitLine2 : def.unitLine2,
      signerTitle: saved.signerTitle !== undefined ? saved.signerTitle : def.signerTitle,
      signerName: resolvedSigner,
      signatures,
      stamps,
      signature: signatures[0] || '',
      stamp: stamps[0] || '',
      // Tự nâng cấp mốc mặc định cũ (-11, 0) từ V3.9.4 sang mốc chuẩn văn thư mới (-21, -2.5)
      stampOffsetXMm: (() => {
        const hasX = saved.stampOffsetXMm !== undefined && Number.isFinite(Number(saved.stampOffsetXMm));
        const hasY = saved.stampOffsetYMm !== undefined && Number.isFinite(Number(saved.stampOffsetYMm));
        if (!hasX) return DEFAULT_STAMP_OFFSET_X_MM;
        const nx = Number(saved.stampOffsetXMm);
        const ny = hasY ? Number(saved.stampOffsetYMm) : 0;
        if (nx === -11 && ny === 0) return DEFAULT_STAMP_OFFSET_X_MM;
        return nx;
      })(),
      stampOffsetYMm: (() => {
        const hasX = saved.stampOffsetXMm !== undefined && Number.isFinite(Number(saved.stampOffsetXMm));
        const hasY = saved.stampOffsetYMm !== undefined && Number.isFinite(Number(saved.stampOffsetYMm));
        if (!hasY) return DEFAULT_STAMP_OFFSET_Y_MM;
        const nx = hasX ? Number(saved.stampOffsetXMm) : -11;
        const ny = Number(saved.stampOffsetYMm);
        if (nx === -11 && ny === 0) return DEFAULT_STAMP_OFFSET_Y_MM;
        return ny;
      })(),
      stampDiameterMm: Number.isFinite(Number(saved.stampDiameterMm)) ? Number(saved.stampDiameterMm) : DEFAULT_STAMP_DIAMETER_MM,
      styles: saved.styles || null,
      frameDefault: saved.frameDefault || null
    };
  }

  function applyUnitDefaultsToState(unitKey) {
    const asset = getUnitSavedAsset(unitKey);
    certState.unitKey = unitKey;
    certState.unitLine1 = asset.unitLine1;
    certState.unitLine2 = asset.unitLine2;
    certState.signerTitle = asset.signerTitle || 'Giám đốc';
    certState.signerName = asset.signerName || '';
    certState.stampOffsetXMm = asset.stampOffsetXMm;
    certState.stampOffsetYMm = asset.stampOffsetYMm;
    certState.stampDiameterMm = asset.stampDiameterMm;
    if (certState.fixedSigIdx >= asset.signatures.length) certState.fixedSigIdx = 0;
    if (certState.fixedStampIdx >= asset.stamps.length) certState.fixedStampIdx = 0;
    if (asset.styles && typeof asset.styles === 'object') {
      certState.styles = mergeStylesWithDefaults(asset.styles);
      saveStylesLocal();
    }
    if (asset.frameDefault && typeof asset.frameDefault === 'object') {
      certState.frame = normalizeFrameConfig(asset.frameDefault);
      saveDefaultFrameLocal(certState.frame);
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
            if (outUrl.length <= 38000 || Math.max(outW, outH) <= 200) break;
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

  // ==================== ĐỘ LỆCH TỰ NHIÊN CON DẤU ĐỎ ĐÈ 1/3 TRÁI CHỮ KÝ (CHUẨN VĂN THƯ & KHÁC NHAU LIỀN KỀ) ====================
  function seededRandom(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
    return x - Math.floor(x);
  }

  // Tạo chuỗi độ lệch tự nhiên (dịch trái/phải ~±1mm, lên/xuống ~±0.8mm, xoay nhẹ theo/ngược chiều kim đồng hồ ~0.4–1.1mm ở vành dấu, độ đậm mực)
  // Đảm bảo 2 chứng chỉ liền kề LUÔN khác nhau kể cả khi chỉ dùng 1 mẫu con dấu duy nhất!
  function buildStampVariationSequence(totalCount, seed) {
    const seq = [];
    for (let i = 0; i < totalCount; i++) {
      if (i === 0) {
        const base = seed + 97;
        const dx = Number(((seededRandom(base + 1) * 2 - 1) * 1.0).toFixed(2));
        const dy = Number(((seededRandom(base + 2) * 2 - 1) * 0.75).toFixed(2));
        const rSign = seededRandom(base + 3) >= 0.5 ? 1 : -1;
        const rot = Number((rSign * (0.9 + seededRandom(base + 4) * 2.1)).toFixed(2));
        const op = Number((0.91 + seededRandom(base + 5) * 0.07).toFixed(3));
        seq.push({ dxMm: dx, dyMm: dy, rotDeg: rot, opacity: op });
      } else {
        const prev = seq[i - 1];
        const prefDxSign = prev.dxMm >= 0 ? -1 : 1;
        const prefRotSign = prev.rotDeg >= 0 ? -1 : 1;
        const prefDySign = prev.dyMm >= 0 ? -1 : 1;
        let chosen = null;
        for (let attempt = 0; attempt < 12; attempt++) {
          const b = seed + (i + 1) * 131 + attempt * 29;
          const dx = Number((prefDxSign * (0.35 + seededRandom(b + 1) * 0.85)).toFixed(2));
          const dy = Number((prefDySign * (0.20 + seededRandom(b + 2) * 0.70)).toFixed(2));
          const rot = Number((prefRotSign * (1.1 + seededRandom(b + 3) * 2.5)).toFixed(2));
          const op = Number((0.90 + seededRandom(b + 4) * 0.08).toFixed(3));
          if (Math.abs(dx - prev.dxMm) >= 0.8 && Math.abs(rot - prev.rotDeg) >= 2.0 && Math.abs(dy - prev.dyMm) >= 0.4) {
            chosen = { dxMm: dx, dyMm: dy, rotDeg: rot, opacity: op };
            break;
          }
        }
        if (!chosen) {
          chosen = {
            dxMm: Number((prefDxSign * 0.95).toFixed(2)),
            dyMm: Number((prefDySign * 0.55).toFixed(2)),
            rotDeg: Number((prefRotSign * 2.1).toFixed(2)),
            opacity: 0.94
          };
        }
        seq.push(chosen);
      }
    }
    return seq;
  }

  function getNaturalStampVariation(studentIdx) {
    const list = buildStampVariationSequence(studentIdx + 1, certState.stampSeed);
    return list[studentIdx] || { dxMm: 0, dyMm: 0, rotDeg: 1.5, opacity: 0.94 };
  }

  // Tạo chuỗi chỉ số ngẫu nhiên đảm bảo 2 chứng chỉ liền kề KHÔNG BAO GIỜ trùng chữ ký hoặc trùng con dấu!
  function buildNonAdjacentSequence(totalCount, availLen, requestedCount, seed, fixedIdx = 0) {
    if (availLen <= 0) return new Array(totalCount).fill(-1);
    const effectiveReq = (!requestedCount || requestedCount <= 0) ? availLen : requestedCount;
    const poolSize = Math.max(1, Math.min(availLen, effectiveReq));
    if (poolSize === 1) {
      const idx = Math.max(0, Math.min(availLen - 1, Number(fixedIdx) || 0));
      return new Array(totalCount).fill(idx);
    }
    const seq = [];
    let bagNum = 0;
    while (seq.length < totalCount) {
      const bag = Array.from({ length: poolSize }, (_, i) => i);
      for (let i = poolSize - 1; i > 0; i--) {
        const r = seededRandom(seed + bagNum * 131 + i * 17);
        const j = Math.floor(r * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (seq.length > 0 && bag[0] === seq[seq.length - 1]) {
        const tmp = bag[0];
        bag[0] = bag[poolSize - 1];
        bag[poolSize - 1] = tmp;
      }
      seq.push(...bag);
      bagNum++;
    }
    return seq.slice(0, totalCount);
  }

  function getCertMediaPlan(totalCount) {
    const asset = getUnitSavedAsset(certState.unitKey);
    const sigSeq = buildNonAdjacentSequence(
      totalCount,
      asset.signatures.length,
      certState.sigRandomCount,
      certState.stampSeed * 3 + 17,
      certState.fixedSigIdx
    );
    const stampSeq = buildNonAdjacentSequence(
      totalCount,
      asset.stamps.length,
      certState.stampRandomCount,
      certState.stampSeed * 7 + 53,
      certState.fixedStampIdx
    );
    const variations = buildStampVariationSequence(totalCount, certState.stampSeed);
    return { asset, sigSeq, stampSeq, variations };
  }

  function formatCertDateLine() {
    const pl = (certState.place || 'Hà Nội').trim();
    const d = (certState.day || '...').trim();
    const m = (certState.month || '...').trim();
    const y = (certState.year || '....').trim();
    return pl ? `${pl}, ngày ${d} tháng ${m} năm ${y}` : `Ngày ${d} tháng ${m} năm ${y}`;
  }

  // ==================== DỰNG HTML XEM TRƯỚC TRANG A4 (KHỚP 100% STYLE TỪNG PHẦN TỬ) ====================
  function renderSingleCertBlockHtml(studentName, studentIdx, halfHeight, interactive = false, mediaPlan = null) {
    const plan = mediaPlan || getCertMediaPlan(Math.max(studentIdx + 1, getStudentList().length));
    const asset = plan.asset;
    const sigIdx = plan.sigSeq[studentIdx];
    const stampIdx = plan.stampSeq[studentIdx];
    const sigSrc = (sigIdx >= 0 && asset.signatures[sigIdx]) ? asset.signatures[sigIdx] : '';
    const stampSrc = (stampIdx >= 0 && asset.stamps[stampIdx]) ? asset.stamps[stampIdx] : '';

    const activeKey = interactive ? certState.activeStyleBlock : '';
    const clsFor = (base, key) => `${base}${interactive ? ' cert-editable' : ''}${activeKey === key ? ' is-selected-block' : ''}`;
    const pickAttr = (key) => interactive ? ` data-cert-pick="${key}" title="Bấm để chỉnh font & kiểu chữ mục này"` : '';

    const sOrg = getEffectiveStyleForBlock('org');
    const sHead = getEffectiveStyleForBlock('heading');
    const sPref = getEffectiveStyleForBlock('prefix');
    const sStud = getEffectiveStyleForBlock('student');
    const sLead = getEffectiveStyleForBlock('lead');
    const sCourse = getEffectiveStyleForBlock('course');
    const sDate = getEffectiveStyleForBlock('date');
    const sTitle = getEffectiveStyleForBlock('signerTitle');
    const sSName = getEffectiveStyleForBlock('signerName');

    const rOrg1 = resolveRenderStyle(sOrg, certState.unitLine1 || '');
    const rOrg2 = resolveRenderStyle(sOrg, certState.unitLine2 || '');
    const rHead = resolveRenderStyle(sHead, certState.certHeading || 'CHỨNG NHẬN');
    const rPref = resolveRenderStyle(sPref, certState.namePrefix || '');
    const rStud = resolveRenderStyle(sStud, studentName);
    const rLead = resolveRenderStyle(sLead, certState.leadText || 'Đã hoàn thành khoá tập huấn');
    const rDate = resolveRenderStyle(sDate, formatCertDateLine());
    const rTitle = resolveRenderStyle(sTitle, certState.signerTitle || 'Giám đốc');
    const rSName = resolveRenderStyle(sSName, certState.signerName || '');

    const combinedLen = (certState.namePrefix ? certState.namePrefix.length + 1 : 0) + studentName.length;
    const lenFactor = combinedLen > 36 ? 0.78 : (combinedLen > 28 ? 0.88 : 1);
    const prefPt = Math.round(rPref.effectivePt * lenFactor * 10) / 10;
    const studPt = Math.round(rStud.effectivePt * lenFactor * 10) / 10;

    const courseLines = String(certState.courseContent || '').split(/\r?\n/);
    const v = (plan.variations && plan.variations[studentIdx]) || getNaturalStampVariation(studentIdx);
    const stampMm = Number(certState.stampDiameterMm) || DEFAULT_STAMP_DIAMETER_MM;
    const baseOffX = Number.isFinite(Number(certState.stampOffsetXMm)) ? Number(certState.stampOffsetXMm) : DEFAULT_STAMP_OFFSET_X_MM;
    const baseOffY = Number.isFinite(Number(certState.stampOffsetYMm)) ? Number(certState.stampOffsetYMm) : DEFAULT_STAMP_OFFSET_Y_MM;
    const stampLeftOffsetMm = Number((baseOffX + v.dxMm).toFixed(2));
    const stampTopOffsetMm = Number((baseOffY + v.dyMm).toFixed(2));

    const rCourseSample = resolveRenderStyle(sCourse, '');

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
            const rc = resolveRenderStyle(sCourse, ln);
            return `<div class="cert-course-line" style="${buildInlineTextStyle(rc)}">${rc.text.trim() ? U().escapeHtml(rc.text) : '&nbsp;'}</div>`;
          }).join('')}
        </div>

        <div class="cert-sign-zone-wrap">
          <div class="cert-sign-col">
            <div class="${clsFor('cert-date-text', 'date')}"${pickAttr('date')} style="width:100%;${buildInlineTextStyle(rDate)}">${U().escapeHtml(rDate.text)}</div>
            <div class="${clsFor('cert-signer-title', 'signerTitle')}"${pickAttr('signerTitle')} style="width:100%;${buildInlineTextStyle(rTitle)}">${U().escapeHtml(rTitle.text)}</div>
            <div class="cert-sig-stamp-stage">
              ${sigSrc ? `<img class="cert-sig-img" src="${sigSrc}" alt="Chữ ký" />` : '<span class="cert-sig-placeholder">Chưa gắn chữ ký</span>'}
              ${stampSrc ? `<img class="cert-stamp-img" src="${stampSrc}" alt="Con dấu đỏ" style="width:${stampMm}mm;height:${stampMm}mm;transform:translate(calc(-50% + ${stampLeftOffsetMm}mm), calc(-50% + ${stampTopOffsetMm}mm)) rotate(${v.rotDeg}deg);opacity:${v.opacity};" />` : ''}
            </div>
            <div class="${clsFor('cert-signer-name', 'signerName')}"${pickAttr('signerName')} style="width:100%;${buildInlineTextStyle(rSName)}">${U().escapeHtml(rSName.text)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFrameOverlayHtml(isHalf, interactive = false, slotIdx = 0) {
    const f = certState.frame;
    if (!f || !f.enabled) return '';
    const ins = getActiveFrameInsets(f, isHalf);
    const slotH = isHalf ? 148.5 : 297;
    const wMm = Math.max(20, 210 - ins.left - ins.right);
    const hMm = Math.max(20, slotH - ins.top - ins.bottom);
    const handlesHtml = interactive ? `
      <div class="cert-fh fh-nw" data-fh="nw" data-fhalf="${isHalf ? '1' : '0'}" title="Kéo góc trên-trái để chỉnh khung"></div>
      <div class="cert-fh fh-n"  data-fh="n"  data-fhalf="${isHalf ? '1' : '0'}" title="Kéo cạnh trên để chỉnh khung"></div>
      <div class="cert-fh fh-ne" data-fh="ne" data-fhalf="${isHalf ? '1' : '0'}" title="Kéo góc trên-phải để chỉnh khung"></div>
      <div class="cert-fh fh-e"  data-fh="e"  data-fhalf="${isHalf ? '1' : '0'}" title="Kéo cạnh phải để chỉnh khung"></div>
      <div class="cert-fh fh-se" data-fh="se" data-fhalf="${isHalf ? '1' : '0'}" title="Kéo góc dưới-phải để chỉnh khung"></div>
      <div class="cert-fh fh-s"  data-fh="s"  data-fhalf="${isHalf ? '1' : '0'}" title="Kéo cạnh dưới để chỉnh khung"></div>
      <div class="cert-fh fh-sw" data-fh="sw" data-fhalf="${isHalf ? '1' : '0'}" title="Kéo góc dưới-trái để chỉnh khung"></div>
      <div class="cert-fh fh-w"  data-fh="w"  data-fhalf="${isHalf ? '1' : '0'}" title="Kéo cạnh trái để chỉnh khung"></div>
    ` : '';
    return `
      <div class="cert-frame-overlay ${interactive ? 'is-interactive' : ''}" data-frame-slot="${slotIdx}"
        style="left:${ins.left}mm;top:${ins.top}mm;width:${wMm.toFixed(2)}mm;height:${hMm.toFixed(2)}mm;">
        <div class="cert-frame-svg-wrap">${buildFrameSvgMarkup(f, wMm, hMm, false)}</div>
        ${handlesHtml}
      </div>
    `;
  }

  function renderCertificatePageHtml(pageIndex = 0, interactive = false) {
    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const totalPages = Math.max(1, Math.ceil(students.length / perPage));
    const safePage = Math.max(0, Math.min(pageIndex, totalPages - 1));
    certState.previewPageIdx = safePage;
    const mediaPlan = getCertMediaPlan(students.length);

    if (perPage === 1) {
      return `
        <div class="a4-page cert-a4-page mode-single" data-cert-slot-box="single">
          ${renderFrameOverlayHtml(false, interactive, 0)}
          ${renderSingleCertBlockHtml(students[safePage], safePage, false, interactive, mediaPlan)}
        </div>
      `;
    }
    const idx1 = safePage * 2;
    const idx2 = idx1 + 1;
    return `
      <div class="a4-page cert-a4-page mode-two">
        <div class="cert-half-slot" data-cert-slot-box="half">
          ${renderFrameOverlayHtml(true, interactive, 0)}
          ${renderSingleCertBlockHtml(students[idx1], idx1, true, interactive, mediaPlan)}
        </div>
        ${certState.showCutLine ? '<div class="cert-cut-divider"></div>' : '<div class="cert-cut-spacer"></div>'}
        <div class="cert-half-slot" data-cert-slot-box="half">
          ${idx2 < students.length ? `${renderFrameOverlayHtml(true, interactive, 1)}${renderSingleCertBlockHtml(students[idx2], idx2, true, interactive, mediaPlan)}` : ''}
        </div>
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

  function drawSingleCertToCanvas(ctx, pageWpx, slotTopPx, slotHeightPx, mmToPx, studentName, studentIdx, sigImg, stampImg, variationObj = null) {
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

    // 7. Khối ký bên phải — THỨ TỰ LỚP CHUẨN VĂN THƯ:
    //    Lớp 1 (dưới cùng): Ngày tháng, Chức vụ & Tên người ký
    //    Lớp 2 (giữa):      Chữ ký người có thẩm quyền
    //    Lớp 3 (TRÊN CÙNG): Con dấu đỏ (vẽ sau cùng bằng source-over để mực đỏ nằm TRÊN chữ ký & tên!)
    const signRightEdge = pageWpx - mmToPx(22);
    const signLeftEdge = signRightEdge - mmToPx(96);
    const signCenterX = (signLeftEdge + signRightEdge) / 2;

    // LỚP 1: Ngày tháng, Chức vụ & Tên người ký
    ctx.font = canvasFontSpec(rDate, dateFontPx);
    drawLineWithUnderline(ctx, rDate.text, anchorXForAlign(rDate.align, signLeftEdge, signRightEdge), y, dateFontPx, rDate.color, st.date.underline, rDate.align);
    y += dateFontPx * 1.45;

    ctx.font = canvasFontSpec(rTitle, titleFontPx);
    drawLineWithUnderline(ctx, rTitle.text, anchorXForAlign(rTitle.align, signLeftEdge, signRightEdge), y, titleFontPx, rTitle.color, st.signerTitle.underline, rTitle.align);
    y += titleFontPx * 1.4;

    const sigCenterY = y + sigBoxH * 0.52;
    const signerNameY = y + sigBoxH;
    ctx.font = canvasFontSpec(rSName, signerNamePx);
    drawLineWithUnderline(ctx, rSName.text, anchorXForAlign(rSName.align, signLeftEdge, signRightEdge), signerNameY, signerNamePx, rSName.color, st.signerName.underline, rSName.align);

    // LỚP 2 (GIỮA): Chữ ký đè lên trên chức vụ & tên người ký nếu chạm
    if (sigImg) {
      const maxSigW = mmToPx(44), maxSigH = mmToPx(24);
      const ratio = Math.min(maxSigW / (sigImg.naturalWidth || 1), maxSigH / (sigImg.naturalHeight || 1));
      const dw = (sigImg.naturalWidth || 1) * ratio;
      const dh = (sigImg.naturalHeight || 1) * ratio;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(sigImg, signCenterX - dw / 2, sigCenterY - dh / 2, dw, dh);
      ctx.restore();
    }

    // LỚP 3 (TRÊN CÙNG): Con dấu đỏ đè lên trên cùng (source-over trên nền PNG trong suốt -> mực đỏ nổi hẳn lên trên chữ ký & tên!)
    if (stampImg) {
      const v = variationObj || getNaturalStampVariation(studentIdx);
      const stampPx = mmToPx(Number(certState.stampDiameterMm) || DEFAULT_STAMP_DIAMETER_MM);
      const baseOffX = Number.isFinite(Number(certState.stampOffsetXMm)) ? Number(certState.stampOffsetXMm) : DEFAULT_STAMP_OFFSET_X_MM;
      const baseOffY = Number.isFinite(Number(certState.stampOffsetYMm)) ? Number(certState.stampOffsetYMm) : DEFAULT_STAMP_OFFSET_Y_MM;
      const stampCx = signCenterX + mmToPx(baseOffX + v.dxMm);
      const stampCy = sigCenterY + mmToPx(baseOffY + v.dyMm);

      ctx.save();
      ctx.globalAlpha = v.opacity;
      ctx.globalCompositeOperation = 'source-over';
      ctx.translate(stampCx, stampCy);
      ctx.rotate((v.rotDeg * Math.PI) / 180);
      ctx.drawImage(stampImg, -stampPx / 2, -stampPx / 2, stampPx, stampPx);
      ctx.restore();
    }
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
      const mediaPlan = getCertMediaPlan(students.length);
      const [loadedSigs, loadedStamps] = await Promise.all([
        Promise.all(asset.signatures.map((s) => loadImageSafe(s))),
        Promise.all(asset.stamps.map((s) => loadImageSafe(s)))
      ]);
      const sigFor = (idx) => {
        const si = mediaPlan.sigSeq[idx];
        return (si >= 0 && loadedSigs[si]) ? loadedSigs[si] : null;
      };
      const stampFor = (idx) => {
        const sti = mediaPlan.stampSeq[idx];
        return (sti >= 0 && loadedStamps[sti]) ? loadedStamps[sti] : null;
      };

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

        const varFor = (idx) => (mediaPlan.variations && mediaPlan.variations[idx]) || getNaturalStampVariation(idx);
        const fCfg = certState.frame;
        if (perPage === 1) {
          if (fCfg && fCfg.enabled) {
            const ins = getActiveFrameInsets(fCfg, false);
            drawCertFrameToCanvas(ctx, ins.left, ins.top, 210 - ins.left - ins.right, 297 - ins.top - ins.bottom, mmToPx, fCfg);
          }
          drawSingleCertToCanvas(ctx, pageWpx, 0, pageHpx, mmToPx, students[p], p, sigFor(p), stampFor(p), varFor(p));
        } else {
          const halfH = pageHpx / 2;
          const idx1 = p * 2, idx2 = idx1 + 1;
          if (fCfg && fCfg.enabled) {
            const ins = getActiveFrameInsets(fCfg, true);
            drawCertFrameToCanvas(ctx, ins.left, ins.top, 210 - ins.left - ins.right, 148.5 - ins.top - ins.bottom, mmToPx, fCfg);
          }
          drawSingleCertToCanvas(ctx, pageWpx, 0, halfH, mmToPx, students[idx1], idx1, sigFor(idx1), stampFor(idx1), varFor(idx1));
          if (certState.showCutLine) {
            ctx.save();
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]);
            ctx.beginPath(); ctx.moveTo(mmToPx(15), halfH); ctx.lineTo(pageWpx - mmToPx(15), halfH); ctx.stroke();
            ctx.restore();
          }
          if (idx2 < students.length) {
            if (fCfg && fCfg.enabled) {
              const ins = getActiveFrameInsets(fCfg, true);
              drawCertFrameToCanvas(ctx, ins.left, 148.5 + ins.top, 210 - ins.left - ins.right, 148.5 - ins.top - ins.bottom, mmToPx, fCfg);
            }
            drawSingleCertToCanvas(ctx, pageWpx, halfH, halfH, mmToPx, students[idx2], idx2, sigFor(idx2), stampFor(idx2), varFor(idx2));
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

  // ==================== INTERACTIVE LIVE-HOVER FONT PICKER (DI CHUỘT ĐỔI FONT TRỰC TIẾP NHƯ WORD!) ====================
  let _openFontPickerCleanup = null;

  function closeAnyOpenFontPicker(containerEl, restorePreview = true) {
    if (typeof _openFontPickerCleanup === 'function') {
      const fn = _openFontPickerCleanup;
      _openFontPickerCleanup = null;
      fn(restorePreview);
      return;
    }
    if (restorePreview && certState.hoverFontPreview) {
      certState.hoverFontPreview = null;
      if (containerEl) refreshLiveCertPreview(containerEl);
    }
  }

  function renderFontPickerItemsHtml(selectedId, filterQuery = '') {
    const all = getAllFontOptions();
    const nq = U().normalizeText(filterQuery || '').trim();
    const groups = new Map();
    all.forEach((f) => {
      if (nq && !U().normalizeText(`${f.label} ${f.group}`).includes(nq)) return;
      if (!groups.has(f.group)) groups.set(f.group, []);
      groups.get(f.group).push(f);
    });
    if (groups.size === 0) {
      return '<div class="cert-fp-empty">Không tìm thấy font phù hợp</div>';
    }
    let html = '';
    groups.forEach((items, groupLabel) => {
      html += `<div class="cert-fp-group">${U().escapeHtml(groupLabel)}</div>`;
      items.forEach((f) => {
        const previewFam = sanitizeCssFontFamily(f.isLegacyTcvn3 ? (f.fallbackCssFamily || f.cssFamily) : f.cssFamily);
        const isSel = f.id === selectedId;
        html += `
          <button type="button" class="cert-fp-item ${isSel ? 'is-selected' : ''}" data-fp-font="${U().escapeHtml(f.id)}">
            <span class="cert-fp-item-name" style="font-family:${previewFam};">${U().escapeHtml(f.label)}</span>
            ${isSel ? '<span class="cert-fp-check">✓</span>' : ''}
          </button>
        `;
      });
    });
    return html;
  }

  function renderCustomFontPickerHtml(pickerId, selectedId, titleAttr = 'Chọn kiểu font chữ (di chuột để xem trước ngay)') {
    const fObj = getFontOptionById(selectedId);
    const previewFam = sanitizeCssFontFamily(fObj.isLegacyTcvn3 ? (fObj.fallbackCssFamily || fObj.cssFamily) : fObj.cssFamily);
    return `
      <div class="cert-fp-wrap" id="${pickerId}">
        <button type="button" class="input-ctl cert-fp-trigger" data-fp-trigger title="${U().escapeHtml(titleAttr)}">
          <span class="cert-fp-cur" data-fp-cur style="font-family:${previewFam};">${U().escapeHtml(fObj.label)}</span>
          <span class="cert-fp-arrow">▾</span>
        </button>
        <div class="cert-fp-menu hidden" data-fp-menu>
          <div class="cert-fp-search-wrap">
            <input type="text" class="cert-fp-search" data-fp-search placeholder="🔍 Tìm font hoặc di chuột xem trước..." autocomplete="off" />
          </div>
          <div class="cert-fp-list" data-fp-list></div>
        </div>
      </div>
    `;
  }

  function mountCustomFontPicker(containerEl, pickerId, getBlockKey, getSelectedId, onSelectFont) {
    const wrap = containerEl.querySelector(`#${pickerId}`);
    if (!wrap) return;
    const trigger = wrap.querySelector('[data-fp-trigger]');
    const menu = wrap.querySelector('[data-fp-menu]');
    const searchInp = wrap.querySelector('[data-fp-search]');
    const listEl = wrap.querySelector('[data-fp-list]');
    if (!trigger || !menu || !listEl) return;

    let isOpen = false;
    let activeHoverIdx = -1;

    const previewHover = (fontId) => {
      const bKey = getBlockKey();
      if (certState.hoverFontPreview && certState.hoverFontPreview.blockKey === bKey && certState.hoverFontPreview.fontId === fontId) {
        return;
      }
      certState.hoverFontPreview = { blockKey: bKey, fontId };
      refreshLiveCertPreview(containerEl);
      preloadSingleFontById(fontId).then((loadedNew) => {
        if (loadedNew && certState.hoverFontPreview && certState.hoverFontPreview.fontId === fontId) {
          refreshLiveCertPreview(containerEl);
        }
      });
    };

    const clearHover = () => {
      if (!certState.hoverFontPreview) return;
      certState.hoverFontPreview = null;
      refreshLiveCertPreview(containerEl);
    };

    const bindListItems = () => {
      const items = Array.from(listEl.querySelectorAll('.cert-fp-item'));
      items.forEach((btn, idx) => {
        btn.onmouseenter = () => {
          activeHoverIdx = idx;
          items.forEach((x, i) => x.classList.toggle('is-hover', i === idx));
          previewHover(btn.dataset.fpFont);
        };
        btn.onclick = (e) => {
          e.stopPropagation();
          const chosen = btn.dataset.fpFont;
          closeMenu(false);
          certState.hoverFontPreview = null;
          onSelectFont(chosen);
        };
      });
    };

    const onDocClick = (e) => {
      if (!wrap.contains(e.target)) closeMenu(true);
    };
    const onDocKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      const items = Array.from(listEl.querySelectorAll('.cert-fp-item'));
      if (!items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeHoverIdx < 0) {
          activeHoverIdx = items.findIndex((x) => x.classList.contains('is-selected'));
        }
        activeHoverIdx = e.key === 'ArrowDown'
          ? (activeHoverIdx + 1) % items.length
          : (activeHoverIdx - 1 + items.length) % items.length;
        items.forEach((x, i) => x.classList.toggle('is-hover', i === activeHoverIdx));
        items[activeHoverIdx].scrollIntoView({ block: 'nearest' });
        previewHover(items[activeHoverIdx].dataset.fpFont);
      } else if (e.key === 'Enter' && activeHoverIdx >= 0 && items[activeHoverIdx]) {
        e.preventDefault();
        const chosen = items[activeHoverIdx].dataset.fpFont;
        closeMenu(false);
        certState.hoverFontPreview = null;
        onSelectFont(chosen);
      }
    };

    const closeMenu = (restorePreview = true) => {
      if (!isOpen) return;
      isOpen = false;
      menu.classList.add('hidden');
      wrap.classList.remove('is-open');
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onDocKeyDown);
      if (_openFontPickerCleanup === closeMenu) _openFontPickerCleanup = null;
      if (restorePreview) clearHover();
    };

    const openMenu = () => {
      closeAnyOpenFontPicker(containerEl, true);
      isOpen = true;
      activeHoverIdx = -1;
      if (searchInp) searchInp.value = '';
      listEl.innerHTML = renderFontPickerItemsHtml(getSelectedId(), '');
      bindListItems();
      menu.classList.remove('hidden');
      wrap.classList.add('is-open');
      _openFontPickerCleanup = closeMenu;
      setTimeout(() => {
        document.addEventListener('click', onDocClick);
        document.addEventListener('keydown', onDocKeyDown);
      }, 0);
      requestAnimationFrame(() => {
        const selEl = listEl.querySelector('.cert-fp-item.is-selected');
        if (selEl) selEl.scrollIntoView({ block: 'nearest' });
        if (searchInp) searchInp.focus();
      });
      // Nạp nền sẵn các font thư pháp để di chuột tới đâu hiện tức thì tới đó!
      BUILTIN_FONT_OPTIONS.slice(0, 12).forEach((f) => preloadSingleFontById(f.id));
    };

    listEl.onmouseleave = () => {
      activeHoverIdx = -1;
      listEl.querySelectorAll('.cert-fp-item.is-hover').forEach((x) => x.classList.remove('is-hover'));
      clearHover();
    };

    if (searchInp) {
      searchInp.oninput = () => {
        activeHoverIdx = -1;
        listEl.innerHTML = renderFontPickerItemsHtml(getSelectedId(), searchInp.value);
        bindListItems();
      };
    }

    trigger.onclick = (e) => {
      e.stopPropagation();
      if (isOpen) closeMenu(true);
      else openMenu();
    };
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
          ${renderCustomFontPickerHtml('certWtFontPicker', cur.fontId, 'Mở danh sách font — di chuột tới đâu đổi font trực tiếp trên biểu mẫu tới đó!')}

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

    const sigList = asset.signatures || [];
    const stampList = asset.stamps || [];
    const mediaPlan = getCertMediaPlan(students.length);
    const firstIdx = Math.min(students.length - 1, certState.previewPageIdx * certState.perPage);
    const curSigIdx = mediaPlan.sigSeq[firstIdx];
    const curStampIdx = mediaPlan.stampSeq[firstIdx];
    const previewSigSrc = (curSigIdx >= 0 && sigList[curSigIdx]) ? sigList[curSigIdx] : (sigList[0] || '');
    const previewStampSrc = (curStampIdx >= 0 && stampList[curStampIdx]) ? stampList[curStampIdx] : (stampList[0] || '');

    const effSigRand = (!certState.sigRandomCount || certState.sigRandomCount <= 0)
      ? Math.max(1, sigList.length)
      : Math.min(Math.max(1, sigList.length), certState.sigRandomCount);
    const effStampRand = (!certState.stampRandomCount || certState.stampRandomCount <= 0)
      ? Math.max(1, stampList.length)
      : Math.min(Math.max(1, stampList.length), certState.stampRandomCount);

    const buildRandOptions = (availCount, selectedCount, noun) => {
      const maxOpt = Math.max(1, Math.min(10, availCount));
      let opts = `<option value="1" ${selectedCount === 1 ? 'selected' : ''}>Cố định (1 ${noun})</option>`;
      for (let k = 2; k <= maxOpt; k++) {
        opts += `<option value="${k}" ${selectedCount === k ? 'selected' : ''}>Ngẫu nhiên ${k} ${noun}</option>`;
      }
      return opts;
    };

    const baseOffX = Number.isFinite(Number(certState.stampOffsetXMm)) ? Number(certState.stampOffsetXMm) : DEFAULT_STAMP_OFFSET_X_MM;
    const baseOffY = Number.isFinite(Number(certState.stampOffsetYMm)) ? Number(certState.stampOffsetYMm) : DEFAULT_STAMP_OFFSET_Y_MM;

    return `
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

      <!-- Hộp Chữ ký & Con dấu đỏ lưu theo từng đơn vị (tự nạp từ Cài đặt — hỗ trợ tối đa 10 chữ ký & 10 con dấu) -->
      <div class="cert-assets-box">
        <div class="cert-assets-head">
          <strong>🖋 Chữ ký &amp; Con dấu đỏ — Đơn vị ${U().escapeHtml(certState.unitKey)}</strong>
          <div style="display:inline-flex;gap:5px;flex-wrap:wrap;">
            ${(certState.unitKey === 'CDMS' || certState.unitKey === 'AMSCT') ? `<button type="button" class="btn btn-xs btn-glass" id="certOpenPosSettingsBtn" title="Mở Cài đặt → Mục chức vụ để quản lý kho 10 chữ ký & 10 con dấu">⚙️ Kho 10 mẫu</button>` : ''}
            <button type="button" class="btn btn-xs btn-success" id="certSaveUnitAssetsBtn">☁ Lưu &amp; Đồng bộ</button>
          </div>
        </div>
        <div class="cert-assets-grid">
          <div class="cert-asset-slot">
            <div class="cert-asset-thumb" id="certSigPreviewBox">
              ${previewSigSrc ? `<span class="cert-asset-count-pill">Chữ ký: ${sigList.length}/10</span><img src="${previewSigSrc}" alt="Chữ ký" />` : `<span class="field-hint">Chưa có chữ ký (0/10)</span>`}
            </div>
            <input type="file" id="certSigFileInp" accept="image/*" multiple class="hidden" />
            <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="btn btn-xs btn-glass" id="certPickSigBtn">➕ Tải chữ ký (${sigList.length}/10)</button>
              ${sigList.length > 0 ? `<button type="button" class="btn btn-xs btn-danger" id="certDelSigBtn" title="Xoá toàn bộ chữ ký đơn vị này">✕</button>` : ''}
            </div>
            <div class="cert-rand-ctl">
              <select class="select-ctl cert-rand-sel" id="certSigRandomSel" title="Chọn cố định 1 chữ ký hoặc ngẫu nhiên nhiều chữ ký khác nhau giữa các bản liền kề" ${sigList.length <= 1 ? 'disabled' : ''}>
                ${buildRandOptions(sigList.length, effSigRand, 'chữ ký')}
              </select>
              ${(effSigRand === 1 && sigList.length > 1) ? `
                <select class="select-ctl cert-fixed-idx-sel" id="certFixedSigIdxSel" title="Chọn mẫu chữ ký cố định">
                  ${sigList.map((_, i) => `<option value="${i}" ${certState.fixedSigIdx === i ? 'selected' : ''}>Mẫu #${i + 1}</option>`).join('')}
                </select>
              ` : ''}
            </div>
          </div>

          <div class="cert-asset-slot">
            <div class="cert-asset-thumb" id="certStampPreviewBox">
              ${previewStampSrc ? `<span class="cert-asset-count-pill is-red">Con dấu: ${stampList.length}/10</span><img src="${previewStampSrc}" alt="Con dấu đỏ" />` : `<span class="field-hint">Chưa có con dấu (0/10)</span>`}
            </div>
            <input type="file" id="certStampFileInp" accept="image/*" multiple class="hidden" />
            <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="btn btn-xs btn-danger" id="certPickStampBtn">➕ Tải con dấu (${stampList.length}/10)</button>
              ${stampList.length > 0 ? `<button type="button" class="btn btn-xs btn-glass" id="certDelStampBtn" title="Xoá toàn bộ con dấu đơn vị này">✕</button>` : ''}
            </div>
            <div class="cert-rand-ctl">
              <select class="select-ctl cert-rand-sel" id="certStampRandomSel" title="Chọn cố định 1 con dấu hoặc ngẫu nhiên nhiều con dấu khác nhau giữa các bản liền kề" ${stampList.length <= 1 ? 'disabled' : ''}>
                ${buildRandOptions(stampList.length, effStampRand, 'con dấu')}
              </select>
              ${(effStampRand === 1 && stampList.length > 1) ? `
                <select class="select-ctl cert-fixed-idx-sel" id="certFixedStampIdxSel" title="Chọn mẫu con dấu cố định">
                  ${stampList.map((_, i) => `<option value="${i}" ${certState.fixedStampIdx === i ? 'selected' : ''}>Mẫu #${i + 1}</option>`).join('')}
                </select>
              ` : ''}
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

        <!-- Thanh kéo chỉnh Cỡ con dấu & Vị trí Trái ↔ Phải / Lên ↔ Xuống -->
        <div class="cert-stamp-sliders-box">
          <div class="cert-slider-line">
            <label for="certStampOffsetXRange">◀ Trái / Phải ▶: <strong id="certStampOffsetXVal">${baseOffX > 0 ? `+${baseOffX.toFixed(1)}` : baseOffX.toFixed(1)} mm</strong></label>
            <input type="range" id="certStampOffsetXRange" min="-35" max="25" step="0.5" value="${baseOffX}" />
          </div>
          <div class="cert-slider-line">
            <label for="certStampOffsetYRange">▲ Lên / Xuống ▼: <strong id="certStampOffsetYVal">${baseOffY > 0 ? `+${baseOffY.toFixed(1)}` : baseOffY.toFixed(1)} mm</strong></label>
            <input type="range" id="certStampOffsetYRange" min="-15" max="15" step="0.5" value="${baseOffY}" />
          </div>
          <div class="cert-slider-line">
            <label for="certStampSizeRange">Cỡ con dấu: <strong id="certStampSizeVal">${certState.stampDiameterMm} mm</strong></label>
            <input type="range" id="certStampSizeRange" min="28" max="44" step="1" value="${certState.stampDiameterMm}" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px;">
            <button type="button" class="btn btn-xs btn-glass" id="certResetStampPosBtn" title="Đưa vị trí con dấu về chuẩn văn thư: đè 1/3 trái chữ ký (-21,0 mm; -2,5 mm)">↺ Vị trí chuẩn (1/3 trái)</button>
            <button type="button" class="btn btn-xs btn-glass" id="certShuffleStampBtn" title="Đổi ngẫu nhiên chữ ký, con dấu, dịch ±1 mm & xoay nhẹ khác nhau giữa các bản liền kề">🎲 Đổi ngẫu nhiên</button>
          </div>
          <div class="field-hint" style="margin-top:2px;">✓ Tự động đổi dấu, dịch trái/phải ~1 mm &amp; xoay nhẹ (~0,5–1 mm viền dấu) để các bản liền kề luôn khác nhau tự nhiên</div>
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
          ${renderCustomFontPickerHtml('certQuickStudentFontPicker', certState.styles.student.fontId, 'Chọn font tên học viên — di chuột tới đâu xem trước ngay tới đó!')}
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

      <!-- 6. Khung viền chứng chỉ (tích chọn để bật/tắt, kéo trực tiếp trên A4 & lưu mặc định) -->
      ${renderFrameSectionControlsHtml()}

      <div class="ext-export-bar">
        <button type="button" class="btn btn-glass ext-mob-zoom-btn" id="extMobZoomBtn">👁 Xem chứng chỉ</button>
        <button type="button" class="btn btn-primary" id="certSaveHistoryBtn" title="Lưu lại bản chứng chỉ này vào Lịch sử theo tài khoản đăng nhập">💾 Lưu lịch sử</button>
        <button type="button" class="btn btn-danger" id="certExportPdfBtn">📕 Xuất PDF chứng chỉ (${students.length} bản • ${totalPages} trang)</button>
      </div>
    `;
  }

  function renderFrameSectionControlsHtml() {
    const f = normalizeFrameConfig(certState.frame);
    certState.frame = f;
    const isHalf = certState.perPage === 2;
    const ins = getActiveFrameInsets(f, isHalf);
    const avgX = Math.round(((ins.left + ins.right) / 2) * 10) / 10;
    const avgY = Math.round(((ins.top + ins.bottom) / 2) * 10) / 10;
    const maxY = isHalf ? 24 : 60;
    const frameSwatches = ['#B8860B', '#2F5496', '#B91C1C', '#0F766E', '#1E293B'];

    return `
      <div class="cert-frame-box" id="certFrameSectionBox">
        <div class="cert-frame-head">
          <label class="cert-frame-toggle-lbl">
            <input type="checkbox" id="certFrameEnabledCb" ${f.enabled ? 'checked' : ''} />
            <span>6. Khung viền chứng chỉ</span>
          </label>
          <button type="button" class="btn btn-xs btn-success" id="certSaveFrameDefaultBtn" title="Lưu trạng thái, kiểu khung, màu & kích thước hiện tại làm mặc định cho các chứng chỉ sau">⭐ Lưu mặc định</button>
        </div>

        <div class="cert-frame-body ${f.enabled ? '' : 'hidden'}" id="certFrameControlsBody">
          <div class="field-hint" style="margin-bottom:8px;">
            Chọn 1 trong <strong>15 mẫu khung vector</strong> dưới đây — có thể <strong>kéo trực tiếp 8 chấm xanh trên khung biểu mẫu A4</strong> bên phải để nới rộng / thu gọn tuỳ ý.
          </div>

          <div class="cert-frame-grid" id="certFrameGrid">
            ${CERT_FRAME_TEMPLATES.map((tpl) => {
              const active = f.styleId === tpl.id;
              const previewCfg = { ...f, enabled: true, styleId: tpl.id, color: active ? f.color : tpl.defaultColor };
              return `
                <button type="button" class="cert-frame-card ${active ? 'active' : ''}" data-frame-id="${tpl.id}" title="${U().escapeHtml(tpl.name)}">
                  <div class="cert-frame-thumb">${buildFrameSvgMarkup(previewCfg, 100, 72, true)}</div>
                  <span class="cert-frame-card-lbl">${U().escapeHtml(tpl.name)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="cert-frame-opts-row">
            <div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:12px;font-weight:700;">Màu khung:</span>
              <input type="color" id="certFrameColorInp" value="${U().escapeHtml(f.color)}" title="Chọn màu khung tuỳ ý" />
              ${frameSwatches.map((hex) => `<button type="button" class="cert-wt-swatch ${String(f.color).toLowerCase() === hex.toLowerCase() ? 'active' : ''}" data-frame-color="${hex}" style="background:${hex};" title="${hex}"></button>`).join('')}
            </div>
            <div style="display:inline-flex;align-items:center;gap:6px;">
              <span style="font-size:12px;font-weight:700;">Độ dày: <strong id="certFrameThickVal">${f.thickness.toFixed(1)}x</strong></span>
              <input type="range" id="certFrameThickRange" min="0.6" max="1.8" step="0.1" value="${f.thickness}" style="width:92px;accent-color:var(--primary);" />
            </div>
          </div>

          <div class="cert-stamp-sliders-box" style="margin-top:8px;">
            <div class="cert-slider-line">
              <label for="certFrameMarginXRange">Lề Trái/Phải: <strong id="certFrameMarginXVal">${ins.left} / ${ins.right} mm</strong></label>
              <input type="range" id="certFrameMarginXRange" min="2.5" max="45" step="0.5" value="${avgX}" />
            </div>
            <div class="cert-slider-line">
              <label for="certFrameMarginYRange">Lề Trên/Dưới: <strong id="certFrameMarginYVal">${ins.top} / ${ins.bottom} mm</strong></label>
              <input type="range" id="certFrameMarginYRange" min="2.5" max="${maxY}" step="0.5" value="${avgY}" />
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">
              <span class="field-hint">Tự tách riêng kích thước cho chế độ 1 và 2 chứng chỉ/trang</span>
              <button type="button" class="btn btn-xs btn-glass" id="certResetFrameMarginsBtn">↺ Cân đều</button>
            </div>
          </div>
        </div>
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
    const qCur = containerEl.querySelector('#certQuickStudentFontPicker [data-fp-cur]');
    if (qCur) {
      const fStud = getFontOptionById(certState.styles.student.fontId);
      qCur.textContent = fStud.label;
      qCur.style.fontFamily = sanitizeCssFontFamily(fStud.isLegacyTcvn3 ? (fStud.fallbackCssFamily || fStud.cssFamily) : fStud.cssFamily);
    }
    if (leftPane && savedLeftTop > 0) leftPane.scrollTop = savedLeftTop;
    if (savedWinY > 0 && window.innerWidth <= 1120) window.scrollTo(0, savedWinY);
  }

  function syncFrameMarginInputs(containerEl) {
    if (!containerEl || !certState.frame) return;
    const isHalf = certState.perPage === 2;
    const ins = getActiveFrameInsets(certState.frame, isHalf);
    const lx = containerEl.querySelector('#certFrameMarginXVal');
    if (lx) lx.textContent = `${ins.left} / ${ins.right} mm`;
    const ly = containerEl.querySelector('#certFrameMarginYVal');
    if (ly) ly.textContent = `${ins.top} / ${ins.bottom} mm`;
    const rx = containerEl.querySelector('#certFrameMarginXRange');
    if (rx) rx.value = String(Math.round(((ins.left + ins.right) / 2) * 10) / 10);
    const ry = containerEl.querySelector('#certFrameMarginYRange');
    if (ry) ry.value = String(Math.round(((ins.top + ins.bottom) / 2) * 10) / 10);
  }

  function bindFrameDragHandles(host, containerEl) {
    if (!host || !certState.frame || !certState.frame.enabled) return;
    host.querySelectorAll('.cert-fh[data-fh]').forEach((handle) => {
      handle.onclick = (e) => e.stopPropagation();
      handle.onpointerdown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dir = handle.dataset.fh;
        const isHalf = handle.dataset.fhalf === '1';
        const slotEl = handle.closest('[data-cert-slot-box]');
        if (!slotEl) return;
        const slotRect = slotEl.getBoundingClientRect();
        if (!slotRect.width || !slotRect.height) return;

        const slotHeightMm = isHalf ? 148.5 : 297;
        const startX = e.clientX;
        const startY = e.clientY;
        const startIns = { ...getActiveFrameInsets(certState.frame, isHalf) };
        const overlays = Array.from(host.querySelectorAll('.cert-frame-overlay'));
        let rafId = 0;
        let latestIns = { ...startIns };

        try { handle.setPointerCapture(e.pointerId); } catch (_) {}
        document.body.classList.add('cert-dragging-frame');

        const paintOverlayLive = () => {
          rafId = 0;
          const wMm = Math.max(20, 210 - latestIns.left - latestIns.right);
          const hMm = Math.max(20, slotHeightMm - latestIns.top - latestIns.bottom);
          overlays.forEach((ov) => {
            ov.style.left = `${latestIns.left}mm`;
            ov.style.top = `${latestIns.top}mm`;
            ov.style.width = `${wMm.toFixed(2)}mm`;
            ov.style.height = `${hMm.toFixed(2)}mm`;
          });
          syncFrameMarginInputs(containerEl);
        };

        const onMove = (ev) => {
          ev.preventDefault();
          const dxMm = ((ev.clientX - startX) / slotRect.width) * 210;
          const dyMm = ((ev.clientY - startY) / slotRect.height) * slotHeightMm;
          const next = { ...startIns };
          if (dir.includes('w')) next.left = startIns.left + dxMm;
          if (dir.includes('e')) next.right = startIns.right - dxMm;
          if (dir.includes('n')) next.top = startIns.top + dyMm;
          if (dir.includes('s')) next.bottom = startIns.bottom - dyMm;
          latestIns = clampFrameInsets(next, isHalf);
          if (isHalf) certState.frame.half = latestIns;
          else certState.frame.single = latestIns;
          if (!rafId) rafId = requestAnimationFrame(paintOverlayLive);
        };

        const onEnd = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onEnd);
          window.removeEventListener('pointercancel', onEnd);
          document.body.classList.remove('cert-dragging-frame');
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          syncFrameMarginInputs(containerEl);
          // Re-render SVG crisp geometry for the new frame dimensions without moving scroll!
          refreshLiveCertPreview(containerEl);
        };

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onEnd);
        window.addEventListener('pointercancel', onEnd);
      };
    });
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
    bindFrameDragHandles(host, containerEl);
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

    mountCustomFontPicker(
      containerEl,
      'certWtFontPicker',
      () => certState.activeStyleBlock || 'student',
      () => (certState.styles[certState.activeStyleBlock || 'student'] || DEFAULT_BLOCK_STYLES.student).fontId,
      (nextId) => {
        const bKey = certState.activeStyleBlock || 'student';
        const targetStyle = certState.styles[bKey];
        const fObj = getFontOptionById(nextId);
        targetStyle.fontId = nextId;
        if (fObj.singleWeight400 || nextId === 'vn_script_local') {
          targetStyle.bold = false;
        }
        if (bKey === 'student' && certState.syncPrefixWithStudent) {
          certState.styles.prefix.fontId = nextId;
          certState.styles.prefix.bold = targetStyle.bold;
        }
        updateToolbarDomOnly(containerEl);
        commitStyleChange(true);
      }
    );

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

    mountCustomFontPicker(
      containerEl,
      'certQuickStudentFontPicker',
      () => 'student',
      () => certState.styles.student.fontId,
      (fid) => {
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
      }
    );
    const prefSel = containerEl.querySelector('#certPrefixSel');
    if (prefSel) prefSel.onchange = () => { certState.namePrefix = prefSel.value; refresh(); };
    const convCb = containerEl.querySelector('#certAutoConvCb');
    if (convCb) convCb.onchange = () => { certState.autoConvertLegacy = convCb.checked; refresh(); };
    const syncPrefCb = containerEl.querySelector('#certSyncPrefixCb');
    if (syncPrefCb) syncPrefCb.onchange = () => { certState.syncPrefixWithStudent = syncPrefCb.checked; };

    const stampOffXR = containerEl.querySelector('#certStampOffsetXRange');
    if (stampOffXR) {
      stampOffXR.oninput = () => {
        certState.stampOffsetXMm = Number(stampOffXR.value);
        const lbl = containerEl.querySelector('#certStampOffsetXVal');
        if (lbl) lbl.textContent = `${certState.stampOffsetXMm > 0 ? '+' : ''}${certState.stampOffsetXMm.toFixed(1)} mm`;
        refresh();
      };
    }

    const stampOffYR = containerEl.querySelector('#certStampOffsetYRange');
    if (stampOffYR) {
      stampOffYR.oninput = () => {
        certState.stampOffsetYMm = Number(stampOffYR.value);
        const lbl = containerEl.querySelector('#certStampOffsetYVal');
        if (lbl) lbl.textContent = `${certState.stampOffsetYMm > 0 ? '+' : ''}${certState.stampOffsetYMm.toFixed(1)} mm`;
        refresh();
      };
    }

    const resetStampPosBtn = containerEl.querySelector('#certResetStampPosBtn');
    if (resetStampPosBtn) {
      resetStampPosBtn.onclick = () => {
        certState.stampOffsetXMm = DEFAULT_STAMP_OFFSET_X_MM;
        certState.stampOffsetYMm = DEFAULT_STAMP_OFFSET_Y_MM;
        certState.stampDiameterMm = DEFAULT_STAMP_DIAMETER_MM;
        if (stampOffXR) stampOffXR.value = String(DEFAULT_STAMP_OFFSET_X_MM);
        if (stampOffYR) stampOffYR.value = String(DEFAULT_STAMP_OFFSET_Y_MM);
        const lx = containerEl.querySelector('#certStampOffsetXVal');
        if (lx) lx.textContent = `${DEFAULT_STAMP_OFFSET_X_MM.toFixed(1)} mm`;
        const ly = containerEl.querySelector('#certStampOffsetYVal');
        if (ly) ly.textContent = `${DEFAULT_STAMP_OFFSET_Y_MM.toFixed(1)} mm`;
        const sr = containerEl.querySelector('#certStampSizeRange');
        if (sr) sr.value = String(DEFAULT_STAMP_DIAMETER_MM);
        const ls = containerEl.querySelector('#certStampSizeVal');
        if (ls) ls.textContent = `${DEFAULT_STAMP_DIAMETER_MM} mm`;
        refresh();
        hostCallbacks.showToast('Đã đặt con dấu về vị trí chuẩn văn thư (-21,0 mm; -2,5 mm)!', 'info', 2000);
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
        rerenderAll();
        hostCallbacks.showToast('Đã đổi ngẫu nhiên chữ ký, con dấu & vị trí đóng dấu!', 'info', 1600);
      };
    }

    const sigRandSel = containerEl.querySelector('#certSigRandomSel');
    if (sigRandSel) {
      sigRandSel.onchange = () => {
        certState.sigRandomCount = Number(sigRandSel.value) || 1;
        rerenderAll();
      };
    }
    const fixedSigSel = containerEl.querySelector('#certFixedSigIdxSel');
    if (fixedSigSel) {
      fixedSigSel.onchange = () => {
        certState.fixedSigIdx = Number(fixedSigSel.value) || 0;
        rerenderAll();
      };
    }

    const stampRandSel = containerEl.querySelector('#certStampRandomSel');
    if (stampRandSel) {
      stampRandSel.onchange = () => {
        certState.stampRandomCount = Number(stampRandSel.value) || 1;
        rerenderAll();
      };
    }
    const fixedStampSel = containerEl.querySelector('#certFixedStampIdxSel');
    if (fixedStampSel) {
      fixedStampSel.onchange = () => {
        certState.fixedStampIdx = Number(fixedStampSel.value) || 0;
        rerenderAll();
      };
    }

    const openPosSetBtn = containerEl.querySelector('#certOpenPosSettingsBtn');
    if (openPosSetBtn) {
      openPosSetBtn.onclick = () => {
        if (typeof hostCallbacks.openPositionsSettings === 'function') {
          hostCallbacks.openPositionsSettings(certState.unitKey);
        }
      };
    }

    const persistUnitAssetPatch = async (patch) => {
      const cur = getUnitSavedAsset(certState.unitKey);
      const nextSigs = patch.signatures !== undefined ? patch.signatures.slice(0, 10) : cur.signatures;
      const nextStamps = patch.stamps !== undefined ? patch.stamps.slice(0, 10) : cur.stamps;
      const next = {
        ...cur,
        unitLine1: certState.unitLine1,
        unitLine2: certState.unitLine2,
        signerTitle: certState.signerTitle,
        signerName: certState.signerName,
        stampOffsetXMm: certState.stampOffsetXMm,
        stampOffsetYMm: certState.stampOffsetYMm,
        stampDiameterMm: certState.stampDiameterMm,
        styles: JSON.parse(JSON.stringify(certState.styles)),
        frameDefault: normalizeFrameConfig(certState.frame),
        ...patch,
        signatures: nextSigs,
        stamps: nextStamps,
        signature: nextSigs[0] || '',
        stamp: nextStamps[0] || '',
        updatedAt: Date.now()
      };
      await hostCallbacks.saveCertUnitAssets(certState.unitKey, next);
    };

    const pickSigBtn = containerEl.querySelector('#certPickSigBtn');
    const sigInp = containerEl.querySelector('#certSigFileInp');
    if (pickSigBtn && sigInp) {
      pickSigBtn.onclick = () => sigInp.click();
      sigInp.onchange = async () => {
        const rawFiles = Array.from(sigInp.files || []);
        sigInp.value = '';
        if (!rawFiles.length) return;
        const curAsset = getUnitSavedAsset(certState.unitKey);
        const curList = [...curAsset.signatures];
        const remain = 10 - curList.length;
        if (remain <= 0) {
          return hostCallbacks.showToast(`Đơn vị ${certState.unitKey} đã đủ tối đa 10 chữ ký! Mở "⚙️ Kho 10 mẫu" hoặc bấm ✕ để xoá bớt.`, 'error', 3500);
        }
        const files = rawFiles.slice(0, remain);
        try {
          let firstPng = '';
          let added = 0;
          for (const f of files) {
            const png = await processStampOrSignaturePng(f, 'signature');
            curList.push(png);
            if (!firstPng) firstPng = png;
            added++;
          }
          await hostCallbacks.playUploadAnimation(firstPng, files[0].name, added, `Tải & tách nền ${added} chữ ký thành công`);
          await persistUnitAssetPatch({ signatures: curList });
          rerenderAll();
          hostCallbacks.showToast(`Đã lưu & đồng bộ ${curList.length}/10 chữ ký cho đơn vị ${certState.unitKey}!`, 'success', 2600);
        } catch (err) {
          hostCallbacks.showToast('Lỗi tải chữ ký: ' + err.message, 'error', 3500);
        }
      };
    }
    const delSigBtn = containerEl.querySelector('#certDelSigBtn');
    if (delSigBtn) {
      delSigBtn.onclick = async () => {
        await persistUnitAssetPatch({ signatures: [] });
        certState.fixedSigIdx = 0;
        rerenderAll();
        hostCallbacks.showToast('Đã gỡ toàn bộ chữ ký của đơn vị này', 'info', 1800);
      };
    }

    const pickStampBtn = containerEl.querySelector('#certPickStampBtn');
    const stampInp = containerEl.querySelector('#certStampFileInp');
    if (pickStampBtn && stampInp) {
      pickStampBtn.onclick = () => stampInp.click();
      stampInp.onchange = async () => {
        const rawFiles = Array.from(stampInp.files || []);
        stampInp.value = '';
        if (!rawFiles.length) return;
        const curAsset = getUnitSavedAsset(certState.unitKey);
        const curList = [...curAsset.stamps];
        const remain = 10 - curList.length;
        if (remain <= 0) {
          return hostCallbacks.showToast(`Đơn vị ${certState.unitKey} đã đủ tối đa 10 con dấu! Mở "⚙️ Kho 10 mẫu" hoặc bấm ✕ để xoá bớt.`, 'error', 3500);
        }
        const files = rawFiles.slice(0, remain);
        try {
          let firstPng = '';
          let added = 0;
          for (const f of files) {
            const png = await processStampOrSignaturePng(f, 'stamp');
            curList.push(png);
            if (!firstPng) firstPng = png;
            added++;
          }
          await hostCallbacks.playUploadAnimation(firstPng, files[0].name, added, `Tải & tách nền ${added} con dấu đỏ thành công`);
          await persistUnitAssetPatch({ stamps: curList });
          rerenderAll();
          hostCallbacks.showToast(`Đã lưu & đồng bộ ${curList.length}/10 con dấu đỏ cho đơn vị ${certState.unitKey}!`, 'success', 2600);
        } catch (err) {
          hostCallbacks.showToast('Lỗi tải con dấu: ' + err.message, 'error', 3500);
        }
      };
    }
    const delStampBtn = containerEl.querySelector('#certDelStampBtn');
    if (delStampBtn) {
      delStampBtn.onclick = async () => {
        await persistUnitAssetPatch({ stamps: [] });
        certState.fixedStampIdx = 0;
        rerenderAll();
        hostCallbacks.showToast('Đã gỡ toàn bộ con dấu của đơn vị này', 'info', 1800);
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

    // === 6. KHUNG VIỀN CHỨNG CHỈ EVENT BINDERS ===
    const frameCb = containerEl.querySelector('#certFrameEnabledCb');
    if (frameCb) {
      frameCb.onchange = () => {
        certState.frame.enabled = frameCb.checked;
        const body = containerEl.querySelector('#certFrameControlsBody');
        if (body) body.classList.toggle('hidden', !frameCb.checked);
        refresh();
      };
    }

    containerEl.querySelectorAll('#certFrameGrid [data-frame-id]').forEach((btn) => {
      btn.onclick = () => {
        const fid = btn.dataset.frameId;
        const tpl = CERT_FRAME_TEMPLATES.find((t) => t.id === fid);
        certState.frame.styleId = fid;
        if (tpl) {
          certState.frame.color = tpl.defaultColor;
          const ci = containerEl.querySelector('#certFrameColorInp');
          if (ci) ci.value = tpl.defaultColor;
          containerEl.querySelectorAll('[data-frame-color]').forEach((sw) => {
            sw.classList.toggle('active', sw.dataset.frameColor.toLowerCase() === tpl.defaultColor.toLowerCase());
          });
        }
        containerEl.querySelectorAll('#certFrameGrid [data-frame-id]').forEach((x) => {
          x.classList.toggle('active', x.dataset.frameId === fid);
        });
        refresh();
      };
    });

    const applyFrameColor = (hex) => {
      certState.frame.color = hex;
      const ci = containerEl.querySelector('#certFrameColorInp');
      if (ci && ci.value.toLowerCase() !== hex.toLowerCase()) ci.value = hex;
      containerEl.querySelectorAll('[data-frame-color]').forEach((sw) => {
        sw.classList.toggle('active', sw.dataset.frameColor.toLowerCase() === hex.toLowerCase());
      });
      // Update active card thumbnail color too
      const activeThumb = containerEl.querySelector(`#certFrameGrid [data-frame-id="${certState.frame.styleId}"] .cert-frame-thumb`);
      if (activeThumb) activeThumb.innerHTML = buildFrameSvgMarkup({ ...certState.frame, enabled: true }, 100, 72, true);
      refresh();
    };
    const frameColorInp = containerEl.querySelector('#certFrameColorInp');
    if (frameColorInp) frameColorInp.oninput = () => applyFrameColor(frameColorInp.value);
    containerEl.querySelectorAll('[data-frame-color]').forEach((sw) => {
      sw.onclick = () => applyFrameColor(sw.dataset.frameColor);
    });

    const frameThickR = containerEl.querySelector('#certFrameThickRange');
    if (frameThickR) {
      frameThickR.oninput = () => {
        certState.frame.thickness = Number(frameThickR.value) || 1.0;
        const lbl = containerEl.querySelector('#certFrameThickVal');
        if (lbl) lbl.textContent = `${certState.frame.thickness.toFixed(1)}x`;
        refresh();
      };
    }

    const frameMXR = containerEl.querySelector('#certFrameMarginXRange');
    if (frameMXR) {
      frameMXR.oninput = () => {
        const isHalf = certState.perPage === 2;
        const v = Number(frameMXR.value) || 10;
        const cur = getActiveFrameInsets(certState.frame, isHalf);
        const next = clampFrameInsets({ ...cur, left: v, right: v }, isHalf);
        if (isHalf) certState.frame.half = next;
        else certState.frame.single = next;
        syncFrameMarginInputs(containerEl);
        refresh();
      };
    }
    const frameMYR = containerEl.querySelector('#certFrameMarginYRange');
    if (frameMYR) {
      frameMYR.oninput = () => {
        const isHalf = certState.perPage === 2;
        const v = Number(frameMYR.value) || (isHalf ? 6 : 12);
        const cur = getActiveFrameInsets(certState.frame, isHalf);
        const next = clampFrameInsets({ ...cur, top: v, bottom: v }, isHalf);
        if (isHalf) certState.frame.half = next;
        else certState.frame.single = next;
        syncFrameMarginInputs(containerEl);
        refresh();
      };
    }

    const resetFrameBtn = containerEl.querySelector('#certResetFrameMarginsBtn');
    if (resetFrameBtn) {
      resetFrameBtn.onclick = () => {
        const isHalf = certState.perPage === 2;
        if (isHalf) certState.frame.half = { ...DEFAULT_FRAME_CFG.half };
        else certState.frame.single = { ...DEFAULT_FRAME_CFG.single };
        syncFrameMarginInputs(containerEl);
        refresh();
      };
    }

    const saveFrameDefBtn = containerEl.querySelector('#certSaveFrameDefaultBtn');
    if (saveFrameDefBtn) {
      saveFrameDefBtn.onclick = async () => {
        const normalized = normalizeFrameConfig(certState.frame);
        certState.frame = normalized;
        saveDefaultFrameLocal(normalized);
        await persistUnitAssetPatch({ frameDefault: normalized });
        hostCallbacks.showToast(
          normalized.enabled
            ? `Đã lưu khung mặc định cho các chứng chỉ sau (${certState.unitKey})!`
            : `Đã lưu mặc định: Không dùng khung viền cho các chứng chỉ sau!`,
          'success',
          2600
        );
      };
    }

    // === LƯU LỊCH SỬ XUẤT FILE CHỨNG CHỈ ===
    const saveHistBtn = containerEl.querySelector('#certSaveHistoryBtn');
    if (saveHistBtn) {
      saveHistBtn.onclick = async () => {
        if (typeof hostCallbacks.saveCertHistoryItem !== 'function') return;
        const snap = buildCurrentCertSnapshot();
        const saved = await hostCallbacks.saveCertHistoryItem(snap);
        if (saved) {
          refreshCertHistoryPanel(containerEl);
          hostCallbacks.showToast(`Đã lưu "${snap.title}" (${snap.studentCount} HV) vào Lịch sử chứng chỉ!`, 'success', 2600);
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

    bindCertHistoryEvents(containerEl.querySelector('#certHistoryPanelSection'), containerEl, rerenderAll);
  }

  // ==================== LỊCH SỬ XUẤT CHỨNG CHỈ (RIÊNG THEO TÀI KHOẢN / QUẢN TRỊ VIÊN XEM ĐƯỢC THÀNH VIÊN) ====================
  function buildCurrentCertSnapshot() {
    const students = getStudentList();
    const perPage = certState.perPage === 2 ? 2 : 1;
    const pageCount = Math.max(1, Math.ceil(students.length / perPage));
    const firstCourseLine = String(certState.courseContent || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean) || '';
    const title = (firstCourseLine || certState.certHeading || 'Chứng chỉ chiêu sinh').slice(0, 90);
    return {
      title,
      unitKey: certState.unitKey,
      unitLine1: certState.unitLine1,
      unitLine2: certState.unitLine2,
      certHeading: certState.certHeading,
      namePrefix: certState.namePrefix,
      syncPrefixWithStudent: !!certState.syncPrefixWithStudent,
      leadText: certState.leadText,
      courseContent: certState.courseContent,
      place: certState.place,
      day: certState.day,
      month: certState.month,
      year: certState.year,
      signerTitle: certState.signerTitle,
      signerName: certState.signerName,
      perPage,
      showCutLine: !!certState.showCutLine,
      studentsText: certState.studentsText,
      studentCount: students.length,
      pageCount,
      stampDiameterMm: certState.stampDiameterMm,
      stampOffsetXMm: certState.stampOffsetXMm,
      stampOffsetYMm: certState.stampOffsetYMm,
      sigRandomCount: certState.sigRandomCount,
      stampRandomCount: certState.stampRandomCount,
      fixedSigIdx: certState.fixedSigIdx,
      fixedStampIdx: certState.fixedStampIdx,
      stampSeed: certState.stampSeed,
      styles: JSON.parse(JSON.stringify(certState.styles)),
      frame: normalizeFrameConfig(certState.frame)
    };
  }

  function applyCertHistorySnapshot(item) {
    if (!item || typeof item !== 'object') return;
    certState.unitKey = item.unitKey || 'CDMS';
    certState.unitLine1 = item.unitLine1 !== undefined ? item.unitLine1 : certState.unitLine1;
    certState.unitLine2 = item.unitLine2 !== undefined ? item.unitLine2 : certState.unitLine2;
    certState.certHeading = item.certHeading || 'CHỨNG NHẬN';
    certState.namePrefix = item.namePrefix !== undefined ? item.namePrefix : 'Ông/bà:';
    certState.syncPrefixWithStudent = item.syncPrefixWithStudent !== undefined ? !!item.syncPrefixWithStudent : true;
    certState.leadText = item.leadText || 'Đã hoàn thành khoá tập huấn';
    certState.courseContent = item.courseContent || '';
    certState.place = item.place || 'Hà Nội';
    certState.day = item.day || certState.day;
    certState.month = item.month || certState.month;
    certState.year = item.year || certState.year;
    certState.signerTitle = item.signerTitle || 'Giám đốc';
    certState.signerName = item.signerName || '';
    certState.perPage = item.perPage === 2 ? 2 : 1;
    certState.showCutLine = !!item.showCutLine;
    certState.studentsText = item.studentsText || '';
    certState.stampDiameterMm = Number.isFinite(Number(item.stampDiameterMm)) ? Number(item.stampDiameterMm) : DEFAULT_STAMP_DIAMETER_MM;
    certState.stampOffsetXMm = Number.isFinite(Number(item.stampOffsetXMm)) ? Number(item.stampOffsetXMm) : DEFAULT_STAMP_OFFSET_X_MM;
    certState.stampOffsetYMm = Number.isFinite(Number(item.stampOffsetYMm)) ? Number(item.stampOffsetYMm) : DEFAULT_STAMP_OFFSET_Y_MM;
    certState.sigRandomCount = Number(item.sigRandomCount) || 0;
    certState.stampRandomCount = Number(item.stampRandomCount) || 0;
    certState.fixedSigIdx = Number(item.fixedSigIdx) || 0;
    certState.fixedStampIdx = Number(item.fixedStampIdx) || 0;
    certState.stampSeed = Number(item.stampSeed) || certState.stampSeed;
    if (item.styles && typeof item.styles === 'object') {
      certState.styles = mergeStylesWithDefaults(item.styles);
      saveStylesLocal();
    }
    if (item.frame && typeof item.frame === 'object') {
      certState.frame = normalizeFrameConfig(item.frame);
    }
    certState.previewPageIdx = 0;
    certState.unitHydrated = true;
  }

  let _lastHistoryContainerEl = null;
  let _lastRerenderAll = null;

  function renderCertHistorySectionHtml() {
    const isAdmin = !!(hostCallbacks.isAdmin && hostCallbacks.isAdmin());
    const curUser = hostCallbacks.getCurrentUser ? hostCallbacks.getCurrentUser() : null;
    const allItems = (hostCallbacks.getCertHistory ? hostCallbacks.getCertHistory() : []).filter(Boolean);
    const normQ = U().normalizeText(certState.historySearch || '').trim();

    const filtered = allItems.filter((it) => {
      if (certState.historyUnitFilter !== 'all' && (it.unitKey || 'CDMS') !== certState.historyUnitFilter) return false;
      if (isAdmin) {
        if (certState.historyOwnerFilter === 'mine' && curUser && it.ownerId !== curUser.id) return false;
        if (certState.historyOwnerFilter !== 'all' && certState.historyOwnerFilter !== 'mine' && it.ownerId !== certState.historyOwnerFilter) return false;
      }
      if (!normQ) return true;
      return U().normalizeText(`${it.title || ''} ${it.courseContent || ''} ${it.studentsText || ''} ${it.unitKey || ''} ${it.ownerName || ''}`).includes(normQ);
    });

    const usersList = isAdmin && hostCallbacks.getUsersBasic ? hostCallbacks.getUsersBasic() : [];

    return `
      <div class="history-search-row">
        <h3 class="card-title" style="font-size:15.5px;">🏅 Lịch sử xuất Chứng chỉ (${filtered.length})</h3>
        <input class="input-ctl" id="certHistorySearchInp" style="max-width:250px;" placeholder="🔍 Tìm khoá học, học viên..." value="${U().escapeHtml(certState.historySearch || '')}" />
      </div>
      <div class="history-filter-bar" style="justify-content:space-between;align-items:center;">
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${[
            { k: 'all', lbl: 'Tất cả' },
            { k: 'CDMS', lbl: 'CDMS' },
            { k: 'AMSCT', lbl: 'AMSCT' },
            { k: 'OTHER', lbl: 'Khác' }
          ].map((f) => `<button type="button" class="history-filter-pill ${certState.historyUnitFilter === f.k ? 'active' : ''}" data-cert-ufilt="${f.k}">${f.lbl}</button>`).join('')}
        </div>
        ${isAdmin ? `
          <select class="select-ctl" id="certHistoryOwnerSel" style="width:auto;min-width:165px;padding:4px 8px;font-size:12px;" title="Quản trị viên lọc lịch sử theo từng tài khoản thành viên">
            <option value="all" ${certState.historyOwnerFilter === 'all' ? 'selected' : ''}>👥 Tất cả tài khoản</option>
            <option value="mine" ${certState.historyOwnerFilter === 'mine' ? 'selected' : ''}>👤 Chỉ của tôi</option>
            ${usersList.filter((u) => !curUser || u.id !== curUser.id).map((u) => `
              <option value="${U().escapeHtml(u.id)}" ${certState.historyOwnerFilter === u.id ? 'selected' : ''}>👤 ${U().escapeHtml(u.displayName)} (${u.role === 'admin' ? 'Admin' : 'TV'})</option>
            `).join('')}
          </select>
        ` : ''}
      </div>
      ${filtered.length === 0 ? `<div class="field-hint" style="padding:10px 0;">Chưa có bản chứng chỉ nào được lưu. Khi cần lưu lại để dùng hoặc tra cứu sau, hãy bấm nút <strong>"💾 Lưu lịch sử"</strong>.</div>` : ''}
      ${filtered.map((item) => {
        const unitKey = item.unitKey || 'CDMS';
        const hasFrame = !!(item.frame && item.frame.enabled);
        const studentsPreview = String(item.studentsText || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 3).join(', ');
        return `
          <div class="history-item-card">
            <div class="history-item-meta">
              <div class="history-item-title">
                ${U().escapeHtml(item.title || item.certHeading || 'Chứng chỉ')}
                <span class="fmt-badge fmt-docx">${U().escapeHtml(unitKey)}</span>
                <span class="fmt-badge fmt-xlsx">${item.studentCount || 1} HV • ${item.pageCount || 1} tr</span>
                ${hasFrame ? '<span class="fmt-badge" style="background:rgba(184,134,11,0.16);color:#92400e;">Khung viền</span>' : ''}
              </div>
              ${studentsPreview ? `<div class="history-item-sub">🎓 ${U().escapeHtml(studentsPreview)}${(item.studentCount || 0) > 3 ? ` (+${item.studentCount - 3} người)` : ''}</div>` : ''}
              <div class="history-item-sub" style="margin-top:2px;">
                ${isAdmin ? `👤 <strong>${U().escapeHtml(item.ownerName || item.ownerId || '')}</strong> • ` : ''}📅 ${U().escapeHtml(`${item.place || ''}, ${item.day || '..'}/${item.month || '..'}/${item.year || '....'}`)} • 🕒 ${U().formatDateTimeVN(item.updatedAt || item.createdAt)}
              </div>
            </div>
            <div class="history-item-actions">
              <button type="button" class="btn btn-xs btn-glass" data-certh-load="${U().escapeHtml(item.id)}" title="Nạp lại toàn bộ nội dung, danh sách học viên, font & khung để xem hoặc sửa">👁 Nạp lại</button>
              <button type="button" class="btn btn-xs btn-danger" data-certh-pdf="${U().escapeHtml(item.id)}" title="Nạp và xuất ngay file PDF bản chứng chỉ này">📕 PDF</button>
              <button type="button" class="btn btn-xs btn-glass" data-certh-del="${U().escapeHtml(item.id)}" title="Xoá khỏi lịch sử">🗑</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  function bindCertHistoryEvents(panel, containerEl, rerenderAll) {
    if (containerEl) _lastHistoryContainerEl = containerEl;
    if (rerenderAll) _lastRerenderAll = rerenderAll;
    if (!panel) return;

    const searchInp = panel.querySelector('#certHistorySearchInp');
    if (searchInp) {
      searchInp.oninput = (e) => {
        certState.historySearch = e.target.value;
        const pos = e.target.selectionStart;
        refreshCertHistoryPanel(_lastHistoryContainerEl);
        const re = document.getElementById('certHistorySearchInp');
        if (re) { re.focus(); re.setSelectionRange(pos, pos); }
      };
    }

    panel.querySelectorAll('[data-cert-ufilt]').forEach((b) => {
      b.onclick = () => {
        certState.historyUnitFilter = b.dataset.certUfilt;
        refreshCertHistoryPanel(_lastHistoryContainerEl);
      };
    });

    const ownerSel = panel.querySelector('#certHistoryOwnerSel');
    if (ownerSel) {
      ownerSel.onchange = () => {
        certState.historyOwnerFilter = ownerSel.value;
        refreshCertHistoryPanel(_lastHistoryContainerEl);
      };
    }

    const getById = (id) => (hostCallbacks.getCertHistory ? hostCallbacks.getCertHistory() : []).find((x) => x.id === id);

    panel.querySelectorAll('[data-certh-load]').forEach((btn) => {
      btn.onclick = () => {
        const item = getById(btn.dataset.certhLoad);
        if (!item) return;
        applyCertHistorySnapshot(item);
        if (typeof _lastRerenderAll === 'function') _lastRerenderAll();
        hostCallbacks.showToast(`Đã nạp lại bản chứng chỉ "${item.title || ''}" (${item.studentCount || 1} HV)!`, 'info', 2200);
      };
    });

    panel.querySelectorAll('[data-certh-pdf]').forEach((btn) => {
      btn.onclick = async () => {
        const item = getById(btn.dataset.certhPdf);
        if (!item) return;
        applyCertHistorySnapshot(item);
        if (typeof _lastRerenderAll === 'function') _lastRerenderAll();
        try {
          const res = await exportCertificatesPdf();
          hostCallbacks.showToast(`Xuất thành công "${res.fname}" (${res.count} chứng chỉ • ${res.pages} trang)!`, 'success', 3000);
        } catch (err) {
          hostCallbacks.showToast('Lỗi xuất PDF: ' + err.message, 'error', 4000);
        }
      };
    });

    panel.querySelectorAll('[data-certh-del]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.certhDel;
        const item = getById(id);
        const label = (item && item.title) || 'Bản chứng chỉ đã lưu';
        hostCallbacks.showConfirmDelete(`Bạn có chắc chắn muốn xoá lịch sử chứng chỉ "${String(label).slice(0, 60)}"?`, async () => {
          await hostCallbacks.deleteCertHistoryItem(id);
          refreshCertHistoryPanel(_lastHistoryContainerEl);
          hostCallbacks.showToast('Đã xoá khỏi lịch sử chứng chỉ', 'success');
        }, String(label).slice(0, 40));
      };
    });
  }

  function refreshCertHistoryPanel(containerEl) {
    const panel = document.getElementById('certHistoryPanelSection');
    if (!panel) return;
    const lp = document.getElementById('splitLeftPane');
    const savedTop = lp ? lp.scrollTop : 0;
    panel.innerHTML = renderCertHistorySectionHtml();
    bindCertHistoryEvents(panel, containerEl || _lastHistoryContainerEl, _lastRerenderAll);
    if (lp && savedTop > 0) lp.scrollTop = savedTop;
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
      sigBox.innerHTML = asset.signatures.length > 0
        ? `<span class="cert-asset-count-pill">Chữ ký: ${asset.signatures.length}/10</span><img src="${asset.signatures[0]}" alt="Chữ ký" />`
        : `<span class="field-hint">Chưa có chữ ký (0/10)</span>`;
    }
    const stampBox = containerEl.querySelector('#certStampPreviewBox');
    if (stampBox) {
      stampBox.innerHTML = asset.stamps.length > 0
        ? `<span class="cert-asset-count-pill is-red">Con dấu: ${asset.stamps.length}/10</span><img src="${asset.stamps[0]}" alt="Con dấu đỏ" />`
        : `<span class="field-hint">Chưa có con dấu (0/10)</span>`;
    }
    const sigBtn = containerEl.querySelector('#certPickSigBtn');
    if (sigBtn) sigBtn.textContent = `➕ Tải chữ ký (${asset.signatures.length}/10)`;
    const stpBtn = containerEl.querySelector('#certPickStampBtn');
    if (stpBtn) stpBtn.textContent = `➕ Tải con dấu (${asset.stamps.length}/10)`;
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
    renderCertHistorySectionHtml,
    refreshCertHistoryPanel,
    bindEvents,
    openZoomedCertPreview,
    processStampOrSignaturePng,
    smartConvertToUnicode,
    convertUnicodeToTcvn3
  };
})();
