(() => {
  const U = window.AppUtils;
  const DB = window.AppDB;
  const CFG = window.APP_CONFIG;
  const TPL = window.DocTemplates;
  const EXP = window.DocExporter;
  const SYNC = window.SyncEngine;
  const SCHED = window.ScheduleManager;
  const EXT = window.ExtendedTools;

  // ==================== APP STATE ====================
  const state = {
    users: [],
    currentUser: null,
    selectedLoginUserId: null,
    pinBuffer: '',
    activeTab: 'tab1',
    records: [],
    schedules: [],
    qrHistory: [],
    certHistory: [],
    certAssets: {},
    lecturerTable: {
      columns: [...CFG.DEFAULT_LECTURER_COLUMNS],
      rows: []
    },
    positionsConfig: JSON.parse(JSON.stringify(CFG.DEFAULT_POSITIONS)),
    allowanceRules: JSON.parse(JSON.stringify(CFG.DEFAULT_ALLOWANCE_RULES)),
    audits: [],
    pendingAudits: [],
    tombstones: [],
    loginAnimBusy: false,
    presets: {
      names: [],
      defaultName: '',
      destinations: [],
      reasons: [],
      reasonsByTab: { tab1: [], tab2: [], tab3: [], tab4: [] },
      currencies: [],
      signers: { director: [], accountant: [], treasurer: [], proposer: [] },
      addedAt: {},
      deletedPresets: {},
      personalPositions: null
    },
    editors: {},
    historySearch: { tab1: '', tab2: '', tab3: '', tab4: '' },
    historyFormatFilter: { tab1: 'all', tab2: 'all', tab3: 'all', tab4: 'all' },
    postExportChoice: { tab1: null, tab2: null, tab3: null, tab4: null, tab5: null },
    promptCloseTimer: null,
    historyCollapsed: {},
    schedMonth: new Date().getMonth() + 1,
    schedYear: new Date().getFullYear(),
    schedRows: [],
    schedEditingHistoryId: null,
    schedAllowDateRange: true,
    modalCloseTimer: null,
    activeModalBeforeClose: null,
    schedCollapsed: {},
    deviceInfo: { deviceName: 'Trình duyệt Web', ip: '', summary: 'Đang xác định...' },
    sessionTimer: null,
    versionTimer: null,
    destLookupTimer: null,
    schedSaveTimer: null,
    schedUnitLookupTimer: null,
    suppressReasonSuggestUntil: 0,
    unreadAudits: 0,
    lastSeenAuditTs: Number(localStorage.getItem('qtdt_last_audit_ts') || 0),
    settingsOpenSections: { members: false, positions: false, allowance: false, sync: false },
    settingsPosTab: 'CDMS',
    editingRecordId: { tab1: null, tab2: null, tab3: null, tab4: null },
    extMenuOpen: false,
    mobileExtOpen: false,
    splitLeftPct: Math.max(30, Math.min(72, Number(localStorage.getItem('qtdt_split_left_pct') || 52))),
    previewResizeObserver: null
  };

  // ==================== SVG ICONS ====================
  const LIST_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>';

  const TAB_ICONS = {
    receipt: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
    lecturer: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="6.8" r="3.4"/><rect x="6.5" y="5.8" width="2.4" height="1.8" rx="0.6"/><rect x="10.1" y="5.8" width="2.4" height="1.8" rx="0.6"/><path d="M8.9 6.6h1.2"/><path d="M3.5 20.5v-1.2a4.6 4.6 0 0 1 4.6-4.6h2.8a4.2 4.2 0 0 1 2.5.8"/><rect x="14.2" y="10.2" width="6.8" height="9.4" rx="1.2"/><path d="M16.2 10.2v9.4"/><path d="M17.8 13.4h1.6"/><path d="M17.8 16h1.6"/></svg>',
    car: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.2" cy="8.2" r="1.5"/><path d="M7.2 12.2c.4-1.2 1.2-1.7 2-1.7s1.6.5 2 1.7"/><path d="M4.5 12.5 6.4 7.8A2 2 0 0 1 8.3 6.5h6.6a2 2 0 0 1 1.8 1.2l1.8 4.8"/><path d="M2.5 13.8a1.5 1.5 0 0 1 1.5-1.3h16a1.5 1.5 0 0 1 1.5 1.5v3a1 1 0 0 1-1 1h-1.5"/><path d="M2.5 13.8V17a1 1 0 0 0 1 1H5"/><path d="M9 18h6"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    wallet: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    calendar: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    spark: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 14v7"/><path d="M3 17.5h7"/></svg>',
    card: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="8" cy="11.5" r="2"/><path d="M5.2 16c.6-1.3 1.7-2 2.8-2s2.2.7 2.8 2"/><line x1="14" y1="10" x2="19" y2="10"/><line x1="14" y1="14" x2="18" y2="14"/></svg>',
    diploma: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-5"/></svg>',
    cert: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="5.5"/><path d="M8.5 13.2 7 22l5-2.8L17 22l-1.5-8.8"/></svg>',
    qr: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M17 17h4v4h-4z"/><path d="M14 20h1"/><path d="M20 14h1"/></svg>'
  };

  // ==================== TOAST & MODAL HELPERS ====================
  function showToast(msg, type = 'info', duration = 2600) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast-item ${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-10px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, duration);
  }

  // ==================== V3.4: HIỆU ỨNG VO GIẤY NÉM VÀO THÙNG RÁC (2 GIÂY — KHỚP VIDEO ĐÍNH KÈM) ====================
  function playDeleteTrashAnimation(itemLabel = 'Dữ liệu đã chọn', itemSub = '') {
    return new Promise((resolve) => {
      const root = document.getElementById('deleteFxRoot') || document.getElementById('uploadFxRoot');
      if (!root) return resolve();

      const shortLabel = String(itemLabel || 'Tệp / Dữ liệu').slice(0, 44);
      const shortSub = String(itemSub || 'Đang dọn dẹp khỏi hệ thống...').slice(0, 72);

      root.innerHTML = `
        <div class="delete-fx-backdrop" id="deleteFxBackdrop">
          <div class="delete-fx-card">
            <canvas id="deleteFxCanvas" class="delete-fx-canvas" width="400" height="200"></canvas>
            <div id="deleteFxStatus" class="delete-fx-status">Đang xoá...</div>
            <div class="delete-fx-sub">${U.escapeHtml(shortLabel)}${shortSub ? ` • ${U.escapeHtml(shortSub)}` : ''}</div>
          </div>
        </div>
      `;

      const canvas = root.querySelector('#deleteFxCanvas');
      const statusEl = root.querySelector('#deleteFxStatus');
      const backdropEl = root.querySelector('#deleteFxBackdrop');
      const ctx = canvas.getContext('2d');
      const DPR = Math.min(2, window.devicePixelRatio || 1.5);
      const W = 400;
      const H = 200;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const isDark = document.body.classList.contains('dark-mode');
      const DURATION = 1200; // V3.5: Chỉnh mượt gọn đúng 1,2 giây!
      const startTime = performance.now();

      const docX = 96;
      const docY = 104;
      const binX = 304;
      const binY = 132;
      const binTopW = 54;
      const binBotW = 42;
      const binH = 62;

      function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
      function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
      function easeOutBack(t) {
        const c1 = 1.70158, c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      }

      function drawRoundedRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
      }

      // Vẽ cục giấy vo tròn có nếp gấp & đổ bóng chân thực
      function drawCrumpledPaperBall(x, y, radius, rot, morphRatio) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);

        // Nếp nhăn đa giác bất quy tắc của giấy vo
        const pts = 11;
        ctx.beginPath();
        for (let i = 0; i <= pts; i++) {
          const ang = (i / pts) * Math.PI * 2;
          const jitter = 1 + 0.14 * Math.sin(i * 3.1 + 0.7) * morphRatio + 0.08 * Math.cos(i * 5.2);
          const rx = Math.cos(ang) * radius * jitter;
          const ry = Math.sin(ang) * radius * jitter;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();

        const grad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.1, 0, 0, radius * 1.15);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.58, '#e2e8f0');
        grad.addColorStop(1, '#94a3b8');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.42)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Các đường gấp giấy bên trong
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-radius * 0.55, -radius * 0.25);
        ctx.lineTo(radius * 0.05, -radius * 0.02);
        ctx.lineTo(radius * 0.48, -radius * 0.38);
        ctx.moveTo(radius * 0.05, -radius * 0.02);
        ctx.lineTo(-radius * 0.12, radius * 0.52);
        ctx.moveTo(-radius * 0.45, radius * 0.28);
        ctx.lineTo(radius * 0.38, radius * 0.22);
        ctx.stroke();

        ctx.restore();
      }

      // Vẽ tờ tài liệu đang co nhăn dần thành cục giấy
      function drawMorphingDocument(crumpleP) {
        const w = 68 * (1 - 0.58 * crumpleP);
        const h = 88 * (1 - 0.68 * crumpleP);

        // Bóng đổ dưới giấy
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(docX, docY + h / 2 + 12, Math.max(16, w * 0.48), 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(0,0,0,0.38)' : 'rgba(15, 23, 42, 0.11)';
        ctx.fill();
        ctx.restore();

        if (crumpleP < 0.55) {
          const p = crumpleP / 0.55;
          ctx.save();
          ctx.translate(docX, docY);
          ctx.rotate(-0.08 * p);
          const squeezeX = 1 - 0.18 * p;
          const squeezeY = 1 - 0.22 * p;
          ctx.scale(squeezeX, squeezeY);

          drawRoundedRect(ctx, -34, -44, 68, 88, 7 + 16 * p);
          const g = ctx.createLinearGradient(-34, -44, 34, 44);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(1, p > 0.2 ? '#e2e8f0' : '#f8fafc');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Các dòng chữ nhỏ trên trang tài liệu
          ctx.globalAlpha = Math.max(0, 1 - p * 1.4);
          ctx.fillStyle = '#334155';
          ctx.fillRect(-23, -30, 26, 4.2);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-23, -20, 44, 2.8);
          ctx.fillRect(-23, -12, 38, 2.8);
          ctx.fillRect(-23, -4, 46, 2.8);
          ctx.fillRect(-23, 6, 30, 2.8);
          ctx.fillRect(-23, 14, 42, 2.8);
          ctx.fillRect(-23, 22, 34, 2.8);
          ctx.globalAlpha = 1;
          ctx.restore();
        } else {
          const mp = (crumpleP - 0.55) / 0.45;
          const r = 27 - 8 * mp;
          drawCrumpledPaperBall(docX, docY, r, mp * 0.8, 0.5 + 0.5 * mp);
        }
      }

      // Vẽ thùng rác trụ xám đen 3D + nắp tròn bật mở giống hệt video
      function drawTrashBinBackAndLid(lidOpen, bounceScaleY, bounceScaleX) {
        ctx.save();
        ctx.translate(binX, binY + binH / 2);
        ctx.scale(bounceScaleX, bounceScaleY);
        ctx.translate(0, -binH / 2);

        // Bóng dưới chân thùng rác
        ctx.beginPath();
        ctx.ellipse(0, binH / 2 + 5, 28, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(0,0,0,0.48)' : 'rgba(15, 23, 42, 0.16)';
        ctx.fill();

        // Miệng đen bên trong thùng (hiện rõ khi nắp bật mở)
        ctx.beginPath();
        ctx.ellipse(0, -binH / 2, binTopW / 2, 7.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#090d16';
        ctx.fill();

        // Nắp tròn bật mở lật ngược lên trên (như frame 00:00 & 00:03 trong video!)
        if (lidOpen > 0.02) {
          const liftY = -binH / 2 - 4 - lidOpen * 27;
          const lidRy = Math.max(6.5, 24 * lidOpen);
          const lidRx = 26;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(0, liftY, lidRx, lidRy, 0, 0, Math.PI * 2);
          const lidGrad = ctx.createRadialGradient(-6, liftY - 6, 3, 0, liftY, lidRx + 4);
          lidGrad.addColorStop(0, '#475569');
          lidGrad.addColorStop(0.55, '#1e293b');
          lidGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = lidGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      function drawTrashBinFront(lidOpen, bounceScaleY, bounceScaleX) {
        ctx.save();
        ctx.translate(binX, binY + binH / 2);
        ctx.scale(bounceScaleX, bounceScaleY);
        ctx.translate(0, -binH / 2);

        // Thân thùng rác hình nón cụt 3D màu than chì
        ctx.beginPath();
        ctx.moveTo(-binTopW / 2, -binH / 2);
        ctx.lineTo(binTopW / 2, -binH / 2);
        ctx.lineTo(binBotW / 2, binH / 2 - 3);
        ctx.quadraticCurveTo(0, binH / 2 + 5, -binBotW / 2, binH / 2 - 3);
        ctx.closePath();

        const bodyGrad = ctx.createLinearGradient(-binTopW / 2, 0, binTopW / 2, 0);
        bodyGrad.addColorStop(0, '#334155');
        bodyGrad.addColorStop(0.28, '#1e293b');
        bodyGrad.addColorStop(0.72, '#111827');
        bodyGrad.addColorStop(1, '#263244');
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // Viền miệng thùng rác phía trước (che cục giấy khi rơi vào trong!)
        ctx.beginPath();
        ctx.ellipse(0, -binH / 2, binTopW / 2, 7.2, 0, 0, Math.PI);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Nắp đóng kín khi lidOpen ~ 0
        if (lidOpen <= 0.08) {
          ctx.beginPath();
          ctx.ellipse(0, -binH / 2 - 1, binTopW / 2 + 2, 7.5, 0, 0, Math.PI * 2);
          const closedGrad = ctx.createLinearGradient(-binTopW / 2, 0, binTopW / 2, 0);
          closedGrad.addColorStop(0, '#475569');
          closedGrad.addColorStop(0.5, '#1e293b');
          closedGrad.addColorStop(1, '#334155');
          ctx.fillStyle = closedGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      }

      function frame(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / DURATION);
        ctx.clearRect(0, 0, W, H);

        // Tính trạng thái nắp thùng rác mở / đóng & độ nhún thùng rác
        let lidOpen = 0;
        if (t >= 0.40 && t < 0.56) {
          lidOpen = easeOutBack((t - 0.40) / 0.16);
          lidOpen = Math.min(1.06, Math.max(0, lidOpen));
        } else if (t >= 0.56 && t < 0.80) {
          lidOpen = 1;
        } else if (t >= 0.80 && t < 0.92) {
          lidOpen = 1 - easeInOutQuad((t - 0.80) / 0.12);
        } else {
          lidOpen = 0;
        }

        let bounceY = 1, bounceX = 1;
        if (t >= 0.72 && t < 0.88) {
          const bp = (t - 0.72) / 0.16;
          const wave = Math.sin(bp * Math.PI * 2) * (1 - bp) * 0.11;
          bounceY = 1 - wave;
          bounceX = 1 + wave * 0.8;
        }

        // Vẽ nút Delete đỏ nhỏ ở giữa giống bố cục trong video
        ctx.save();
        drawRoundedRect(ctx, 168, 92, 64, 24, 12);
        ctx.fillStyle = t >= 0.82 ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)';
        ctx.fill();
        ctx.font = '700 11px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = t >= 0.82 ? '#059669' : '#dc2626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t >= 0.82 ? '✓ Đã xoá' : '🗑 Xoá', 200, 104.5);
        ctx.restore();

        // Lớp sau của thùng rác + nắp mở
        drawTrashBinBackAndLid(lidOpen, bounceY, bounceX);

        // Giai đoạn 1 (0 -> 0.34): Vo tròn tài liệu thành cục giấy
        if (t < 0.34) {
          const cp = easeInOutQuad(t / 0.34);
          drawMorphingDocument(cp);
          statusEl.textContent = 'Đang thu gọn dữ liệu...';
        }
        // Giai đoạn 2 (0.34 -> 0.74): Ném cục giấy theo đường vòng cung parabol vào thùng rác
        else if (t < 0.74) {
          const fp = (t - 0.34) / 0.40;
          const easedF = easeInOutQuad(fp);
          const x = docX + (binX - docX) * easedF;
          const arcPeak = 84;
          const yBase = docY + ((binY - binH / 2 - 4) - docY) * easedF;
          const y = yBase - Math.sin(fp * Math.PI) * arcPeak;
          const radius = 19 * (1 - 0.2 * fp);

          // Bóng di chuyển dưới mặt đất
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(x, 166, Math.max(8, 17 * (1 - Math.sin(fp * Math.PI) * 0.45)), 4.5, 0, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? 'rgba(0,0,0,0.32)' : 'rgba(15, 23, 42, 0.09)';
          ctx.fill();
          ctx.restore();

          drawCrumpledPaperBall(x, y, radius, 0.8 + fp * Math.PI * 2.4, 1);
          statusEl.textContent = 'Đang chuyển vào thùng rác...';
        }
        // Giai đoạn 3 (0.74 -> 0.82): Cục giấy rơi tụt vào bên trong miệng thùng rác (bị thân thùng che phía trước!)
        else if (t < 0.82) {
          const dp = easeOutCubic((t - 0.74) / 0.08);
          const y = (binY - binH / 2 - 4) + dp * 26;
          drawCrumpledPaperBall(binX, y, 15 * (1 - 0.25 * dp), 3.2 + dp * 0.8, 1);
        }

        // Lớp trước của thùng rác (che cục giấy rơi vào trong + đóng nắp kín!)
        drawTrashBinFront(lidOpen, bounceY, bounceX);

        if (t >= 0.86) {
          statusEl.textContent = '✓ Đã xoá thành công!';
          statusEl.classList.add('done');
        }

        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          if (backdropEl) backdropEl.classList.add('is-closing');
          setTimeout(() => {
            root.innerHTML = '';
            resolve();
          }, 190);
        }
      }

      requestAnimationFrame(frame);
    });
  }

  function showConfirmDelete(message, onConfirm, deleteLabel = 'Dữ liệu đã chọn') {
    openModal({
      title: '🗑 Xác nhận xoá dữ liệu',
      size: 'modal-sm',
      bodyHtml: `<p style="margin:0;font-size:14.5px;line-height:1.5;">${U.escapeHtml(message || 'Bạn có chắc chắn muốn xoá dữ liệu này không? Thao tác này không thể hoàn tác.')}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-glass" data-close-modal>Huỷ thao tác</button>
        <button type="button" class="btn btn-danger" id="confirmDeleteOkBtn">🗑 Xác nhận xoá</button>
      `,
      onMount: (root) => {
        root.querySelector('#confirmDeleteOkBtn').onclick = async () => {
          closeModalImmediate();
          await playDeleteTrashAnimation(deleteLabel, message);
          await onConfirm();
        };
      }
    });
  }

  function closeModalImmediate() {
    if (state.modalCloseTimer) {
      clearTimeout(state.modalCloseTimer);
      state.modalCloseTimer = null;
    }
    if (typeof state.activeModalBeforeClose === 'function') {
      const fn = state.activeModalBeforeClose;
      state.activeModalBeforeClose = null;
      try { fn(); } catch (_) {}
    }
    const root = document.getElementById('modalRoot');
    if (root) root.innerHTML = '';
  }

  // ==================== V3.4: HIỆU ỨNG MỞ & ĐÓNG POPUP MƯỢT ĐẸP NHƯ iOS TOÀN WEB ====================
  function openModal({ title, bodyHtml, footerHtml = '', headerExtraHtml = '', customHeaderHtml = '', size = '', bodyClass = '', backdropClass = '', onMount, onBeforeClose }) {
    if (state.modalCloseTimer) {
      clearTimeout(state.modalCloseTimer);
      state.modalCloseTimer = null;
    }
    if (typeof state.activeModalBeforeClose === 'function') {
      const prevFn = state.activeModalBeforeClose;
      state.activeModalBeforeClose = null;
      try { prevFn(); } catch (_) {}
    }
    state.activeModalBeforeClose = typeof onBeforeClose === 'function' ? onBeforeClose : null;

    const root = document.getElementById('modalRoot');
    const headerBlock = customHeaderHtml
      ? `<div class="modal-header">${customHeaderHtml}</div>`
      : `<div class="modal-header">
          <h3 class="modal-title">${U.escapeHtml(title)}</h3>
          <div class="modal-header-actions">
            ${headerExtraHtml}
            <button type="button" class="modal-close" data-close-modal>&times;</button>
          </div>
        </div>`;

    root.innerHTML = `
      <div class="modal-backdrop ${backdropClass}" id="activeModalBackdrop">
        <div class="modal-box ${size}" id="activeModalBox">
          ${headerBlock}
          <div class="modal-body ${bodyClass}">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    const backdrop = root.querySelector('#activeModalBackdrop');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) closeModal();
    });
    if (typeof onMount === 'function') onMount(backdrop);
  }

  function closeModal(onClosed = null) {
    const root = document.getElementById('modalRoot');
    if (!root) {
      if (typeof onClosed === 'function') onClosed();
      return;
    }
    if (typeof state.activeModalBeforeClose === 'function') {
      const fn = state.activeModalBeforeClose;
      state.activeModalBeforeClose = null;
      try { fn(); } catch (_) {}
    }
    const backdrop = root.querySelector('#activeModalBackdrop');
    if (!backdrop) {
      root.innerHTML = '';
      if (typeof onClosed === 'function') onClosed();
      return;
    }
    if (backdrop.classList.contains('is-closing')) return;
    backdrop.classList.add('is-closing');
    if (state.modalCloseTimer) clearTimeout(state.modalCloseTimer);
    state.modalCloseTimer = setTimeout(() => {
      state.modalCloseTimer = null;
      root.innerHTML = '';
      if (typeof onClosed === 'function') onClosed();
    }, 220);
  }


  // ==================== V3.5: POPUP NHẬP LIỆU CHUẨN iOS (THAY THẾ HOÀN TOÀN prompt() — KHÔNG CÒN "quyettoancdms.pages.dev cho biết") ====================
  function openIosPromptModal({ title = 'Nhập thông tin', message = '', defaultValue = '', placeholder = '', inputType = 'text', inputMode = '', confirmText = 'Xác nhận', onConfirm }) {
    const root = document.getElementById('promptModalRoot');
    if (!root) return;
    if (state.promptCloseTimer) {
      clearTimeout(state.promptCloseTimer);
      state.promptCloseTimer = null;
    }

    const closePrompt = (cb = null) => {
      const bd = root.querySelector('#iosPromptBackdrop');
      if (!bd) {
        root.innerHTML = '';
        if (typeof cb === 'function') cb();
        return;
      }
      if (bd.classList.contains('is-closing')) return;
      bd.classList.add('is-closing');
      state.promptCloseTimer = setTimeout(() => {
        state.promptCloseTimer = null;
        root.innerHTML = '';
        if (typeof cb === 'function') cb();
      }, 210);
    };

    root.innerHTML = `
      <div class="modal-backdrop prompt-backdrop" id="iosPromptBackdrop">
        <div class="modal-box modal-ios-prompt">
          <div class="modal-header">
            <h3 class="modal-title">${U.escapeHtml(title)}</h3>
            <button type="button" class="modal-close" data-close-prompt>&times;</button>
          </div>
          <div class="modal-body">
            ${message ? `<p class="ios-prompt-msg">${U.escapeHtml(message)}</p>` : ''}
            <input type="${U.escapeHtml(inputType)}" ${inputMode ? `inputmode="${U.escapeHtml(inputMode)}"` : ''} class="input-ctl" id="iosPromptInput" placeholder="${U.escapeHtml(placeholder)}" value="${U.escapeHtml(defaultValue)}" />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-sm btn-glass" data-close-prompt>Huỷ</button>
            <button type="button" class="btn btn-sm btn-primary" id="iosPromptOkBtn">${U.escapeHtml(confirmText)}</button>
          </div>
        </div>
      </div>
    `;

    const bd = root.querySelector('#iosPromptBackdrop');
    const inp = root.querySelector('#iosPromptInput');
    const okBtn = root.querySelector('#iosPromptOkBtn');

    const submit = () => {
      const val = inp.value;
      closePrompt(() => {
        if (typeof onConfirm === 'function') onConfirm(val);
      });
    };

    bd.addEventListener('click', (e) => {
      if (e.target === bd || e.target.closest('[data-close-prompt]')) closePrompt();
    });
    okBtn.onclick = submit;
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') { e.preventDefault(); closePrompt(); }
    });

    requestAnimationFrame(() => {
      inp.focus();
      try { inp.select(); } catch (_) {}
    });
  }

  function isCurrentUserAdmin() {
    return !!(state.currentUser && state.currentUser.role === 'admin');
  }

  function getAdminFixedUnitName() {
    const admin = state.users.find((x) => x.role === 'admin');
    return (admin && admin.unitName) || CFG.DEFAULT_ADMIN.unitName || '';
  }

  // ==================== POSITIONS CONFIG HELPERS (CDMS / AMSCT) ====================
  function getEffectivePositionsForUnit(unitKey) {
    const key = unitKey === 'AMSCT' ? 'AMSCT' : 'CDMS';
    const base = (state.positionsConfig && state.positionsConfig[key]) || {};
    return {
      director: base.director || '',
      deputyDirector: base.deputyDirector || '',
      accountant: base.accountant || '',
      treasurer: base.treasurer || '',
      specialist: isCurrentUserAdmin()
        ? (base.specialist || (state.currentUser ? state.currentUser.displayName : ''))
        : (state.currentUser ? state.currentUser.displayName : (base.specialist || ''))
    };
  }

  function applyPositionNamesToForm(form, overwriteNonEmpty = true) {
    if (!form) return;
    const pos = getEffectivePositionsForUnit(form.unitKey);
    const dirVal = form.directorRole === 'Phó Giám đốc'
      ? (pos.deputyDirector || pos.director)
      : (pos.director || pos.deputyDirector);

    if (overwriteNonEmpty || !form.signerDirector) {
      form.signerDirector = dirVal || form.signerDirector || '';
    }
    if (overwriteNonEmpty || !form.signerAccountant) {
      form.signerAccountant = pos.accountant || form.signerAccountant || '';
    }
    if (overwriteNonEmpty || !form.signerTreasurer) {
      form.signerTreasurer = pos.treasurer || form.signerTreasurer || '';
    }
    if (overwriteNonEmpty || !form.signerProposer) {
      form.signerProposer = pos.specialist || form.fullName || '';
    }
  }

  // ==================== DEFAULT FORM & EDITOR BUILDERS ====================
  function createEmptyForm(tabId) {
    const today = U.getTodayParts();
    const pos = getEffectivePositionsForUnit('CDMS');
    // Luôn giữ lại Họ và tên mặc định (tên đã tick Mặc định hoặc tên hiển thị tài khoản) ngay cả khi bấm Xoá dữ liệu nhập mới
    const defaultName = state.presets.defaultName || (state.currentUser ? state.currentUser.displayName : '') || pos.specialist;
    return {
      id: U.generateId('frm'),
      unitKey: 'CDMS',
      customUnit1: '',
      customUnit2: '',
      customUnit3: '',
      fullName: defaultName,
      position: 'Chuyên viên đào tạo',
      customPosition: '',
      destination: '',
      detectedAllowance: null, // null = chưa kiểm tra; '' = 0đ; '150.000' / '200.000' / '500.000'
      detectedAllowanceNote: '',
      detectedAllowanceMatched: true,
      reason: '',
      reasonTables: [],
      reasonTable: { columns: ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'], rows: [], autoFillAmount: true },
      courseName: '',
      lecturerName: '',
      lecturerManual: false,
      tripMode: 'multi',
      fromDay: today.day,
      fromMonth: today.month,
      fromYear: today.year,
      toDay: today.day,
      toMonth: today.month,
      toYear: today.year,
      amount: '',
      currency: 'VNĐ',
      dateDay: today.day,
      dateMonth: today.month,
      dateYear: today.year,
      directorRole: 'Giám đốc',
      showSignerNames: false,
      signerDirector: pos.director || state.presets.signers.director[0] || '',
      signerAccountant: pos.accountant || state.presets.signers.accountant[0] || '',
      signerTreasurer: pos.treasurer || state.presets.signers.treasurer[0] || '',
      signerProposer: defaultName,
      signatures: {
        director: '',
        accountant: '',
        treasurer: '',
        proposer: ''
      }
    };
  }

  function ensureEditor(tabId) {
    if (!state.editors[tabId]) {
      state.editors[tabId] = {
        layoutMode: 'two',
        forms: [createEmptyForm(tabId)],
        activeFormIdx: 0,
        hasAttachments: false,
        singleAttHalf: false,
        attachments: []
      };
    }
    state.editors[tabId].forms.forEach((f) => {
      if (!f.signatures) f.signatures = { director: '', accountant: '', treasurer: '', proposer: '' };
    });
    return state.editors[tabId];
  }

  // ==================== DATA PERSISTENCE ====================
  async function loadLocalData() {
    const savedUsers = await DB.get('users', null);
    if (Array.isArray(savedUsers) && savedUsers.length > 0) {
      state.users = savedUsers;
    } else {
      state.users = [{ ...CFG.DEFAULT_ADMIN }];
      await DB.set('users', state.users);
    }

    const savedLec = await DB.get('lecturerTable', null);
    if (savedLec && Array.isArray(savedLec.columns)) {
      state.lecturerTable = savedLec;
    }

    const savedPos = await DB.get('positionsConfig', null);
    if (savedPos && (savedPos.CDMS || savedPos.AMSCT)) {
      state.positionsConfig = {
        CDMS: { ...CFG.DEFAULT_POSITIONS.CDMS, ...(savedPos.CDMS || {}) },
        AMSCT: { ...CFG.DEFAULT_POSITIONS.AMSCT, ...(savedPos.AMSCT || {}) }
      };
    }

    const savedAlw = await DB.get('allowanceRules', null);
    if (savedAlw && typeof savedAlw === 'object') {
      state.allowanceRules = { ...CFG.DEFAULT_ALLOWANCE_RULES, ...savedAlw };
    }

    state.records = await DB.get('records', []);
    state.schedules = await DB.get('schedules', []);
    state.qrHistory = await DB.get('qrHistory', []);
    state.certHistory = await DB.get('certHistory', []);
    state.certAssets = await DB.get('certAssets', {}) || {};
    state.audits = await DB.get('audits', []);
    state.tombstones = await DB.get('tombstones', []);

    if (localStorage.getItem('qtdt_theme') === 'dark') {
      document.body.classList.add('dark-mode');
    }
    if (localStorage.getItem('qtdt_sidebar_collapsed') === '1') {
      document.body.classList.add('sidebar-collapsed');
    }
  }

  async function loadUserPresets(userId) {
    const saved = await DB.get(`presets_${userId}`, null);
    state.presets = saved || {
      names: [],
      defaultName: '',
      destinations: [],
      reasons: [],
      reasonsByTab: { tab1: [], tab2: [], tab3: [], tab4: [] },
      currencies: [],
      signers: { director: [], accountant: [], treasurer: [], proposer: [] },
      addedAt: {},
      deletedPresets: {},
      personalPositions: null
    };
    if (!state.presets.signers) {
      state.presets.signers = { director: [], accountant: [], treasurer: [], proposer: [] };
    }
    if (!Array.isArray(state.presets.names)) state.presets.names = [];
    if (!Array.isArray(state.presets.destinations)) state.presets.destinations = [];
    if (!Array.isArray(state.presets.reasons)) state.presets.reasons = [];
    if (!state.presets.reasonsByTab || typeof state.presets.reasonsByTab !== 'object') {
      state.presets.reasonsByTab = { tab1: [], tab2: [], tab3: [...state.presets.reasons], tab4: [] };
    }
    ['tab1', 'tab2', 'tab3', 'tab4'].forEach((tid) => {
      if (!Array.isArray(state.presets.reasonsByTab[tid])) state.presets.reasonsByTab[tid] = [];
    });
    // Đồng bộ ngược dữ liệu reasons cũ sang reasonsByTab.tab3 (không trùng lặp)
    if (state.presets.reasons.length > 0) {
      const seen3 = new Set(state.presets.reasonsByTab.tab3);
      state.presets.reasons.forEach((r) => { if (r && !seen3.has(r)) { seen3.add(r); state.presets.reasonsByTab.tab3.push(r); } });
    }
    if (!Array.isArray(state.presets.currencies)) state.presets.currencies = [];
    if (!state.presets.addedAt) state.presets.addedAt = {};
    if (!state.presets.deletedPresets) state.presets.deletedPresets = {};
  }

  async function persistAll(markSyncDirty = true) {
    await DB.set('users', state.users);
    await DB.set('records', state.records);
    await DB.set('schedules', state.schedules);
    await DB.set('qrHistory', state.qrHistory);
    await DB.set('certHistory', state.certHistory);
    await DB.set('certAssets', state.certAssets);
    await DB.set('lecturerTable', state.lecturerTable);
    await DB.set('positionsConfig', state.positionsConfig);
    await DB.set('allowanceRules', state.allowanceRules);
    await DB.set('audits', state.audits);
    await DB.set('tombstones', state.tombstones);
    if (state.currentUser) {
      await DB.set(`presets_${state.currentUser.id}`, state.presets);
    }
    if (markSyncDirty) SYNC.markDirty();
  }

  function addTombstone(kind, id, ownerId) {
    if (!kind || !id) return;
    const now = Date.now();
    state.tombstones = (state.tombstones || []).filter((t) => !(t.kind === kind && t.id === id));
    state.tombstones.push({ kind, id, ownerId: ownerId || (state.currentUser ? state.currentUser.id : ''), deletedAt: now });
  }

  async function triggerImmediateSyncUp() {
    if (!state.currentUser) return;
    if (!SYNC.getActiveScriptEndpoint()) return;
    if (!SYNC.isDeviceSyncedForUser(state.currentUser.id)) return;
    await SYNC.syncUp(state.currentUser, buildSyncPayload, {
      forceImmediate: true,
      onDataMerged: mergeRemoteData
    });
  }

  function getUserVisibleRecords(tabId = null) {
    if (!state.currentUser) return [];
    const uid = state.currentUser.id;
    return state.records.filter((r) => r.ownerId === uid && (!tabId || r.tabId === tabId));
  }

  function getUserVisibleSchedules() {
    if (!state.currentUser) return [];
    const uid = state.currentUser.id;
    return state.schedules.filter((s) => s.ownerId === uid);
  }

  function getUserVisibleQrHistory() {
    if (!state.currentUser) return [];
    const uid = state.currentUser.id;
    return (state.qrHistory || []).filter((q) => q && q.ownerId === uid && (q.mode === 'link' || q.mode === 'text'));
  }

  async function saveQrHistoryItem(entry) {
    if (!state.currentUser || !entry) return null;
    if (entry.mode !== 'link' && entry.mode !== 'text') return null;
    const payload = String(entry.payload || '').trim();
    if (!payload) return null;

    const uid = state.currentUser.id;
    const now = Date.now();
    const title = String(entry.title || '').trim();
    const subtitle = String(entry.subtitle || '').trim();

    const existing = state.qrHistory.find((it) =>
      it && it.ownerId === uid && it.mode === entry.mode && it.payload === payload && (it.title || '') === title
    );

    let saved;
    if (existing) {
      existing.subtitle = subtitle;
      existing.fgColor = entry.fgColor || '#0f172a';
      existing.useLogo = !!entry.useLogo;
      existing.updatedAt = now;
      state.qrHistory = [existing, ...state.qrHistory.filter((x) => x.id !== existing.id)];
      saved = existing;
    } else {
      saved = {
        id: U.generateId('qrh'),
        ownerId: uid,
        ownerName: state.currentUser.displayName,
        mode: entry.mode,
        payload,
        title,
        subtitle,
        fgColor: entry.fgColor || '#0f172a',
        useLogo: !!entry.useLogo,
        createdAt: now,
        updatedAt: now
      };
      state.qrHistory.unshift(saved);
    }

    await DB.set('qrHistory', state.qrHistory);
    SYNC.markDirty();
    await recordAudit('export', `Tạo mã QR (${entry.mode === 'link' ? 'Link' : 'Văn bản'}): ${title || payload.slice(0, 60)}`, { qrId: saved.id });
    triggerImmediateSyncUp();
    return saved;
  }

  async function deleteQrHistoryItem(id) {
    if (!state.currentUser || !id) return;
    const target = state.qrHistory.find((x) => x.id === id);
    addTombstone('qr', id, target ? target.ownerId : state.currentUser.id);
    state.qrHistory = state.qrHistory.filter((x) => x.id !== id);
    await persistAll(true);
    await recordAudit('delete', `Xoá mã QR lịch sử (${target?.title || target?.payload?.slice(0, 40) || id})`);
    triggerImmediateSyncUp();
  }

  function getVisibleCertHistory() {
    if (!state.currentUser) return [];
    const list = Array.isArray(state.certHistory) ? state.certHistory : [];
    if (isCurrentUserAdmin()) return list.filter(Boolean);
    const uid = state.currentUser.id;
    return list.filter((c) => c && c.ownerId === uid);
  }

  async function saveCertHistoryItem(snapshot) {
    if (!state.currentUser || !snapshot) return null;
    const now = Date.now();
    const uid = state.currentUser.id;
    const saved = {
      ...snapshot,
      id: U.generateId('certh'),
      ownerId: uid,
      ownerName: state.currentUser.displayName,
      createdAt: now,
      updatedAt: now
    };
    state.certHistory = [saved, ...(state.certHistory || [])];
    await DB.set('certHistory', state.certHistory);
    SYNC.markDirty();
    await recordAudit('export', `Lưu lịch sử chứng chỉ [${saved.unitKey || 'CDMS'}] (${saved.studentCount || 1} HV): ${saved.title || ''}`, { certId: saved.id });
    triggerImmediateSyncUp();
    return saved;
  }

  async function deleteCertHistoryItem(id) {
    if (!state.currentUser || !id) return;
    const target = (state.certHistory || []).find((x) => x.id === id);
    if (!target) return;
    if (!isCurrentUserAdmin() && target.ownerId !== state.currentUser.id) return;
    addTombstone('cert', id, target.ownerId || state.currentUser.id);
    state.certHistory = (state.certHistory || []).filter((x) => x.id !== id);
    await persistAll(true);
    await recordAudit('delete', `Xoá lịch sử chứng chỉ (${target.title || id})`);
    triggerImmediateSyncUp();
  }

  async function saveCertUnitAssets(unitKey, unitData) {
    const key = String(unitKey || 'CDMS');
    state.certAssets = state.certAssets || {};
    state.certAssets[key] = { ...unitData, updatedAt: Date.now() };
    await DB.set('certAssets', state.certAssets);
    SYNC.markDirty();
    await recordAudit('edit', `Cập nhật cấu hình, Chữ ký & Con dấu chứng chỉ cho đơn vị [${key}]`);
    triggerImmediateSyncUp();
  }

  // ==================== AUDIT LOGGING ====================
  async function recordAudit(type, summary, meta = {}) {
    const actor = state.currentUser || state.users.find((u) => u.id === state.selectedLoginUserId) || { id: 'system', displayName: 'Hệ thống' };
    const ev = {
      id: U.generateId('aud'),
      timestamp: Date.now(),
      actorId: actor.id,
      actorName: actor.displayName || actor.id,
      type,
      summary,
      device: state.deviceInfo.summary,
      meta
    };
    state.audits.unshift(ev);
    if (state.audits.length > 400) state.audits = state.audits.slice(0, 400);
    await DB.set('audits', state.audits);
    updateNotifyBadge();
    SYNC.logAuditEvent(ev).then((sent) => {
      if (!sent) state.pendingAudits.push(ev);
    }).catch(() => {
      state.pendingAudits.push(ev);
    });
  }

  function updateNotifyBadge() {
    const badge = document.getElementById('notifyBadge');
    if (!badge) return;
    if (!isCurrentUserAdmin()) {
      badge.classList.add('hidden');
      return;
    }
    const count = state.audits.filter((a) => a.timestamp > state.lastSeenAuditTs && a.actorId !== 'admin').length;
    state.unreadAudits = count;
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // ==================== SYNC MERGE & PAYLOAD ====================
  function mergeTombstonesList(localList, remoteList) {
    const map = new Map();
    [...(localList || []), ...(remoteList || [])].forEach((t) => {
      if (!t || !t.kind || !t.id) return;
      const k = `${t.kind}:${t.id}`;
      const prev = map.get(k);
      if (!prev || (Number(t.deletedAt) || 0) > (Number(prev.deletedAt) || 0)) {
        map.set(k, { kind: t.kind, id: t.id, ownerId: t.ownerId || '', deletedAt: Number(t.deletedAt) || Date.now() });
      }
    });
    return Array.from(map.values());
  }

  function mergeRecordsTwoWay(localList, remoteList, tombMap, kind) {
    const byId = new Map();
    const localMap = new Map();
    (localList || []).forEach((item) => {
      if (item && item.id) {
        byId.set(item.id, item);
        localMap.set(item.id, item);
      }
    });

    (remoteList || []).forEach((r) => {
      if (!r || !r.id) return;
      const localItem = localMap.get(r.id);
      const rTs = Number(r.updatedAt) || 0;
      const lTs = localItem ? (Number(localItem.updatedAt) || 0) : -1;
      let chosen = rTs >= lTs ? { ...r } : { ...localItem };

      if (kind === 'record' && localItem && Array.isArray(localItem.attachments) && Array.isArray(chosen.attachments)) {
        chosen.attachments = chosen.attachments.map((att) => {
          if (att.dataUrl) return att;
          const oldAtt = localItem.attachments.find((x) => x.id === att.id);
          return oldAtt && oldAtt.dataUrl ? { ...att, dataUrl: oldAtt.dataUrl } : att;
        });
      }
      byId.set(r.id, chosen);
    });

    const out = [];
    byId.forEach((item, id) => {
      const tomb = tombMap.get(`${kind}:${id}`);
      if (tomb && tomb.deletedAt >= (Number(item.updatedAt) || 0)) return;
      out.push(item);
    });
    out.sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
    return out;
  }

  async function mergeRemoteData(data, opts = {}) {
    if (!data) return;

    state.tombstones = mergeTombstonesList(state.tombstones, data.tombstones || []);
    const tombMap = new Map(state.tombstones.map((t) => [`${t.kind}:${t.id}`, t]));

    if (Array.isArray(data.users) && data.users.length > 0) {
      const localMap = new Map(state.users.map((u) => [u.id, u]));
      state.users = data.users.map((ru) => {
        const lu = localMap.get(ru.id);
        if (lu && (lu.updatedAt || 0) > (ru.updatedAt || 0)) return lu;
        return ru;
      });
      if (state.currentUser) {
        const refreshed = state.users.find((u) => u.id === state.currentUser.id);
        if (refreshed) state.currentUser = refreshed;
      }
    }

    let recordsChanged = false;
    if (Array.isArray(data.records)) {
      const prevSig = JSON.stringify(state.records.map((x) => `${x.id}:${x.updatedAt}`));
      state.records = mergeRecordsTwoWay(state.records, data.records, tombMap, 'record');
      const nextSig = JSON.stringify(state.records.map((x) => `${x.id}:${x.updatedAt}`));
      recordsChanged = (prevSig !== nextSig);
    }

    let schedulesChanged = false;
    if (Array.isArray(data.schedules)) {
      const prevSchSig = JSON.stringify(state.schedules.map((x) => `${x.id}:${x.updatedAt}`));
      state.schedules = mergeRecordsTwoWay(state.schedules, data.schedules, tombMap, 'schedule');
      const nextSchSig = JSON.stringify(state.schedules.map((x) => `${x.id}:${x.updatedAt}`));
      schedulesChanged = (prevSchSig !== nextSchSig);
    }

    let qrChanged = false;
    if (Array.isArray(data.qrHistory)) {
      const prevQrSig = JSON.stringify(state.qrHistory.map((x) => `${x.id}:${x.updatedAt}`));
      state.qrHistory = mergeRecordsTwoWay(state.qrHistory, data.qrHistory, tombMap, 'qr');
      const nextQrSig = JSON.stringify(state.qrHistory.map((x) => `${x.id}:${x.updatedAt}`));
      qrChanged = (prevQrSig !== nextQrSig);
    }

    let certHistChanged = false;
    if (Array.isArray(data.certHistory)) {
      const prevCertSig = JSON.stringify((state.certHistory || []).map((x) => `${x.id}:${x.updatedAt}`));
      state.certHistory = mergeRecordsTwoWay(state.certHistory || [], data.certHistory, tombMap, 'cert');
      const nextCertSig = JSON.stringify((state.certHistory || []).map((x) => `${x.id}:${x.updatedAt}`));
      certHistChanged = (prevCertSig !== nextCertSig);
    }

    let certAssetsChanged = false;
    if (data.certAssets && typeof data.certAssets === 'object') {
      state.certAssets = state.certAssets || {};
      Object.entries(data.certAssets).forEach(([uKey, rObj]) => {
        if (!rObj || typeof rObj !== 'object') return;
        const lObj = state.certAssets[uKey];
        const rTs = Number(rObj.updatedAt) || 0;
        const lTs = lObj ? (Number(lObj.updatedAt) || 0) : -1;
        if (!lObj || rTs > lTs) {
          const prevJson = lObj ? JSON.stringify(lObj) : '';
          const nextObj = { ...rObj };
          if (JSON.stringify(nextObj) !== prevJson) {
            state.certAssets[uKey] = nextObj;
            certAssetsChanged = true;
          }
        }
      });
    }

    if (data.lecturerTable && Array.isArray(data.lecturerTable.columns)) {
      const rTs = Number(data.lecturerTable.updatedAt) || 0;
      const lTs = Number(state.lecturerTable.updatedAt) || 0;
      if (!lTs || rTs >= lTs) {
        state.lecturerTable = data.lecturerTable;
      }
    }

    if (data.positionsConfig && (data.positionsConfig.CDMS || data.positionsConfig.AMSCT)) {
      state.positionsConfig = {
        CDMS: { ...CFG.DEFAULT_POSITIONS.CDMS, ...(data.positionsConfig.CDMS || {}) },
        AMSCT: { ...CFG.DEFAULT_POSITIONS.AMSCT, ...(data.positionsConfig.AMSCT || {}) }
      };
    }
    if (data.allowanceRules && typeof data.allowanceRules === 'object') {
      state.allowanceRules = { ...CFG.DEFAULT_ALLOWANCE_RULES, ...data.allowanceRules };
    }
    if (data.presets && state.currentUser) {
      const lp = state.presets || {};
      const rp = data.presets || {};
      const mergeMaxMap = (m1, m2) => {
        const res = {};
        Object.entries(m1 || {}).forEach(([k, v]) => { res[k] = Number(v) || 0; });
        Object.entries(m2 || {}).forEach(([k, v]) => {
          const n = Number(v) || 0;
          if (res[k] === undefined || n > res[k]) res[k] = n;
        });
        return res;
      };
      const delMap = mergeMaxMap(lp.deletedPresets, rp.deletedPresets);
      const addMap = mergeMaxMap(lp.addedAt, rp.addedAt);

      const mergePresetArr = (key, localArr, remoteArr) => {
        const seen = new Set();
        const out = [];
        [...(localArr || []), ...(remoteArr || [])].forEach((item) => {
          const val = String(item || '').trim();
          if (!val || seen.has(val)) return;
          const k = `${key}:${val}`;
          const delTs = Number(delMap[k]) || 0;
          const addTs = Number(addMap[k]) || 0;
          if (delTs && delTs >= addTs) return;
          seen.add(val);
          out.push(val);
        });
        return out;
      };

      const lpRbt = lp.reasonsByTab || {};
      const rpRbt = rp.reasonsByTab || {};
      const mergedRbt = {
        tab1: mergePresetArr('reasons_tab1', lpRbt.tab1, rpRbt.tab1),
        tab2: mergePresetArr('reasons_tab2', lpRbt.tab2, rpRbt.tab2),
        tab3: mergePresetArr('reasons_tab3', lpRbt.tab3 || lp.reasons, rpRbt.tab3 || rp.reasons),
        tab4: mergePresetArr('reasons_tab4', lpRbt.tab4, rpRbt.tab4)
      };

      state.presets = {
        ...lp,
        ...rp,
        names: mergePresetArr('names', lp.names, rp.names),
        destinations: mergePresetArr('destinations', lp.destinations, rp.destinations),
        reasons: mergePresetArr('reasons', lp.reasons, rp.reasons),
        reasonsByTab: mergedRbt,
        currencies: mergePresetArr('currencies', lp.currencies, rp.currencies),
        defaultName: lp.defaultName !== undefined && lp.defaultName !== '' ? lp.defaultName : (rp.defaultName || ''),
        signers: { ...(rp.signers || {}), ...(lp.signers || {}) },
        addedAt: addMap,
        deletedPresets: delMap
      };
    }
    if (Array.isArray(data.audits) && isCurrentUserAdmin()) {
      const byId = new Map();
      [...data.audits, ...state.audits].forEach((a) => { if (a && a.id) byId.set(a.id, a); });
      state.audits = Array.from(byId.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).slice(0, 400);
    }

    await persistAll(false);
    renderHeaderIdentity();
    updateNotifyBadge();

    if (state.currentUser) {
      if (state.activeTab === 'tab5' && (schedulesChanged || opts.isInitialPull)) {
        renderTab5Workspace();
      } else if (state.activeTab === 'tab6') {
        if ((qrChanged || opts.isInitialPull) && EXT && typeof EXT.refreshQrHistoryPanel === 'function') EXT.refreshQrHistoryPanel();
        if ((certHistChanged || opts.isInitialPull) && EXT && typeof EXT.refreshCertHistoryPanel === 'function') EXT.refreshCertHistoryPanel();
        if (certAssetsChanged && EXT && typeof EXT.refreshCertAssetsView === 'function') EXT.refreshCertAssetsView();
      } else if (state.activeTab !== 'tab5' && state.activeTab !== 'tab6' && (recordsChanged || opts.isInitialPull)) {
        renderHistoryPanel(state.activeTab);
      }
    }
  }

  async function buildSyncPayload() {
    const uid = state.currentUser ? state.currentUser.id : '';
    const isAdmin = isCurrentUserAdmin();
    const scopedRecords = isAdmin ? state.records : state.records.filter((r) => r.ownerId === uid);
    const scopedSchedules = isAdmin ? state.schedules : state.schedules.filter((s) => s.ownerId === uid);
    const scopedQrHistory = isAdmin ? state.qrHistory : state.qrHistory.filter((q) => q.ownerId === uid);
    const scopedCertHistory = isAdmin ? (state.certHistory || []) : (state.certHistory || []).filter((c) => c.ownerId === uid);

    const lightRecords = scopedRecords.map((r) => ({
      ...r,
      attachments: (r.attachments || []).map((a) => ({
        id: a.id,
        name: a.name,
        mime: a.mime,
        size: a.size,
        r2Key: a.r2Key || '',
        r2Url: a.r2Url || ''
      }))
    }));
    const newAudits = state.pendingAudits.splice(0, state.pendingAudits.length);
    return {
      users: state.users,
      records: lightRecords,
      schedules: scopedSchedules,
      qrHistory: scopedQrHistory,
      certHistory: scopedCertHistory,
      certAssets: state.certAssets || {},
      tombstones: state.tombstones || [],
      lecturerTable: state.lecturerTable,
      positionsConfig: isAdmin ? state.positionsConfig : undefined,
      allowanceRules: isAdmin ? state.allowanceRules : undefined,
      presets: state.presets,
      newAudits
    };
  }

  // ==================== LOGIN SCREEN & 8-HOUR SESSION ====================
  async function refreshUsersForLoginScreen() {
    const remoteUsers = await SYNC.fetchPublicUsers();
    if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
      const localMap = new Map(state.users.map((u) => [u.id, u]));
      state.users = remoteUsers.map((ru) => {
        const lu = localMap.get(ru.id);
        if (lu && (lu.updatedAt || 0) > (ru.updatedAt || 0)) return lu;
        return { ...(lu || {}), ...ru };
      });
      await DB.set('users', state.users);
      if (!state.currentUser) renderLoginScreen();
    }
  }

  function renderLoginScreen() {
    document.body.classList.remove('split-locked-view');
    const admin = state.users.find((u) => u.role === 'admin') || state.users[0] || CFG.DEFAULT_ADMIN;
    const logoImg = document.getElementById('loginLogoImg');
    const nameEl = document.getElementById('loginBrandName');
    const unitEl = document.getElementById('loginBrandUnit');
    const titleEl = document.getElementById('loginSelectTitle');
    const badgeEl = document.getElementById('loginVerifyBadge');

    logoImg.src = admin.logo || './assets/icon.svg';
    nameEl.textContent = CFG.LOGIN_BRAND_TITLE || 'I OFFICE CDMS';
    nameEl.classList.remove('hidden');
    unitEl.textContent = (admin.unitName || '').trim();
    unitEl.classList.toggle('hidden', !unitEl.textContent);

    if (!state.selectedLoginUserId && state.users.length === 1) {
      state.selectedLoginUserId = state.users[0].id;
    }

    const selectedUser = state.users.find((u) => u.id === state.selectedLoginUserId);
    const listEl = document.getElementById('accountPillList');

    if (selectedUser) {
      if (titleEl) titleEl.classList.add('hidden');
      if (badgeEl) {
        badgeEl.classList.remove('hidden', 'is-verified', 'is-error', 'is-verifying');
      }
      listEl.innerHTML = `
        <div class="selected-account-row">
          <div class="account-pill selected">
            <span class="account-pill-name">${U.escapeHtml(selectedUser.displayName || selectedUser.id)}</span>
          </div>
          ${state.users.length > 1 ? `
          <button type="button" id="switchAccountBtn" class="switch-acc-btn" title="Đổi tài khoản">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>
          </button>` : ''}
        </div>
      `;
      const swBtn = document.getElementById('switchAccountBtn');
      if (swBtn) {
        swBtn.onclick = () => {
          if (state.loginAnimBusy) return;
          state.selectedLoginUserId = null;
          state.pinBuffer = '';
          renderLoginScreen();
        };
      }
    } else {
      if (titleEl) titleEl.classList.remove('hidden');
      if (badgeEl) badgeEl.classList.add('hidden');
      listEl.innerHTML = state.users.map((u) => `
        <button type="button" class="account-pill" data-uid="${U.escapeHtml(u.id)}">
          <span class="account-pill-name">${U.escapeHtml(u.displayName || u.id)}</span>
        </button>
      `).join('');

      listEl.querySelectorAll('.account-pill').forEach((btn) => {
        btn.onclick = () => {
          state.selectedLoginUserId = btn.dataset.uid;
          state.pinBuffer = '';
          renderLoginScreen();
        };
      });
    }

    renderPinPadState();
  }

  function renderPinPadState(errorMsg = '') {
    const pinSec = document.getElementById('pinSection');
    const slotsEl = document.getElementById('pinSlots');
    const errEl = document.getElementById('pinErrorLine');
    const user = state.users.find((u) => u.id === state.selectedLoginUserId);

    if (!user) {
      pinSec.classList.add('hidden');
      return;
    }
    pinSec.classList.remove('hidden');

    const targetLen = Math.max(6, Math.min(12, Number(user.pinLen) || 6));
    slotsEl.classList.remove('shake-error');
    slotsEl.innerHTML = Array.from({ length: targetLen }, (_, i) => {
      const isFilled = i < state.pinBuffer.length;
      const isActive = i === state.pinBuffer.length;
      return `<div class="pin-slot ${isFilled ? 'filled' : ''} ${isActive ? 'is-active' : ''}">${isFilled ? '<span class="slot-dot"></span>' : ''}</div>`;
    }).join('');

    if (user.lockUntil && user.lockUntil > Date.now()) {
      const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
      errEl.textContent = `Tài khoản bị khoá sau 5 lần nhập sai. Thử lại sau ${mins} phút.`;
    } else {
      errEl.textContent = errorMsg;
    }
  }

  async function handlePinDigit(digit) {
    if (state.loginAnimBusy) return;
    const user = state.users.find((u) => u.id === state.selectedLoginUserId);
    if (!user) return;

    if (user.lockUntil && user.lockUntil > Date.now()) {
      renderPinPadState();
      return;
    }
    if (user.lockUntil && user.lockUntil <= Date.now()) {
      user.lockUntil = 0;
      user.failedAttempts = 0;
      await DB.set('users', state.users);
    }

    const targetLen = Math.max(6, Math.min(12, Number(user.pinLen) || 6));
    if (state.pinBuffer.length >= targetLen) return;

    state.pinBuffer += digit;
    renderPinPadState('');

    if (state.pinBuffer.length === targetLen) {
      state.loginAnimBusy = true;
      const badgeEl = document.getElementById('loginVerifyBadge');
      const slotsEl = document.getElementById('pinSlots');
      if (badgeEl) badgeEl.classList.add('is-verifying');

      const candidateHash = await U.hashPin(state.pinBuffer, user.pinSalt || '');
      if (candidateHash === user.pinHash) {
        user.failedAttempts = 0;
        user.lockUntil = 0;
        await DB.set('users', state.users);

        if (badgeEl) {
          badgeEl.classList.remove('is-verifying', 'is-error');
          badgeEl.classList.add('is-verified');
        }
        const slotEls = slotsEl ? Array.from(slotsEl.querySelectorAll('.pin-slot')) : [];
        slotEls.forEach((slot, idx) => {
          setTimeout(() => {
            slot.classList.add('wave-success');
          }, idx * 55);
        });

        await new Promise((r) => setTimeout(r, Math.min(620, slotEls.length * 55 + 320)));
        state.loginAnimBusy = false;
        await enterAppSession(user);
      } else {
        user.failedAttempts = (user.failedAttempts || 0) + 1;
        if (badgeEl) {
          badgeEl.classList.remove('is-verifying');
          badgeEl.classList.add('is-error');
        }
        if (slotsEl) slotsEl.classList.add('shake-error');
        await new Promise((r) => setTimeout(r, 380));

        state.pinBuffer = '';
        state.loginAnimBusy = false;
        if (badgeEl) badgeEl.classList.remove('is-error');

        if (user.failedAttempts >= CFG.MAX_LOGIN_ATTEMPTS) {
          user.lockUntil = Date.now() + CFG.LOCKOUT_DURATION_MS;
          await DB.set('users', state.users);
          await recordAudit('security_lock', `Tài khoản "${user.displayName}" bị khoá 2 giờ do nhập sai mật khẩu quá 5 lần.`, { targetUserId: user.id });
          if (user.role === 'admin' && user.recoveryEmail && SYNC.getActiveScriptEndpoint()) {
            triggerAdminForgotEmail(user);
          }
          renderPinPadState();
        } else {
          await DB.set('users', state.users);
          renderPinPadState('Mật khẩu không đúng, vui lòng nhập lại');
        }
      }
    }
  }

  async function triggerAdminForgotEmail(adminUser) {
    if (!adminUser.recoveryEmail) {
      showToast('Chưa cấu hình Gmail khôi phục trong Cài đặt Quản trị viên.', 'error');
      return;
    }
    if (!SYNC.getActiveScriptEndpoint()) {
      showToast('Chưa gắn link máy chủ nên chưa thể gửi Gmail khôi phục.', 'error');
      return;
    }
    try {
      showToast('Đang gửi mật khẩu khôi phục về Gmail quản trị viên...', 'info');
      const res = await SYNC.sendAdminResetEmail(adminUser);
      if (res && res.ok) {
        if (res.newHash && res.newSalt) {
          adminUser.pinSalt = res.newSalt;
          adminUser.pinHash = res.newHash;
          adminUser.pinLen = 6;
          adminUser.lockUntil = 0;
          adminUser.failedAttempts = 0;
          adminUser.updatedAt = Date.now();
          await DB.set('users', state.users);
          renderPinPadState('');
        } else {
          await refreshUsersForLoginScreen();
          renderPinPadState('');
        }
        showToast(res.message || 'Đã gửi mật khẩu mới về Gmail!', 'success', 4000);
      } else {
        showToast((res && res.error) || 'Không thể gửi email khôi phục.', 'error');
      }
    } catch (err) {
      showToast('Lỗi gửi email: ' + err.message, 'error');
    }
  }

  async function enterAppSession(user, isRestore = false) {
    state.currentUser = user;
    state.pinBuffer = '';
    if (!isRestore) {
      const expiresAt = Date.now() + CFG.SESSION_DURATION_MS;
      localStorage.setItem('qtdt_session', JSON.stringify({ userId: user.id, loginAt: Date.now(), expiresAt }));
    }

    await loadUserPresets(user.id);
    state.editors = {};
    ['tab1', 'tab2', 'tab3', 'tab4'].forEach((t) => ensureEditor(t));

    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');

    renderHeaderIdentity();
    renderNavigation();
    renderActiveTab();
    updateNotifyBadge();
    startSessionExpiryWatch();
    syncHeaderHeightVar();

    if (!isRestore) {
      U.detectDeviceAndIP().then((info) => {
        state.deviceInfo = info;
        recordAudit('login', `Đăng nhập thành công (${info.summary})`);
      });
    }

    await SYNC.detectCloudflareProxy();
    const syncStatus = SYNC.evaluateInitialStatus(user);
    if (syncStatus === 'needs_initial_pull' || syncStatus === 'synced') {
      const wasFirstPull = (syncStatus === 'needs_initial_pull');
      const res = await SYNC.syncDown(user, mergeRemoteData);
      if (res && res.ok) {
        if (wasFirstPull) {
          showToast('Đã đồng bộ dữ liệu từ máy chủ & mở khoá đồng bộ 2 chiều!', 'success', 3200);
        }
      } else if (res && res.error && !res.busy) {
        showToast(`Lỗi đồng bộ: ${res.error}`, 'error', 4800);
      }
    }
    SYNC.startAutoLoop(() => state.currentUser, mergeRemoteData, buildSyncPayload);
    checkClientAutoArchiveSchedule();
  }

  function logoutInstant(reasonToast = 'Bạn đã đăng xuất') {
    SYNC.stopAutoLoop();
    if (state.sessionTimer) {
      clearInterval(state.sessionTimer);
      state.sessionTimer = null;
    }
    localStorage.removeItem('qtdt_session');
    state.currentUser = null;
    state.pinBuffer = '';
    closeModal();
    document.body.classList.remove('split-locked-view');
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('loginScreen').classList.remove('hidden');
    renderLoginScreen();
    refreshUsersForLoginScreen();
    showToast(reasonToast, 'info', 2200);
  }

  function startSessionExpiryWatch() {
    if (state.sessionTimer) clearInterval(state.sessionTimer);
    state.sessionTimer = setInterval(() => {
      try {
        const s = JSON.parse(localStorage.getItem('qtdt_session') || 'null');
        if (!s || Date.now() >= s.expiresAt) {
          logoutInstant('Phiên làm việc 8 giờ đã hết hạn. Vui lòng đăng nhập lại.');
        }
      } catch (_) {}
    }, 30000);
  }

  // ==================== HEADER & NAVIGATION ====================
  function formatUnitNameForHeader(rawUnit) {
    const trimmed = (rawUnit || '').trim();
    if (!trimmed) return '';
    const escaped = U.escapeHtml(trimmed);
    return escaped.replace(/\s+(v[àÀ])\s+/i, ' <br class="mobile-unit-br" />$1 ');
  }

  let _lastHeaderHeight = 0;
  let _lastHeaderSig = '';

  function syncHeaderHeightVar() {
    requestAnimationFrame(() => {
      const hdr = document.getElementById('appHeader');
      if (hdr && hdr.offsetHeight > 0 && hdr.offsetHeight !== _lastHeaderHeight) {
        _lastHeaderHeight = hdr.offsetHeight;
        document.documentElement.style.setProperty('--header-h', `${_lastHeaderHeight}px`);
      }
    });
  }

  function renderHeaderIdentity() {
    if (!state.currentUser) return;
    const u = state.currentUser;
    const logoSrc = (u.role === 'admin' ? u.logo : (u.logo || (state.users.find((x) => x.role === 'admin') || {}).logo)) || './assets/icon.svg';
    const nameText = (u.displayName || '').trim();
    const unitToShow = u.role === 'admin' ? (u.unitName || '') : (u.unitName || getAdminFixedUnitName());
    const formattedUnit = formatUnitNameForHeader(unitToShow);

    const sig = `${logoSrc}|${nameText}|${formattedUnit}`;
    if (sig === _lastHeaderSig) return;
    _lastHeaderSig = sig;

    const logo = document.getElementById('headerLogo');
    const l1 = document.getElementById('headerLine1');
    const l2 = document.getElementById('headerLine2');

    if (logo && logo.getAttribute('src') !== logoSrc) logo.src = logoSrc;
    if (l1) {
      l1.textContent = nameText;
      l1.classList.toggle('hidden', !nameText);
    }
    if (l2) {
      l2.innerHTML = formattedUnit;
      l2.classList.toggle('hidden', !formattedUnit);
    }
    syncHeaderHeightVar();
  }

  function renderSyncPill(syncState) {
    const btn = document.getElementById('syncPillBtn');
    const content = document.getElementById('syncPillContent');
    if (!btn || !content) return;

    btn.className = `sync-pill status-${syncState.status}`;
    if (syncState.status === 'unlinked') {
      content.innerHTML = '⚡ Chưa gắn link';
    } else if (syncState.status === 'needs_initial_pull') {
      content.innerHTML = '⬇ Bấm để đồng bộ';
    } else if (syncState.status === 'syncing_down') {
      content.innerHTML = `<span class="sync-arrow-down">⬇</span> Đồng bộ ${syncState.progress}%`;
    } else if (syncState.status === 'syncing_up') {
      content.innerHTML = `<span class="sync-arrow-up">⬆</span> Đồng bộ ${syncState.progress}%`;
    } else if (syncState.status === 'synced') {
      content.innerHTML = `<span class="sync-check">✔</span> Đã đồng bộ`;
    } else {
      content.innerHTML = '⚠ Thử đồng bộ lại';
    }
  }

  function closeMobileExtPopover() {
    state.mobileExtOpen = false;
    const pop = document.getElementById('mobileExtPopover');
    if (pop) pop.remove();
  }

  function openMobileExtPopover() {
    closeMobileExtPopover();
    state.mobileExtOpen = true;
    const activeSub = (EXT && typeof EXT.getActiveSubTab === 'function') ? EXT.getActiveSubTab() : 'cccd';
    const subTabs = CFG.EXT_SUBTABS || [];
    const pop = document.createElement('div');
    pop.id = 'mobileExtPopover';
    pop.className = 'mobile-ext-popover';
    pop.innerHTML = `
      <div class="mobile-ext-pop-head">
        <span>Mở rộng</span>
        <button type="button" class="mobile-ext-pop-close" id="closeMobExtPopBtn" aria-label="Đóng">&times;</button>
      </div>
      <div class="mobile-ext-pop-grid">
        ${subTabs.map((st) => `
          <button type="button" class="mobile-ext-sub-btn ${state.activeTab === 'tab6' && activeSub === st.id ? 'active' : ''}" data-mob-extsub="${st.id}">
            <span class="side-sub-ico">${TAB_ICONS[st.icon] || ''}</span>
            <span>${U.escapeHtml(st.name)}</span>
          </button>
        `).join('')}
      </div>
    `;
    document.body.appendChild(pop);

    const closeBtn = pop.querySelector('#closeMobExtPopBtn');
    if (closeBtn) closeBtn.onclick = () => closeMobileExtPopover();

    pop.querySelectorAll('[data-mob-extsub]').forEach((btn) => {
      btn.onclick = () => {
        const subId = btn.dataset.mobExtsub;
        closeMobileExtPopover();
        state.activeTab = 'tab6';
        state.extMenuOpen = true;
        if (EXT && typeof EXT.setSubTab === 'function') EXT.setSubTab(subId);
        renderNavigation();
        renderActiveTab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });
  }

  function renderNavigation() {
    const sideContainer = document.getElementById('sidebarTabs');
    const mobContainer = document.getElementById('mobileBottomBar');
    const subTabs = CFG.EXT_SUBTABS || [];
    const activeSub = (EXT && typeof EXT.getActiveSubTab === 'function') ? EXT.getActiveSubTab() : 'cccd';

    sideContainer.innerHTML = CFG.TABS.map((t) => {
      if (t.id === 'tab6') {
        const isOpen = !!state.extMenuOpen;
        return `
          <div class="side-tab-group">
            <button type="button" class="side-tab-btn ${state.activeTab === t.id ? 'active' : ''} ${isOpen ? 'submenu-open' : ''}" data-tab="${t.id}" data-color="${t.color}" title="${U.escapeHtml(t.name)}">
              <span class="side-tab-icon">${TAB_ICONS[t.icon]}</span>
              <span class="side-tab-label">${U.escapeHtml(t.name)}</span>
              <span class="side-tab-chevron" aria-hidden="true">▾</span>
            </button>
            <div class="side-submenu ${isOpen ? 'is-open' : ''}" id="sideExtSubmenu">
              <div class="side-submenu-inner">
                ${subTabs.map((st) => `
                  <button type="button" class="side-sub-btn ${state.activeTab === 'tab6' && activeSub === st.id ? 'active' : ''}" data-side-extsub="${st.id}" title="${U.escapeHtml(st.name)}">
                    <span class="side-sub-ico">${TAB_ICONS[st.icon] || ''}</span>
                    <span class="side-sub-label">${U.escapeHtml(st.name)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      }
      return `
        <button type="button" class="side-tab-btn ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" data-color="${t.color}" title="${U.escapeHtml(t.name)}">
          <span class="side-tab-icon">${TAB_ICONS[t.icon]}</span>
          <span class="side-tab-label">${U.escapeHtml(t.name)}</span>
        </button>
      `;
    }).join('');

    mobContainer.innerHTML = CFG.TABS.map((t) => `
      <button type="button" class="mob-tab-btn ${state.activeTab === t.id ? 'active' : ''}" data-mob-tab="${t.id}" data-color="${t.color}">
        <span>${TAB_ICONS[t.icon]}</span>
        <span>${U.escapeHtml(t.shortName)}</span>
      </button>
    `).join('');

    sideContainer.querySelectorAll('[data-tab]').forEach((b) => {
      b.onclick = () => {
        const tid = b.dataset.tab;
        if (tid === 'tab6') {
          state.extMenuOpen = !state.extMenuOpen;
          renderNavigation();
          return;
        }
        state.activeTab = tid;
        state.extMenuOpen = false;
        closeMobileExtPopover();
        renderNavigation();
        renderActiveTab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });

    sideContainer.querySelectorAll('[data-side-extsub]').forEach((sb) => {
      sb.onclick = () => {
        const subId = sb.dataset.sideExtsub;
        state.activeTab = 'tab6';
        state.extMenuOpen = true;
        if (EXT && typeof EXT.setSubTab === 'function') EXT.setSubTab(subId);
        renderNavigation();
        renderActiveTab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });

    mobContainer.querySelectorAll('[data-mob-tab]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const tid = b.dataset.mobTab;
        if (tid === 'tab6') {
          if (state.mobileExtOpen) closeMobileExtPopover();
          else openMobileExtPopover();
          return;
        }
        closeMobileExtPopover();
        state.activeTab = tid;
        state.extMenuOpen = false;
        renderNavigation();
        renderActiveTab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });
  }

  // ==================== V3.1 PRESET LIST PICKER POPUP (NAME / DESTINATION / REASON) ====================
  function openPresetPickerModal({ title, items, emptyText, isNamePicker = false, onSelect, onDelete, onSetDefault }) {
    function renderListHtml(filterQ = '') {
      const nq = U.normalizeText(filterQ);
      const filtered = items.filter((it) => !nq || U.normalizeText(it).includes(nq));
      if (filtered.length === 0) {
        return `<div class="field-hint" style="padding:18px 0;text-align:center;">${U.escapeHtml(emptyText)}</div>`;
      }
      return filtered.map((item) => `
        <div class="picker-item-row" data-pick-val="${U.escapeHtml(item)}">
          ${isNamePicker ? `
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--primary);font-weight:700;flex-shrink:0;" title="Đặt làm tên mặc định" data-stop-prop>
              <input type="checkbox" class="picker-def-cb" data-def-val="${U.escapeHtml(item)}" ${state.presets.defaultName === item ? 'checked' : ''} /> Mặc định
            </label>` : ''}
          <span class="picker-item-text">${U.escapeHtml(item)}</span>
          <button type="button" class="btn btn-xs btn-danger" data-del-val="${U.escapeHtml(item)}" title="Xoá khỏi danh sách">✕</button>
        </div>
      `).join('');
    }

    openModal({
      title,
      size: 'modal-sm',
      bodyHtml: `
        <div class="field-group" style="margin-bottom:10px;">
          <input class="input-ctl" id="presetPickerSearch" placeholder="🔍 Tìm nhanh trong danh sách đã lưu..." />
        </div>
        <div id="presetPickerList" style="max-height:52vh;overflow-y:auto;">${renderListHtml('')}</div>
      `,
      footerHtml: `<button type="button" class="btn btn-glass btn-sm" data-close-modal>Đóng</button>`,
      onMount: (root) => {
        const searchInp = root.querySelector('#presetPickerSearch');
        const listEl = root.querySelector('#presetPickerList');

        function bindList() {
          listEl.querySelectorAll('[data-stop-prop]').forEach((el) => {
            el.onclick = (e) => e.stopPropagation();
          });
          listEl.querySelectorAll('.picker-item-row').forEach((row) => {
            row.onclick = (e) => {
              if (e.target.closest('button') || e.target.closest('input') || e.target.closest('label')) return;
              const val = row.dataset.pickVal;
              closeModal();
              onSelect(val);
            };
          });
          listEl.querySelectorAll('.picker-def-cb').forEach((cb) => {
            cb.onchange = async (e) => {
              e.stopPropagation();
              if (typeof onSetDefault === 'function') {
                await onSetDefault(cb.dataset.defVal, cb.checked);
                listEl.innerHTML = renderListHtml(searchInp.value);
                bindList();
              }
            };
          });
          listEl.querySelectorAll('[data-del-val]').forEach((btn) => {
            btn.onclick = async (e) => {
              e.stopPropagation();
              const val = btn.dataset.delVal;
              await playDeleteTrashAnimation(val, 'Xoá khỏi danh sách lưu chọn');
              await onDelete(val);
              const idx = items.indexOf(val);
              if (idx >= 0) items.splice(idx, 1);
              listEl.innerHTML = renderListHtml(searchInp.value);
              bindList();
            };
          });
        }

        bindList();
        searchInp.oninput = () => {
          listEl.innerHTML = renderListHtml(searchInp.value);
          bindList();
        };
      }
    });
  }

  // ==================== V3.1 DIRECT TOUCH SIGNATURE POPUP (1-FINGER SIGN, 2-FINGER PINCH-ZOOM & PAN, BLUE INK 0.5MM) ====================
  function openDirectSignModal(tabId, formIdx, slotKey, slotLabel, onAfterSign) {
    const ed = ensureEditor(tabId);
    const form = ed.forms[formIdx];
    if (!form) return;
    if (!form.signatures) form.signatures = { director: '', accountant: '', treasurer: '', proposer: '' };

    const defaultProposerSig = state.currentUser ? state.currentUser.signature : '';
    const existingSig = TPL.resolveSlotSignature(form, slotKey, defaultProposerSig);
    let isLandscape = false; // Mặc định màn hình dọc
    let strokes = [];
    let padScale = 1;
    let padTx = 0;
    let padTy = 0;

    function renderSignModal() {
      const rotateBtnHtml = `
        <button type="button" class="btn btn-xs btn-glass" id="sigResetViewBtn" title="Đưa khung ký về 100%">100%</button>
        <button type="button" class="btn btn-xs btn-glass" id="toggleSignOrientationBtn" title="Chuyển chế độ Dọc / Xoay ngang">
          ${isLandscape ? '📱 Dọc' : '🔄 Ngang'}
        </button>
      `;

      openModal({
        title: `✍️ Ký: ${slotLabel}`,
        size: isLandscape ? 'modal-sign-landscape' : 'modal-sign-portrait',
        backdropClass: isLandscape ? 'sign-landscape-mode' : '',
        headerExtraHtml: rotateBtnHtml,
        bodyHtml: `
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:5px;">
            <span>Mực xanh <strong>0,5mm</strong> • 1 ngón: Ký • 2 ngón: Zoom &amp; Di chuyển</span>
            ${existingSig ? `<span style="color:#059669;font-weight:700;">✓ Đã có chữ ký</span>` : ''}
          </div>
          <div class="sig-pad-wrap ${isLandscape ? 'is-landscape' : 'is-portrait'}" id="directSigWrap">
            <span class="sig-pad-badge" id="sigZoomBadge">100%</span>
            <span class="sig-gesture-hint">2 ngón: phóng to / thu nhỏ / kéo</span>
            <div class="sig-pad-inner" id="directSigInner">
              <canvas id="directSigCanvas" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
              <div class="sig-pad-guide"></div>
            </div>
          </div>
          ${slotKey === 'proposer' ? `
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;margin-top:8px;cursor:pointer;">
              <input type="checkbox" id="saveAsDefaultSigCb" /> Lưu làm chữ ký mặc định cho các phiếu sau
            </label>` : ''}
        `,
        footerHtml: `
          <button type="button" class="btn btn-sm btn-glass" id="sigUndoBtn">↶ Hoàn tác</button>
          <button type="button" class="btn btn-sm btn-glass" id="sigClearBtn">🧹 Xoá</button>
          ${existingSig ? `<button type="button" class="btn btn-sm btn-danger" id="sigRemoveBtn">🗑 Gỡ</button>` : ''}
          <button type="button" class="btn btn-sm btn-glass" data-close-modal>Huỷ</button>
          <button type="button" class="btn btn-sm btn-primary" id="sigApplyBtn">✔ Áp dụng</button>
        `,
        onMount: (root) => {
          const wrap = root.querySelector('#directSigWrap');
          const inner = root.querySelector('#directSigInner');
          const canvas = root.querySelector('#directSigCanvas');
          const zoomBadge = root.querySelector('#sigZoomBadge');
          const ctx = canvas.getContext('2d');
          const DPR = Math.max(2.5, Math.min(3.5, window.devicePixelRatio || 2.5));

          function applyPadTransform() {
            const w = wrap.clientWidth || 380;
            const h = wrap.clientHeight || 260;
            const maxTx = Math.max(0, w * (padScale - 1));
            const maxTy = Math.max(0, h * (padScale - 1));
            if (padScale <= 1) {
              padTx = 0;
              padTy = 0;
            } else {
              padTx = Math.min(0, Math.max(-maxTx, padTx));
              padTy = Math.min(0, Math.max(-maxTy, padTy));
            }
            inner.style.transform = `translate(${padTx}px, ${padTy}px) scale(${padScale})`;
            if (zoomBadge) zoomBadge.textContent = `${Math.round(padScale * 100)}%`;
          }

          function setupCanvasSize() {
            const w = wrap.clientWidth || (isLandscape ? 640 : 380);
            const h = wrap.clientHeight || 260;
            canvas.width = Math.round(w * DPR);
            canvas.height = Math.round(h * DPR);
            ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
            applyPadTransform();
            redrawAllStrokes();
          }

          function drawStroke(pts) {
            if (!pts || pts.length === 0) return;
            const cssW = canvas.width / DPR;
            const cssH = canvas.height / DPR;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'rgba(11, 61, 145, 0.94)';
            ctx.fillStyle = 'rgba(11, 61, 145, 0.94)';

            if (pts.length === 1) {
              ctx.beginPath();
              ctx.arc(pts[0].nx * cssW, pts[0].ny * cssH, 0.9, 0, Math.PI * 2);
              ctx.fill();
              return;
            }

            for (let i = 1; i < pts.length; i++) {
              const p0 = pts[i - 1];
              const p1 = pts[i];
              const x0 = p0.nx * cssW, y0 = p0.ny * cssH;
              const x1 = p1.nx * cssW, y1 = p1.ny * cssH;
              const dist = Math.hypot(x1 - x0, y1 - y0);
              const dt = Math.max(1, (p1.t - p0.t));
              const vel = dist / dt;
              const width = Math.max(1.25, Math.min(2.1, 1.95 - vel * 0.45));
              ctx.lineWidth = width;

              ctx.beginPath();
              if (i === 1) {
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
              } else {
                const prev = pts[i - 2];
                const mid1x = (prev.nx * cssW + x0) / 2;
                const mid1y = (prev.ny * cssH + y0) / 2;
                const mid2x = (x0 + x1) / 2;
                const mid2y = (y0 + y1) / 2;
                ctx.moveTo(mid1x, mid1y);
                ctx.quadraticCurveTo(x0, y0, mid2x, mid2y);
              }
              ctx.stroke();
            }
          }

          function redrawAllStrokes() {
            const cssW = canvas.width / DPR;
            const cssH = canvas.height / DPR;
            ctx.clearRect(0, 0, cssW, cssH);
            strokes.forEach(drawStroke);
          }

          // Map screen clientX/clientY into wrap local coordinates (accounting for rotated 90deg mobile landscape modal!)
          function clientToWrapLocal(clientX, clientY) {
            const rect = wrap.getBoundingClientRect();
            const rotatedMobile = isLandscape && window.innerWidth <= 720;
            if (rotatedMobile) {
              return {
                x: (clientY - rect.top) * ((wrap.clientWidth || 1) / (rect.height || 1)),
                y: (rect.right - clientX) * ((wrap.clientHeight || 1) / (rect.width || 1))
              };
            }
            return {
              x: clientX - rect.left,
              y: clientY - rect.top
            };
          }

          function clientToCanvasNormalized(clientX, clientY) {
            const local = clientToWrapLocal(clientX, clientY);
            const w = wrap.clientWidth || 1;
            const h = wrap.clientHeight || 1;
            // Inverse of translate(padTx, padTy) scale(padScale)
            const cx = (local.x - padTx) / padScale;
            const cy = (local.y - padTy) / padScale;
            return {
              nx: Math.max(0, Math.min(1, cx / w)),
              ny: Math.max(0, Math.min(1, cy / h)),
              t: performance.now()
            };
          }

          // Multi-Touch State Machine:
          // - 1 finger: Draw ink stroke
          // - 2+ fingers: IMMEDIATELY LOCK drawing, cancel stray dot if stroke just started (<90ms), switch to pinch-zoom & pan!
          const activePointers = new Map();
          let isDrawing = false;
          let gestureLocked = false;
          let activeStroke = null;
          let strokeStartedAt = 0;
          let pinchStartDist = 0;
          let pinchStartScale = 1;
          let pinchStartMid = { x: 0, y: 0 };
          let pinchStartTx = 0;
          let pinchStartTy = 0;

          function getTwoPointers() {
            const vals = Array.from(activePointers.values());
            return [vals[0], vals[1]];
          }

          function onPointerDown(e) {
            e.preventDefault();
            try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (activePointers.size >= 2) {
              // KHOÁ KÝ NGAY LẬP TỨC KHI CÓ TỪ 2 NGÓN TAY!
              if (isDrawing && activeStroke) {
                // Nếu nét mới chạm trong 120ms vừa qua do đặt ngón thứ 2 hơi lệch nhịp -> huỷ bỏ nét thừa đó
                if (performance.now() - strokeStartedAt < 140 || activeStroke.length <= 4) {
                  strokes.pop();
                  redrawAllStrokes();
                }
              }
              isDrawing = false;
              activeStroke = null;
              gestureLocked = true;

              const [p1, p2] = getTwoPointers();
              const l1 = clientToWrapLocal(p1.x, p1.y);
              const l2 = clientToWrapLocal(p2.x, p2.y);
              pinchStartDist = Math.max(10, Math.hypot(l2.x - l1.x, l2.y - l1.y));
              pinchStartScale = padScale;
              pinchStartMid = { x: (l1.x + l2.x) / 2, y: (l1.y + l2.y) / 2 };
              pinchStartTx = padTx;
              pinchStartTy = padTy;
              return;
            }

            if (activePointers.size === 1 && !gestureLocked) {
              isDrawing = true;
              strokeStartedAt = performance.now();
              activeStroke = [clientToCanvasNormalized(e.clientX, e.clientY)];
              strokes.push(activeStroke);
              redrawAllStrokes();
            }
          }

          function onPointerMove(e) {
            if (!activePointers.has(e.pointerId)) return;
            e.preventDefault();
            activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            if (activePointers.size >= 2) {
              // 2 ngón tay: thu nhỏ / phóng to + di chuyển vùng nhìn
              const [p1, p2] = getTwoPointers();
              const l1 = clientToWrapLocal(p1.x, p1.y);
              const l2 = clientToWrapLocal(p2.x, p2.y);
              const curDist = Math.max(10, Math.hypot(l2.x - l1.x, l2.y - l1.y));
              const curMid = { x: (l1.x + l2.x) / 2, y: (l1.y + l2.y) / 2 };

              const ratio = curDist / pinchStartDist;
              const nextScale = Math.max(1.0, Math.min(3.5, pinchStartScale * ratio));

              // Giữ điểm giữa 2 ngón bám mượt theo tay khi zoom & pan
              const worldMidX = (pinchStartMid.x - pinchStartTx) / pinchStartScale;
              const worldMidY = (pinchStartMid.y - pinchStartTy) / pinchStartScale;
              padScale = nextScale;
              padTx = curMid.x - worldMidX * padScale;
              padTy = curMid.y - worldMidY * padScale;
              applyPadTransform();
              return;
            }

            if (isDrawing && !gestureLocked && activeStroke) {
              activeStroke.push(clientToCanvasNormalized(e.clientX, e.clientY));
              redrawAllStrokes();
            }
          }

          function onPointerUpOrCancel(e) {
            activePointers.delete(e.pointerId);
            if (activePointers.size === 0) {
              isDrawing = false;
              activeStroke = null;
              gestureLocked = false;
            } else if (activePointers.size < 2) {
              // Vẫn khoá ký cho đến khi nhấc hết cả 2 ngón tay khỏi màn hình
              isDrawing = false;
              activeStroke = null;
            }
          }

          wrap.addEventListener('pointerdown', onPointerDown, { passive: false });
          wrap.addEventListener('pointermove', onPointerMove, { passive: false });
          wrap.addEventListener('pointerup', onPointerUpOrCancel);
          wrap.addEventListener('pointercancel', onPointerUpOrCancel);
          wrap.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

          requestAnimationFrame(setupCanvasSize);

          root.querySelector('#sigResetViewBtn').onclick = () => {
            padScale = 1; padTx = 0; padTy = 0;
            applyPadTransform();
          };
          root.querySelector('#toggleSignOrientationBtn').onclick = () => {
            isLandscape = !isLandscape;
            padScale = 1; padTx = 0; padTy = 0;
            renderSignModal();
          };
          root.querySelector('#sigUndoBtn').onclick = () => { strokes.pop(); redrawAllStrokes(); };
          root.querySelector('#sigClearBtn').onclick = () => { strokes = []; redrawAllStrokes(); };

          const remBtn = root.querySelector('#sigRemoveBtn');
          if (remBtn) {
            remBtn.onclick = () => {
              form.signatures[slotKey] = slotKey === 'proposer' ? '__NONE__' : '';
              closeModal();
              if (typeof onAfterSign === 'function') onAfterSign();
              else renderFormTabWorkspace(tabId);
              showToast(`Đã gỡ chữ ký ở mục ${slotLabel}`, 'info');
            };
          }

          root.querySelector('#sigApplyBtn').onclick = async () => {
            if (strokes.length === 0) return showToast('Bạn chưa ký nét nào lên khung!', 'error');
            const croppedPng = exportTrimmedSignaturePng(canvas);
            form.signatures[slotKey] = croppedPng;

            const saveDefCb = root.querySelector('#saveAsDefaultSigCb');
            if (saveDefCb && saveDefCb.checked && state.currentUser) {
              state.currentUser.signature = croppedPng;
              state.currentUser.updatedAt = Date.now();
              await persistAll(true);
            }
            closeModal();
            if (typeof onAfterSign === 'function') onAfterSign();
            else renderFormTabWorkspace(tabId);
            showToast(`Đã chèn chữ ký mực xanh 0,5mm vào mục ${slotLabel}!`, 'success');
          };
        }
      });
    }

    renderSignModal();
  }

  function exportTrimmedSignaturePng(sourceCanvas) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    const ctx = sourceCanvas.getContext('2d');
    const data = ctx.getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0;
    let found = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const alpha = data[(y * w + x) * 4 + 3];
        if (alpha > 10) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }
    if (!found) return sourceCanvas.toDataURL('image/png');
    const pad = 18;
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(w - sx, (maxX - minX) + pad * 2);
    const sh = Math.min(h - sy, (maxY - minY) + pad * 2);

    const out = document.createElement('canvas');
    out.width = Math.max(1, sw);
    out.height = Math.max(1, sh);
    out.getContext('2d').drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
    return out.toDataURL('image/png');
  }

  // ==================== V3.1 FULLSCREEN A4 VIEWER (2-ROW FIXED HEADER + 2-FINGER PINCH-ZOOM/PAN + CLICK-TO-SIGN) ====================
  // ==================== VIDEO-1 PARTICLE DISSOLVE UPLOAD ANIMATION ====================
  function playUploadParticleAnimation(previewDataUrl, fileName, totalFiles = 1, doneLabel = 'Đính kèm tệp chứng từ thành công') {
    return new Promise((resolve) => {
      const root = document.getElementById('uploadFxRoot');
      if (!root) return resolve();

      root.innerHTML = `
        <div class="upload-fx-backdrop">
          <div class="upload-fx-card">
            <canvas id="uploadFxCanvas" class="upload-fx-canvas" width="360" height="195"></canvas>
            <div id="uploadFxStatus" class="upload-fx-status">Đang tải lên 0%...</div>
            <div class="upload-fx-sub">${U.escapeHtml(totalFiles > 1 ? `${fileName} (+${totalFiles - 1} tệp)` : fileName)}</div>
          </div>
        </div>
      `;

      const canvas = root.querySelector('#uploadFxCanvas');
      const statusEl = root.querySelector('#uploadFxStatus');
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;

      const thumbW = 66;
      const thumbH = 92;
      const thumbX = (W - thumbW) / 2;
      const thumbY = 12;

      const barX = 18;
      const barY = 136;
      const barW = W - 36;
      const barH = 34;

      const img = new Image();
      let imgLoaded = false;
      img.onload = () => { imgLoaded = true; };
      if (previewDataUrl) img.src = previewDataUrl;

      const particles = [];
      const palette = ['#0f172a', '#1e293b', '#2563eb', '#3b82f6', '#0ea5e9', '#64748b'];
      const DURATION = 1350;
      const startTime = performance.now();
      let finished = false;

      function spawnParticles(dissolveY, fillX) {
        for (let i = 0; i < 6; i++) {
          const sx = thumbX + Math.random() * thumbW;
          const sy = dissolveY + (Math.random() - 0.5) * 8;
          particles.push({
            x: sx,
            y: sy,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 1.5 + Math.random() * 2.2,
            tx: Math.max(barX + 6, Math.min(barX + barW - 6, fillX + (Math.random() - 0.5) * 16)),
            ty: barY + 4 + Math.random() * (barH - 8),
            size: 1.8 + Math.random() * 2.4,
            color: palette[Math.floor(Math.random() * palette.length)],
            life: 0,
            maxLife: 24 + Math.random() * 18
          });
        }
      }

      function drawRoundedRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
      }

      function frame(now) {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / DURATION);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const pct = Math.round(eased * 100);

        ctx.clearRect(0, 0, W, H);

        const remainRatio = Math.max(0, 1 - eased);
        const remainH = thumbH * remainRatio;
        const dissolveY = thumbY + remainH;

        if (remainH > 2) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(thumbX - 2, thumbY - 2, thumbW + 4, remainH + 2);
          ctx.clip();
          drawRoundedRect(ctx, thumbX, thumbY, thumbW, thumbH, 10);
          ctx.fillStyle = '#e2e8f0';
          ctx.fill();
          ctx.clip();
          if (imgLoaded) {
            ctx.drawImage(img, thumbX, thumbY, thumbW, thumbH);
          } else {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(thumbX, thumbY, thumbW, thumbH);
          }
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }

        const fillW = barW * eased;
        ctx.save();
        drawRoundedRect(ctx, barX, barY, barW, barH, 12);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (fillW > 2) {
          ctx.save();
          drawRoundedRect(ctx, barX, barY, Math.max(12, fillW), barH, 12);
          ctx.clip();
          if (imgLoaded) {
            ctx.drawImage(img, barX, barY, barW, barH);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
            ctx.fillRect(barX, barY, fillW, barH);
          } else {
            const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
            grad.addColorStop(0, '#38bdf8');
            grad.addColorStop(0.5, '#2563eb');
            grad.addColorStop(1, '#10b981');
            ctx.fillStyle = grad;
            ctx.fillRect(barX, barY, fillW, barH);
          }
          ctx.restore();
        }
        ctx.restore();

        if (p < 0.96) {
          spawnParticles(dissolveY, barX + fillW);
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.life++;
          const t = pt.life / pt.maxLife;
          if (t >= 1) {
            particles.splice(i, 1);
            continue;
          }
          pt.x += (pt.tx - pt.x) * 0.11 + pt.vx;
          pt.y += (pt.ty - pt.y) * 0.12 + pt.vy * (1 - t);
          ctx.globalAlpha = Math.max(0, 1 - t * 0.9);
          ctx.fillStyle = pt.color;
          ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        }
        ctx.globalAlpha = 1;

        if (p >= 1) {
          const cx = W / 2;
          const cy = 62;
          ctx.beginPath();
          ctx.arc(cx, cy, 24, 0, Math.PI * 2);
          ctx.fillStyle = '#10b981';
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy + 1);
          ctx.lineTo(cx - 2, cy + 9);
          ctx.lineTo(cx + 11, cy - 8);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3.6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();

          if (!finished) {
            finished = true;
            statusEl.textContent = doneLabel || 'Đính kèm tệp chứng từ thành công';
            statusEl.classList.add('done');
            setTimeout(() => {
              root.innerHTML = '';
              resolve();
            }, 560);
          }
          return;
        } else {
          statusEl.textContent = `Đang đính kèm tệp chứng từ... ${pct}%`;
        }

        requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    });
  }

  // ==================== V3.2 UNIFIED SCALED A4 VIEWER (FIXES MOBILE LEFT-PAN CUTOFF & TEXT CLIPPING!) ====================
  function openScaledA4Modal({ title, htmlPages, tabId = null, interactive = false, onAfterSign = null }) {
    const A4_PX_W = 794;
    const A4_PX_H = 1123;
    const fitMobileScale = Number(Math.max(0.36, Math.min(1.0, (window.innerWidth - 36) / A4_PX_W)).toFixed(2));
    let viewerScale = window.innerWidth <= 820 ? fitMobileScale : 0.95;

    function wrapPagesWithScaledShells(rawHtml) {
      const tmp = document.createElement('div');
      tmp.innerHTML = rawHtml;
      const pages = Array.from(tmp.querySelectorAll('.a4-page'));
      if (pages.length === 0) return rawHtml;
      return pages.map((pg) => `<div class="a4-scaled-shell">${pg.outerHTML}</div>`).join('');
    }

    function applyScaleToShells(stageEl, scale) {
      stageEl.style.setProperty('--viewer-scale', String(scale));
      stageEl.querySelectorAll('.a4-scaled-shell').forEach((shell) => {
        const pg = shell.querySelector('.a4-page');
        if (!pg) return;
        const naturalW = pg.offsetWidth || A4_PX_W;
        const naturalH = pg.scrollHeight || pg.offsetHeight || A4_PX_H;
        shell.style.width = `${Math.ceil(naturalW * scale)}px`;
        shell.style.height = `${Math.ceil(naturalH * scale)}px`;
      });
    }

    const customHeaderHtml = `
      <div class="viewer-head-row1">
        <h3 class="viewer-head-title-1line">${U.escapeHtml(title)}</h3>
      </div>
      <div class="viewer-head-row2">
        <div class="viewer-zoom-bar">
          <button type="button" class="btn btn-xs btn-glass" id="viewerZoomOutBtn" title="Thu nhỏ">−</button>
          <span class="viewer-zoom-label" id="viewerZoomLabel">${Math.round(viewerScale * 100)}%</span>
          <button type="button" class="btn btn-xs btn-glass" id="viewerZoomInBtn" title="Phóng to">+</button>
          <button type="button" class="btn btn-xs btn-glass" id="viewerZoomResetBtn" title="Vừa màn hình">Vừa</button>
        </div>
        <div class="viewer-head-actions">
          ${tabId ? '<button type="button" class="btn btn-xs btn-primary" id="viewerQuickExportBtn">📤 Xuất</button>' : ''}
          <button type="button" class="btn btn-xs btn-danger" data-close-modal>✕ Đóng</button>
        </div>
      </div>
    `;

    openModal({
      title: '',
      customHeaderHtml,
      size: 'modal-a4-viewer',
      backdropClass: 'viewer-modal-backdrop',
      bodyClass: 'a4-viewer-viewport',
      bodyHtml: `<div class="a4-viewer-stage" id="a4ViewerStage">${wrapPagesWithScaledShells(htmlPages)}</div>`,
      onMount: (root) => {
        const viewport = root.querySelector('.a4-viewer-viewport');
        const stage = root.querySelector('#a4ViewerStage');

        const updateScale = (next, anchorMidX = null, anchorMidY = null) => {
          const prev = viewerScale;
          viewerScale = Math.max(0.32, Math.min(2.2, Number(next.toFixed(2))));
          const ratio = viewerScale / (prev || 1);
          applyScaleToShells(stage, viewerScale);
          if (anchorMidX !== null && anchorMidY !== null) {
            viewport.scrollLeft = Math.max(0, (viewport.scrollLeft + anchorMidX) * ratio - anchorMidX);
            viewport.scrollTop = Math.max(0, (viewport.scrollTop + anchorMidY) * ratio - anchorMidY);
          }
          const lbl = root.querySelector('#viewerZoomLabel');
          if (lbl) lbl.textContent = `${Math.round(viewerScale * 100)}%`;
        };

        requestAnimationFrame(() => applyScaleToShells(stage, viewerScale));

        root.querySelector('#viewerZoomOutBtn').onclick = () => updateScale(viewerScale - 0.12);
        root.querySelector('#viewerZoomInBtn').onclick = () => updateScale(viewerScale + 0.12);
        root.querySelector('#viewerZoomResetBtn').onclick = () => {
          updateScale(window.innerWidth <= 820 ? fitMobileScale : 1.0);
          viewport.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
        };

        const expBtn = root.querySelector('#viewerQuickExportBtn');
        if (expBtn && tabId) {
          expBtn.onclick = () => {
            closeModal();
            openExportPopup(tabId);
          };
        }

        let pinchInitDist = 0;
        let pinchInitScale = viewerScale;
        let lastMid = null;
        let suppressSignClickUntil = 0;

        viewport.addEventListener('touchstart', (e) => {
          if (e.touches.length === 2) {
            const t0 = e.touches[0], t1 = e.touches[1];
            pinchInitDist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
            pinchInitScale = viewerScale;
            lastMid = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
            suppressSignClickUntil = Date.now() + 500;
          }
        }, { passive: true });

        viewport.addEventListener('touchmove', (e) => {
          if (e.touches.length === 2 && pinchInitDist > 0) {
            e.preventDefault();
            const t0 = e.touches[0], t1 = e.touches[1];
            const dist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
            const mid = { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 };
            const vpRect = viewport.getBoundingClientRect();
            updateScale(pinchInitScale * (dist / pinchInitDist), mid.x - vpRect.left, mid.y - vpRect.top);
            if (lastMid) {
              viewport.scrollLeft -= (mid.x - lastMid.x);
              viewport.scrollTop -= (mid.y - lastMid.y);
            }
            lastMid = mid;
            suppressSignClickUntil = Date.now() + 400;
          }
        }, { passive: false });

        viewport.addEventListener('touchend', (e) => {
          if (e.touches.length < 2) {
            pinchInitDist = 0;
            lastMid = null;
          }
        }, { passive: true });

        if (interactive && tabId) {
          stage.querySelectorAll('[data-sign-slot]').forEach((el) => {
            el.onclick = () => {
              if (Date.now() < suppressSignClickUntil) return;
              const slotKey = el.dataset.signSlot;
              const fIdx = Number(el.dataset.signFormIdx || 0);
              const label = el.dataset.signLabel || slotKey;
              openDirectSignModal(tabId, fIdx, slotKey, label, () => {
                renderFormTabWorkspace(tabId);
                if (typeof onAfterSign === 'function') onAfterSign();
              });
            };
          });
        }
      }
    });
  }

  function openFullA4ViewerModal(tabId) {
    const ed = ensureEditor(tabId);
    const sig = state.currentUser ? state.currentUser.signature : '';
    const html = TPL.renderDocumentPagesHtml(
      tabId,
      ed.forms,
      ed.layoutMode,
      sig,
      ed.hasAttachments ? ed.attachments : [],
      ed.singleAttHalf,
      true
    );
    openScaledA4Modal({
      title: '✍️ Xem và Ký — Chạm ô trống dưới chức vụ để ký tay',
      htmlPages: html,
      tabId,
      interactive: true,
      onAfterSign: () => openFullA4ViewerModal(tabId)
    });
  }

  // ==================== ACTIVE TAB RENDERER ====================
  function cleanupPreviewObserver() {
    if (state.previewResizeObserver) {
      try { state.previewResizeObserver.disconnect(); } catch (_) {}
      state.previewResizeObserver = null;
    }
  }

  function renderActiveTab() {
    cleanupPreviewObserver();
    const fab = document.getElementById('mobilePreviewFab');
    if (state.activeTab === 'tab5') {
      document.body.classList.remove('split-locked-view');
      fab.classList.add('hidden');
      renderTab5Workspace();
    } else if (state.activeTab === 'tab6') {
      document.body.classList.add('split-locked-view');
      fab.textContent = '👁 Xem biểu mẫu';
      fab.classList.remove('hidden');
      if (EXT && typeof EXT.renderWorkspace === 'function') {
        EXT.renderWorkspace(document.getElementById('mainWorkspace'));
      }
    } else {
      document.body.classList.add('split-locked-view');
      fab.textContent = '✍️ Xem và Ký';
      fab.classList.remove('hidden');
      renderFormTabWorkspace(state.activeTab);
    }
  }

  function scrollPreviewToForm(formIdx) {
    requestAnimationFrame(() => {
      const box = document.getElementById('liveA4PreviewBox');
      if (!box) return;
      const target = box.querySelector(`[data-preview-form-idx="${formIdx}"]`);
      if (!target) return;
      const boxRect = box.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const offsetTop = (targetRect.top - boxRect.top) + box.scrollTop - 12;
      box.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
    });
  }

  // ==================== V3.7: ĐA BẢNG CHI TIẾT (BẢNG 1, 2, 3, 4...) + ICON TRONG Ô LÝ DO + TỰ MỞ RỘNG Ô + LỰA CHỌN SAU LƯU/XUẤT ====================
  function buildExportFileBaseName(tabId) {
    const tabMeta = CFG.TABS.find((t) => t.id === tabId);
    const tabName = (tabMeta && tabMeta.name) ? tabMeta.name : 'Hồ sơ quyết toán';
    const today = U.getTodayParts();
    return `${tabName} ${today.day}.${today.month}.${today.year}`;
  }

  function autoResizeTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(76, el.scrollHeight + 2)}px`;
  }

  function applyFormattedNumberKeepingCaret(el, rawValue, allowNegative = false) {
    const prevSel = typeof el.selectionStart === 'number' ? el.selectionStart : rawValue.length;
    const rawStr = String(rawValue || '');
    const isNeg = allowNegative && rawStr.trim().startsWith('-');
    const leftSlice = rawStr.slice(0, prevSel);
    const digitsBeforeCaret = (leftSlice.match(/\d/g) || []).length;
    const hadMinusBeforeCaret = isNeg && leftSlice.includes('-');

    const digits = rawStr.replace(/[^\d]/g, '');
    const storedVal = isNeg ? (digits ? `-${digits}` : '-') : digits;
    const formatted = storedVal === '-' ? '-' : U.formatNumberVN(storedVal);

    if (el.value !== formatted) {
      el.value = formatted;
      let newPos = 0;
      let seenDigits = 0;
      if (hadMinusBeforeCaret && formatted.startsWith('-')) newPos = 1;
      for (let i = 0; i < formatted.length; i++) {
        if (seenDigits >= digitsBeforeCaret) break;
        if (/\d/.test(formatted[i])) seenDigits++;
        newPos = i + 1;
      }
      try { el.setSelectionRange(newPos, newPos); } catch (_) {}
    }
    return storedVal;
  }

  function ensureFormReasonTables(form) {
    if (!form) return [];
    if (!Array.isArray(form.reasonTables)) {
      if (form.reasonTable && U.isReasonTableActive(form.reasonTable)) {
        form.reasonTables = [{
          id: U.generateId('rtbl'),
          num: 1,
          columns: Array.isArray(form.reasonTable.columns) && form.reasonTable.columns.length >= 3
            ? [...form.reasonTable.columns]
            : ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'],
          rows: JSON.parse(JSON.stringify(form.reasonTable.rows || [])),
          autoFillAmount: form.reasonTable.autoFillAmount !== false
        }];
      } else {
        form.reasonTables = [];
      }
    }
    form.reasonTables.forEach((t, idx) => {
      if (!t.id) t.id = U.generateId('rtbl');
      if (!t.num) t.num = idx + 1;
      if (!Array.isArray(t.columns) || t.columns.length < 3) {
        t.columns = ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'];
      }
      if (!Array.isArray(t.rows)) t.rows = [];
      if (t.autoFillAmount === undefined) t.autoFillAmount = true;
    });
    // Giữ đồng bộ legacy form.reasonTable với Bảng 1 để tương thích ngược
    form.reasonTable = form.reasonTables[0] || { columns: ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'], rows: [], autoFillAmount: true };
    return form.reasonTables;
  }

  function getNextReasonTableNum(form) {
    const list = ensureFormReasonTables(form);
    if (!list.length) return 1;
    return list.reduce((mx, t) => Math.max(mx, Number(t.num) || 0), 0) + 1;
  }

  function insertTableMarkerIntoReason(form, tblNum, insertAtPos = null) {
    const marker = U.makeReasonTableMarker(tblNum);
    const cur = String(form.reason || '');
    const existsRx = new RegExp(`(?:📊\\s*)?\\[Bảng\\s*${tblNum}\\]`, 'i');
    if (existsRx.test(cur)) {
      return cur.length;
    }

    let pos = (typeof insertAtPos === 'number' && insertAtPos >= 0 && insertAtPos <= cur.length)
      ? insertAtPos
      : cur.length;
    const insideExisting = findTableMarkerAtCursor(cur, pos);
    if (insideExisting) {
      pos = insideExisting.end;
    }
    const before = cur.slice(0, pos);
    const after = cur.slice(pos);

    const prefix = before.length === 0 ? '' : (before.endsWith('\n') ? '' : '\n');
    const suffix = after.startsWith('\n') ? '' : '\n';

    const nextText = `${before}${prefix}${marker}${suffix}${after}`;
    form.reason = nextText;
    // Đặt con trỏ ngay dòng mới phía dưới icon bảng để người dùng nhập tiếp nội dung bên dưới bảng!
    return (before + prefix + marker + '\n').length;
  }

  function removeTableMarkerFromReason(form, tblNum) {
    const rx = new RegExp(`\\n?(?:📊\\s*)?\\[Bảng\\s*${tblNum}\\]\\n?`, 'gi');
    const cur = String(form.reason || '');
    form.reason = cur.replace(rx, (m, offset) => {
      // Nếu nằm giữa 2 đoạn chữ thì giữ lại 1 dấu xuống dòng
      if (offset > 0 && offset + m.length < cur.length) return '\n';
      return '';
    }).replace(/\n{3,}/g, '\n\n');
  }

  function findTableMarkerAtCursor(text, cursorPos) {
    const str = String(text || '');
    const rx = /(?:📊\s*)?\[Bảng\s*(\d+)\]/gi;
    let m;
    while ((m = rx.exec(str)) !== null) {
      const start = m.index;
      const end = rx.lastIndex;
      if (cursorPos >= start && cursorPos <= end) {
        return { num: Number(m[1]), start, end, token: m[0] };
      }
    }
    return null;
  }

  function syncReasonTableAmountToForm(tabId, form) {
    const activeTables = U.getActiveReasonTables(form);
    if (!activeTables.length) return;
    const autoTables = activeTables.filter((t) => t.autoFillAmount !== false);
    if (!autoTables.length) return;
    const total = U.computeAllReasonTablesTotal(form, true);
    if (total > 0) {
      form.amount = String(total);
      const amtInp = document.getElementById('f_amount');
      if (amtInp) amtInp.value = U.formatNumberVN(form.amount);
      const wordsEl = document.getElementById('f_amountWords');
      if (wordsEl) wordsEl.textContent = U.numberToVietnameseWords(form.amount, form.currency) || '';
    }
  }

  function renderReasonTableSummaryHtml(form) {
    const tables = U.getActiveReasonTables(form);
    if (!tables.length) return '';
    const grandTotal = U.computeAllReasonTablesTotal(form, false);
    const nextNum = getNextReasonTableNum(form);
    return `
      <div class="reason-tables-dock">
        <div class="reason-tables-dock-top">
          <span>📊 <strong>Đã tạo ${tables.length} bảng</strong> • Tổng: <strong style="color:var(--primary);">${U.formatNumberVN(grandTotal)} ${U.escapeHtml(form.currency || 'VNĐ')}</strong></span>
          <div style="display:inline-flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs btn-glass" id="rtJumpBelowBtn" title="Đặt con trỏ xuống dòng bên dưới bảng để nhập thêm chữ">↵ Nhập dưới bảng</button>
            <button type="button" class="btn btn-xs btn-primary" id="rtAddAnotherTblBtn">➕ Tạo bảng ${nextNum}</button>
          </div>
        </div>
        <div class="reason-tables-chip-list">
          ${tables.map((t) => {
            const rowCnt = (t.rows || []).filter((r) => Array.isArray(r) && r.some((cell, ci) => ci > 0 && String(cell || '').trim() !== '')).length;
            const subTot = U.computeReasonTableTotal(t);
            return `
              <div class="reason-tbl-chip" data-open-rtbl-id="${U.escapeHtml(t.id)}" title="Bấm để mở chỉnh sửa Bảng ${t.num}">
                <span>📊 Bảng ${t.num}</span>
                <span class="field-hint">(${rowCnt} dòng)</span>
                <span class="reason-tbl-chip-sum">${U.formatNumberVN(subTot)}đ</span>
                <button type="button" class="reason-tbl-chip-del" data-del-rtbl-id="${U.escapeHtml(t.id)}" title="Xoá Bảng ${t.num}">&times;</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function openReasonTableModal(tabId, targetTableId = null, options = {}) {
    const ed = ensureEditor(tabId);
    const form = ed.forms[ed.activeFormIdx] || ed.forms[0];
    const tables = ensureFormReasonTables(form);
    const isCreatingNew = !targetTableId || !!options.isNew;
    const insertAtPos = typeof options.insertAtPos === 'number' ? options.insertAtPos : null;

    let tbl = !isCreatingNew ? tables.find((t) => t.id === targetTableId) : null;
    if (!tbl) {
      tbl = {
        id: U.generateId('rtbl'),
        num: getNextReasonTableNum(form),
        columns: ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'],
        rows: [['', '', '', '']],
        autoFillAmount: true
      };
      tables.push(tbl);
      form.reasonTable = tables[0];
    }
    if (tbl.rows.length === 0) {
      tbl.rows.push(tbl.columns.map(() => ''));
    }

    let autoSaveIntervalId = null;
    let deletedExplicitly = false;
    let savedExplicitly = false;
    let targetCaretAfterClose = null;

    const commitAllReasonTableFormulas = () => {
      const cols = tbl.columns || [];
      const costIdx = U.getReasonTableCostColIndex(cols);
      const tblCtx = { rows: tbl.rows, costColIdx: costIdx };
      (tbl.rows || []).forEach((row) => {
        if (!Array.isArray(row)) return;
        for (let ci = 1; ci < cols.length; ci++) {
          const val = String(row[ci] || '');
          if (!val.includes('=')) continue;
          const res = U.evaluateFormulasInText(val, { isCurrency: ci === costIdx, tableContext: tblCtx });
          if (res.changed) {
            row[ci] = ci === costIdx ? String(res.text).replace(/[^\d-]/g, '') : res.text;
          }
        }
      });
    };

    const persistReasonTableDraft = (isManual = false) => {
      if (deletedExplicitly) return;
      if (isManual) commitAllReasonTableFormulas();
      if (U.isReasonTableActive(tbl)) {
        const caretPos = insertTableMarkerIntoReason(form, tbl.num, insertAtPos);
        if (targetCaretAfterClose === null) targetCaretAfterClose = caretPos;
      }
      form.reasonTable = tables[0] || { columns: ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'], rows: [], autoFillAmount: true };
      syncReasonTableAmountToForm(tabId, form);
      refreshLiveA4Preview(tabId);
      const sumHost = document.getElementById('reasonTableSummaryHost');
      if (sumHost) {
        sumHost.innerHTML = renderReasonTableSummaryHtml(form);
        bindReasonTableSummaryEvents(tabId, form);
      }
      const badgeEl = document.getElementById('reasonTblAutoSaveBadge');
      if (badgeEl) {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        badgeEl.textContent = `${isManual ? `✔ Đã lưu Bảng ${tbl.num}` : '✓ Tự lưu'} lúc ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      }
    };

    function renderTableEditorInner() {
      const cols = tbl.columns;
      const costIdx = U.getReasonTableCostColIndex(cols);
      const total = U.computeReasonTableTotal(tbl);
      const totalStr = U.formatNumberVN(total) || '0';

      let footerCells = '';
      if (costIdx >= 1) {
        footerCells += `<td colspan="${costIdx}" class="ta-center">Tổng cộng</td>`;
        footerCells += `<td class="ta-center" id="reasonTblTotalCell">${U.escapeHtml(totalStr)}</td>`;
        for (let c = costIdx + 1; c < cols.length; c++) {
          footerCells += `<td></td>`;
        }
        footerCells += `<td></td>`;
      } else {
        footerCells += `<td colspan="${cols.length + 1}" class="ta-center" id="reasonTblTotalCell">Tổng cộng: ${U.escapeHtml(totalStr)}</td>`;
      }

      return `
        <div class="reason-tbl-toolbar">
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <button type="button" class="btn btn-xs btn-primary" id="rtAddRowBtn">+ Thêm hàng</button>
            <button type="button" class="btn btn-xs btn-glass" id="rtAddColBtn">+ Thêm cột</button>
            <button type="button" class="btn btn-xs btn-glass" id="rtDelColBtn">- Xoá cột cuối</button>
          </div>
          <span class="reason-tbl-autosave-pill" id="reasonTblAutoSaveBadge">💾 Tự động lưu mỗi 10 giây</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding:7px 11px;border-radius:12px;background:rgba(37,99,235,0.06);border:1px solid var(--input-border);">
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;cursor:pointer;">
            <span class="ios-switch" style="width:40px;height:22px;">
              <input type="checkbox" id="rtAutoFillCb" ${tbl.autoFillAmount ? 'checked' : ''} />
              <span class="ios-slider"></span>
            </span>
            <span>Cộng Tổng Bảng ${tbl.num} vào mục 4. Số tiền (Bằng số)</span>
          </label>
          <span class="field-hint">Sau khi lưu sẽ hiện icon <strong>📊[Bảng ${tbl.num}]</strong> trong ô Lý do</span>
        </div>

        <div class="rt-formula-banner" id="rtFormulaBar">
          <span>🧮 <strong>Công thức Excel:</strong> Gõ <code>=100+50</code>, <code>=400-(10+20+10)</code>, <code>=250.000*4</code>, <code>=SUM(C1:C3)</code>, <code>=AVERAGE(...)</code>, <code>=ROUND(...)</code> rồi nhấn <strong>Enter</strong> hoặc rời ô.</span>
        </div>

        <div class="sched-table-wrap">
          <table class="sched-edit-table" style="min-width:640px;">
            <thead>
              <tr>
                ${cols.map((colTitle, ci) => `
                  <th style="${ci === 0 ? 'width:54px;' : (ci === costIdx ? 'width:155px;' : '')}">
                    <div class="rt-col-letter">${U.excelIndexToColName(ci)}</div>
                    <input class="sched-cell-input center" style="font-weight:800;" data-rt-head="${ci}" value="${U.escapeHtml(colTitle)}" title="Bấm để sửa tiêu đề cột" />
                  </th>
                `).join('')}
                <th style="width:52px;">Xoá</th>
              </tr>
            </thead>
            <tbody>
              ${tbl.rows.map((row, ri) => `
                <tr>
                  ${cols.map((_, ci) => {
                    const isCenter = (ci === 0 || ci === costIdx);
                    const rawVal = ci === 0 ? String(ri + 1) : (row[ci] || '');
                    const isRawFormula = String(rawVal).trim().startsWith('=');
                    const displayVal = (ci === costIdx && rawVal && !isRawFormula) ? U.formatNumberVN(rawVal) : rawVal;
                    if (ci === 0) {
                      return `<td class="ta-center"><strong>${ri + 1}</strong></td>`;
                    }
                    if (ci === costIdx) {
                      return `<td><input class="sched-cell-input center ${isRawFormula ? 'formula-cell-editing' : ''}" type="text" style="font-weight:700;" data-rt-r="${ri}" data-rt-c="${ci}" placeholder="0 hoặc =100+50" value="${U.escapeHtml(displayVal)}" /></td>`;
                    }
                    return `<td><textarea class="reason-tbl-textarea ${isCenter ? 'align-center' : 'align-justify'} ${isRawFormula ? 'formula-cell-editing' : ''}" rows="2" data-rt-r="${ri}" data-rt-c="${ci}" placeholder="Nhập nội dung hoặc =công thức...">${U.escapeHtml(displayVal)}</textarea></td>`;
                  }).join('')}
                  <td class="ta-center">
                    <button type="button" class="btn btn-xs btn-danger" data-rt-del-row="${ri}" title="Xoá hàng này">✕</button>
                  </td>
                </tr>
              `).join('')}
              <tr class="reason-tbl-footer-row">${footerCells}</tr>
            </tbody>
          </table>
        </div>
      `;
    }

    openModal({
      title: `📊 Bảng ${tbl.num} — Chi tiết (${tabId === 'tab4' ? 'Lý do tạm ứng' : (tabId === 'tab3' ? 'Lý do đi công tác' : 'Lý do thanh toán')})`,
      size: 'modal-lg',
      bodyHtml: `<div id="reasonTblModalWrap">${renderTableEditorInner()}</div>`,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-danger" id="rtClearAllBtn">🗑 Xoá Bảng ${tbl.num}</button>
        <button type="button" class="btn btn-sm btn-glass" data-close-modal>Đóng</button>
        <button type="button" class="btn btn-sm btn-primary" id="rtSaveBtn">💾 Lưu Bảng ${tbl.num}</button>
      `,
      onBeforeClose: () => {
        if (autoSaveIntervalId) {
          clearInterval(autoSaveIntervalId);
          autoSaveIntervalId = null;
        }
        if (deletedExplicitly) return;
        if (!savedExplicitly) {
          commitAllReasonTableFormulas();
          if (!U.isReasonTableActive(tbl)) {
            // Nếu bảng mới tạo mà người dùng chưa nhập gì -> dọn bỏ tránh để lại bảng rỗng
            const idx = tables.findIndex((t) => t.id === tbl.id);
            if (idx >= 0) tables.splice(idx, 1);
            removeTableMarkerFromReason(form, tbl.num);
          } else {
            persistReasonTableDraft(false);
          }
        }
        renderFormTabWorkspace(tabId);
        if (targetCaretAfterClose !== null) {
          state.suppressReasonSuggestUntil = Date.now() + 450;
          requestAnimationFrame(() => {
            const ta = document.getElementById('f_reason');
            if (ta) {
              ta.focus();
              const safePos = Math.min(targetCaretAfterClose, ta.value.length);
              ta.setSelectionRange(safePos, safePos);
              autoResizeTextarea(ta);
              closeReasonSuggestDropdown(true);
            }
          });
        }
      },
      onMount: (root) => {
        autoSaveIntervalId = setInterval(() => {
          persistReasonTableDraft(false);
        }, 10000);

        const wrap = root.querySelector('#reasonTblModalWrap');

        function updateTotalLive() {
          const tot = U.computeReasonTableTotal(tbl);
          const totCell = wrap.querySelector('#reasonTblTotalCell');
          const costIdx = U.getReasonTableCostColIndex(tbl.columns);
          if (totCell) {
            totCell.textContent = costIdx >= 1
              ? (U.formatNumberVN(tot) || '0')
              : `Tổng cộng: ${U.formatNumberVN(tot) || '0'}`;
          }
          syncReasonTableAmountToForm(tabId, form);
        }

        function bindInner() {
          const afCb = wrap.querySelector('#rtAutoFillCb');
          if (afCb) {
            afCb.onchange = () => {
              tbl.autoFillAmount = afCb.checked;
              persistReasonTableDraft(false);
            };
          }

          wrap.querySelectorAll('[data-rt-head]').forEach((inp) => {
            inp.oninput = () => {
              tbl.columns[Number(inp.dataset.rtHead)] = inp.value;
              updateTotalLive();
            };
          });

          const costIdx = U.getReasonTableCostColIndex(tbl.columns);
          const defaultFormulaHintHtml = '<span>🧮 <strong>Công thức Excel:</strong> Gõ <code>=100+50</code>, <code>=400-(10+20+10)</code>, <code>=250.000*4</code>, <code>=SUM(C1:C3)</code>, <code>=AVERAGE(...)</code>, <code>=ROUND(...)</code> rồi nhấn <strong>Enter</strong> hoặc rời ô.</span>';

          function setRtFormulaBar(stateCls, html, onQuickApply = null) {
            const bar = wrap.querySelector('#rtFormulaBar');
            if (!bar) return;
            bar.className = `rt-formula-banner ${stateCls || ''}`;
            bar.innerHTML = html;
            if (onQuickApply) {
              const applyBtn = bar.querySelector('#rtQuickEvalBtn');
              if (applyBtn) {
                applyBtn.onmousedown = (ev) => ev.preventDefault();
                applyBtn.onclick = onQuickApply;
              }
            }
          }

          wrap.querySelectorAll('[data-rt-r]').forEach((el) => {
            const ri = Number(el.dataset.rtR);
            const ci = Number(el.dataset.rtC);
            const cellCoord = `${U.excelIndexToColName(ci)}${ri + 1}`;

            const commitCellFormula = () => {
              if (!tbl.rows[ri]) tbl.rows[ri] = tbl.columns.map(() => '');
              const curVal = el.value;
              const tblCtx = { rows: tbl.rows, costColIdx: costIdx };

              if (ci === costIdx) {
                if (curVal.trim().startsWith('=')) {
                  const res = U.evaluateExcelFormula(curVal.trim(), tblCtx);
                  if (res.ok) {
                    const rounded = Math.round(res.value);
                    const formatted = U.formatFormulaNumber(rounded, true);
                    tbl.rows[ri][ci] = String(rounded);
                    el.value = formatted;
                    el.classList.remove('formula-cell-editing');
                    updateTotalLive();
                    setRtFormulaBar('', `<span>✅ Ô <strong>${cellCoord}</strong>: <span class="formula-hint-expr">${U.escapeHtml(curVal.trim())}</span> → <span class="formula-hint-res">${U.escapeHtml(formatted)}</span></span>`);
                    return true;
                  }
                  setRtFormulaBar('is-error', `<span>⚠️ Lỗi công thức tại ô <strong>${cellCoord}</strong>: ${U.escapeHtml(res.error || 'Chưa hợp lệ')}</span>`);
                  return false;
                }
                const isNeg = curVal.trim().startsWith('-');
                const digits = curVal.replace(/[^\d]/g, '');
                const signed = (isNeg && digits) ? `-${digits}` : digits;
                tbl.rows[ri][ci] = signed;
                el.value = U.formatNumberVN(signed);
                el.classList.remove('formula-cell-editing');
                updateTotalLive();
                return false;
              } else {
                if (curVal.includes('=')) {
                  const res = U.evaluateFormulasInText(curVal, { isCurrency: false, tableContext: tblCtx });
                  if (res.changed) {
                    tbl.rows[ri][ci] = res.text;
                    el.value = res.text;
                    el.classList.remove('formula-cell-editing');
                    updateTotalLive();
                    const lastM = res.matches[res.matches.length - 1];
                    setRtFormulaBar('', `<span>✅ Ô <strong>${cellCoord}</strong>: <span class="formula-hint-expr">${U.escapeHtml(lastM.raw)}</span> → <span class="formula-hint-res">${U.escapeHtml(lastM.result)}</span></span>`);
                    return true;
                  }
                }
                el.classList.remove('formula-cell-editing');
                return false;
              }
            };

            el.oninput = () => {
              if (!tbl.rows[ri]) tbl.rows[ri] = tbl.columns.map(() => '');
              const raw = el.value;
              const tblCtx = { rows: tbl.rows, costColIdx: costIdx };

              if (ci === costIdx) {
                if (raw.trim().startsWith('=')) {
                  tbl.rows[ri][ci] = raw;
                  el.classList.add('formula-cell-editing');
                  const res = U.evaluateExcelFormula(raw.trim(), tblCtx);
                  if (res.ok) {
                    const fmt = U.formatFormulaNumber(res.value, true);
                    setRtFormulaBar(
                      'is-active',
                      `<span>🧮 Ô <strong>${cellCoord}</strong>: <span class="formula-hint-expr">${U.escapeHtml(raw.trim())}</span> = <span class="formula-hint-res">${U.escapeHtml(fmt)}</span></span><button type="button" class="btn btn-xs btn-success" id="rtQuickEvalBtn">⚡ Tính ngay (Enter)</button>`,
                      () => commitCellFormula()
                    );
                  } else {
                    setRtFormulaBar('is-active', `<span>🧮 Đang nhập công thức ô <strong>${cellCoord}</strong>: <span class="formula-hint-expr">${U.escapeHtml(raw.trim())}</span></span>`);
                  }
                  updateTotalLive();
                  return;
                }
                el.classList.remove('formula-cell-editing');
                const storedVal = applyFormattedNumberKeepingCaret(el, raw, true);
                tbl.rows[ri][ci] = storedVal === '-' ? '' : storedVal;
                updateTotalLive();
                setRtFormulaBar('', defaultFormulaHintHtml);
              } else {
                tbl.rows[ri][ci] = raw;
                if (raw.includes('=')) {
                  const res = U.evaluateFormulasInText(raw, { isCurrency: false, tableContext: tblCtx });
                  if (res.changed && res.matches.length > 0) {
                    el.classList.add('formula-cell-editing');
                    const m = res.matches[res.matches.length - 1];
                    setRtFormulaBar(
                      'is-active',
                      `<span>🧮 Ô <strong>${cellCoord}</strong>: <span class="formula-hint-expr">${U.escapeHtml(m.raw)}</span> = <span class="formula-hint-res">${U.escapeHtml(m.result)}</span></span><button type="button" class="btn btn-xs btn-success" id="rtQuickEvalBtn">⚡ Tính ngay (Enter)</button>`,
                      () => commitCellFormula()
                    );
                  } else if (raw.trim().startsWith('=')) {
                    el.classList.add('formula-cell-editing');
                    setRtFormulaBar('is-active', `<span>🧮 Đang nhập công thức ô <strong>${cellCoord}</strong>...</span>`);
                  }
                } else {
                  el.classList.remove('formula-cell-editing');
                }
                updateTotalLive();
              }
            };

            el.onkeydown = (e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                const tblCtx = { rows: tbl.rows, costColIdx: costIdx };
                const hasFormula = ci === costIdx
                  ? el.value.trim().startsWith('=')
                  : U.evaluateFormulasInText(el.value, { isCurrency: false, tableContext: tblCtx }).changed;
                if (hasFormula) {
                  e.preventDefault();
                  commitCellFormula();
                }
              }
            };

            el.onblur = () => {
              if (el.value.includes('=')) commitCellFormula();
            };
          });

          wrap.querySelector('#rtAddRowBtn').onclick = () => {
            tbl.rows.push(tbl.columns.map(() => ''));
            wrap.innerHTML = renderTableEditorInner();
            bindInner();
            persistReasonTableDraft(false);
          };

          wrap.querySelector('#rtAddColBtn').onclick = () => {
            openIosPromptModal({
              title: '➕ Thêm cột mới',
              message: `Nhập tên tiêu đề cột mới cho Bảng ${tbl.num}:`,
              defaultValue: 'Cột mới',
              placeholder: 'VD: Số lượng, Đơn giá, Ghi chú...',
              confirmText: 'Thêm cột',
              onConfirm: (name) => {
                if (!name || !name.trim()) return;
                tbl.columns.push(name.trim());
                tbl.rows.forEach((r) => r.push(''));
                wrap.innerHTML = renderTableEditorInner();
                bindInner();
                persistReasonTableDraft(false);
              }
            });
          };

          wrap.querySelector('#rtDelColBtn').onclick = async () => {
            if (tbl.columns.length <= 3) return showToast('Cần giữ tối thiểu 3 cột (TT, Nội dung, Chi phí)!', 'error');
            const removedCol = tbl.columns[tbl.columns.length - 1];
            await playDeleteTrashAnimation(`Cột "${removedCol}"`, `Xoá cột cuối khỏi Bảng ${tbl.num}`);
            tbl.columns.pop();
            tbl.rows.forEach((r) => r.pop());
            wrap.innerHTML = renderTableEditorInner();
            bindInner();
            persistReasonTableDraft(false);
          };

          wrap.querySelectorAll('[data-rt-del-row]').forEach((btn) => {
            btn.onclick = async () => {
              const ri = Number(btn.dataset.rtDelRow);
              const rowLabel = (tbl.rows[ri] && tbl.rows[ri][1]) || `Hàng ${ri + 1}`;
              await playDeleteTrashAnimation(rowLabel, `Xoá hàng khỏi Bảng ${tbl.num}`);
              tbl.rows.splice(ri, 1);
              if (tbl.rows.length === 0) tbl.rows.push(tbl.columns.map(() => ''));
              wrap.innerHTML = renderTableEditorInner();
              bindInner();
              persistReasonTableDraft(false);
            };
          });
        }

        bindInner();

        root.querySelector('#rtSaveBtn').onclick = () => {
          savedExplicitly = true;
          commitAllReasonTableFormulas();
          if (!U.isReasonTableActive(tbl)) {
            const idx = tables.findIndex((t) => t.id === tbl.id);
            if (idx >= 0) tables.splice(idx, 1);
            removeTableMarkerFromReason(form, tbl.num);
            showToast(`Bảng ${tbl.num} chưa có nội dung nào`, 'info', 2000);
          } else {
            persistReasonTableDraft(true);
            showToast(`Đã lưu Bảng ${tbl.num} & chèn icon 📊[Bảng ${tbl.num}] vào ô Lý do!`, 'success', 2400);
          }
          closeModal();
        };

        root.querySelector('#rtClearAllBtn').onclick = async () => {
          deletedExplicitly = true;
          if (autoSaveIntervalId) { clearInterval(autoSaveIntervalId); autoSaveIntervalId = null; }
          closeModalImmediate();
          await playDeleteTrashAnimation(`Bảng ${tbl.num}`, 'Gỡ bảng khỏi biểu mẫu');
          const idx = tables.findIndex((t) => t.id === tbl.id);
          if (idx >= 0) tables.splice(idx, 1);
          removeTableMarkerFromReason(form, tbl.num);
          form.reasonTable = tables[0] || { columns: ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'], rows: [], autoFillAmount: true };
          syncReasonTableAmountToForm(tabId, form);
          renderFormTabWorkspace(tabId);
          showToast(`Đã xoá Bảng ${tbl.num} khỏi biểu mẫu`, 'success');
        };
      }
    });
  }

  function bindReasonTableSummaryEvents(tabId, form) {
    const host = document.getElementById('reasonTableSummaryHost');
    if (!host) return;
    const tables = ensureFormReasonTables(form);

    host.querySelectorAll('[data-open-rtbl-id]').forEach((chip) => {
      chip.onclick = (e) => {
        if (e.target.closest('[data-del-rtbl-id]')) return;
        openReasonTableModal(tabId, chip.dataset.openRtblId, { isNew: false });
      };
    });

    host.querySelectorAll('[data-del-rtbl-id]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const tid = btn.dataset.delRtblId;
        const target = tables.find((t) => t.id === tid);
        if (!target) return;
        showConfirmDelete(`Bạn có chắc muốn xoá Bảng ${target.num} khỏi biểu mẫu?`, async () => {
          const idx = tables.findIndex((t) => t.id === tid);
          if (idx >= 0) tables.splice(idx, 1);
          removeTableMarkerFromReason(form, target.num);
          form.reasonTable = tables[0] || { columns: ['TT', 'Nội dung', 'Chi phí', 'Ghi chú'], rows: [], autoFillAmount: true };
          syncReasonTableAmountToForm(tabId, form);
          renderFormTabWorkspace(tabId);
          showToast(`Đã xoá Bảng ${target.num}`, 'success');
        }, `Bảng ${target.num}`);
      };
    });

    const addAnotherBtn = host.querySelector('#rtAddAnotherTblBtn');
    if (addAnotherBtn) {
      addAnotherBtn.onclick = () => {
        const ta = document.getElementById('f_reason');
        const pos = ta ? ta.value.length : (form.reason || '').length;
        openReasonTableModal(tabId, null, { isNew: true, insertAtPos: pos });
      };
    }

    const jumpBtn = host.querySelector('#rtJumpBelowBtn');
    if (jumpBtn) {
      jumpBtn.onclick = () => {
        const ta = document.getElementById('f_reason');
        if (!ta) return;
        if (ta.value && !ta.value.endsWith('\n')) {
          ta.value += '\n';
          form.reason = ta.value;
        }
        ta.focus();
        const end = ta.value.length;
        ta.setSelectionRange(end, end);
        autoResizeTextarea(ta);
      };
    }
  }

  // ==================== V3.7: DÒNG LỰA CHỌN "GIỮ LẠI DỮ LIỆU ĐÃ XUẤT" / "XOÁ DỮ LIỆU NHẬP MỚI" ====================
  function renderPostExportChoiceHtml(tabId) {
    const info = state.postExportChoice[tabId];
    if (!info) return '';
    return `
      <div class="post-export-choice-bar" id="postExportChoiceBar">
        <div class="post-export-choice-title">✅ ${U.escapeHtml(info.label || 'Đã lưu / xuất dữ liệu thành công')}</div>
        <div class="post-export-choice-btns">
          <button type="button" class="btn btn-sm btn-primary" id="keepExportedDataBtn">📌 Giữ lại dữ liệu đã xuất</button>
          <button type="button" class="btn btn-sm btn-danger" id="clearForNewEntryBtn">🧹 Xoá dữ liệu nhập mới</button>
        </div>
      </div>
    `;
  }

  function bindPostExportChoiceEvents(tabId) {
    const host = document.getElementById('postActionChoiceHost');
    if (!host) return;
    const keepBtn = host.querySelector('#keepExportedDataBtn');
    if (keepBtn) {
      keepBtn.onclick = () => {
        state.postExportChoice[tabId] = null;
        host.innerHTML = '';
        showToast('📌 Đã giữ lại toàn bộ dữ liệu đã nhập!', 'info', 2000);
      };
    }
    const clearBtn = host.querySelector('#clearForNewEntryBtn');
    if (clearBtn) {
      clearBtn.onclick = async () => {
        state.postExportChoice[tabId] = null;
        if (tabId === 'tab5') {
          state.schedEditingHistoryId = null;
          state.schedRows = [];
          await saveScheduleDraft();
          renderTab5Workspace();
          showToast('🧹 Đã xoá hết dữ liệu Lịch công tác để nhập mới!', 'success', 2200);
          return;
        }
        state.editingRecordId[tabId] = null;
        state.editors[tabId] = {
          layoutMode: (state.editors[tabId] && state.editors[tabId].layoutMode) || 'two',
          forms: [createEmptyForm(tabId)],
          activeFormIdx: 0,
          hasAttachments: false,
          singleAttHalf: false,
          attachments: []
        };
        renderFormTabWorkspace(tabId, { scrollPreviewToActive: true });
        const lp = document.getElementById('splitLeftPane');
        if (lp) lp.scrollTo({ top: 0, behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('🧹 Đã xoá hết dữ liệu cũ — Sẵn sàng nhập phiếu mới!', 'success', 2400);
      };
    }
  }

  function showPostExportChoice(tabId, label) {
    state.postExportChoice[tabId] = { label, ts: Date.now() };
    const host = document.getElementById('postActionChoiceHost');
    if (host) {
      host.innerHTML = renderPostExportChoiceHtml(tabId);
      bindPostExportChoiceEvents(tabId);
      requestAnimationFrame(() => {
        try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      });
    }
  }

  // ==================== V3.3: TAB 2 LECTURER AUTO-DETECT BAR & PRESET HELPERS ====================
  function getEffectiveTab2LecturerName(form) {
    if (!form) return '';
    if (form.lecturerManual) return (form.lecturerName || '').trim();
    const detected = U.extractLecturerNameFromReason(form.reason || '');
    if (detected) {
      form.lecturerName = detected;
      return detected;
    }
    const cur = (form.lecturerName || '').trim();
    if (cur && U.normalizeText(cur) !== U.normalizeText(form.fullName || '')) {
      return cur;
    }
    return '';
  }

  function renderTab2LecturerDetectBarHtml(form) {
    const lecName = getEffectiveTab2LecturerName(form);
    const hasName = !!lecName;
    return `
      <div class="lecturer-detect-bar ${hasName ? 'has-name' : ''}">
        <div class="lecturer-detect-text">
          👨‍🏫 Giảng viên (trích sang Tab 5): ${hasName
            ? `<strong>${U.escapeHtml(lecName)}</strong>`
            : `<span class="field-hint">Tự nhận diện tên viết hoa trong Lý do (VD: Nguyễn Thành Trung, Cao Lâm...)</span>`}
        </div>
        <div class="lecturer-detect-actions">
          <button type="button" class="btn btn-xs btn-glass" id="editDetectedLecBtn" title="Sửa nhanh tên giảng viên">✏️ Sửa</button>
          ${form.lecturerManual ? `<button type="button" class="btn btn-xs btn-glass" id="resetAutoLecBtn" title="Tự nhận diện lại từ Lý do">↻ Tự nhận</button>` : ''}
        </div>
      </div>
    `;
  }

  function bindTab2LecturerDetectEvents(tabId, form) {
    const host = document.getElementById('tab2LecturerDetectHost');
    if (!host) return;
    const editBtn = host.querySelector('#editDetectedLecBtn');
    if (editBtn) {
      editBtn.onclick = () => {
        const cur = getEffectiveTab2LecturerName(form);
        openIosPromptModal({
          title: '👨‍🏫 Sửa tên giảng viên',
          message: 'Nhập tên giảng viên trích sang Lịch công tác (Tab 5):',
          defaultValue: cur,
          placeholder: 'VD: Nguyễn Thành Trung',
          confirmText: 'Áp dụng',
          onConfirm: (edited) => {
            form.lecturerName = String(edited || '').trim();
            form.lecturerManual = !!form.lecturerName;
            host.innerHTML = renderTab2LecturerDetectBarHtml(form);
            bindTab2LecturerDetectEvents(tabId, form);
          }
        });
      };
    }
    const resetBtn = host.querySelector('#resetAutoLecBtn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        form.lecturerManual = false;
        form.lecturerName = U.extractLecturerNameFromReason(form.reason || '');
        host.innerHTML = renderTab2LecturerDetectBarHtml(form);
        bindTab2LecturerDetectEvents(tabId, form);
      };
    }
  }

  async function savePresetItem(key, rawVal, label) {
    const val = String(rawVal || '').trim();
    if (!val) {
      showToast(`Vui lòng nhập ${label} trước khi lưu`, 'error');
      return false;
    }
    if (!Array.isArray(state.presets[key])) state.presets[key] = [];
    if (!state.presets.addedAt) state.presets.addedAt = {};
    if (!state.presets.deletedPresets) state.presets.deletedPresets = {};

    const now = Date.now();
    state.presets.addedAt[`${key}:${val}`] = now;
    delete state.presets.deletedPresets[`${key}:${val}`];

    // Đưa lên đầu danh sách (không trùng lặp)
    state.presets[key] = [val, ...state.presets[key].filter((x) => String(x).trim() !== val)];

    await persistAll(true);
    updatePresetCountBadges();
    triggerImmediateSyncUp();
    showToast(`Đã lưu ${label} vào danh sách (${state.presets[key].length})!`, 'success', 2200);
    return true;
  }

  async function deletePresetItem(key, val) {
    if (!Array.isArray(state.presets[key])) state.presets[key] = [];
    if (!state.presets.deletedPresets) state.presets.deletedPresets = {};
    state.presets[key] = state.presets[key].filter((i) => i !== val);
    state.presets.deletedPresets[`${key}:${val}`] = Date.now();
    if (key === 'names' && state.presets.defaultName === val) {
      state.presets.defaultName = '';
    }
    await persistAll(true);
    updatePresetCountBadges();
    triggerImmediateSyncUp();
  }

  function updatePresetCountBadges() {
    const map = [
      ['nameListCountBadge', (state.presets.names || []).length],
      ['destListCountBadge', (state.presets.destinations || []).length],
      ['reasonListCountBadge', (state.presets.reasons || []).length]
    ];
    map.forEach(([id, cnt]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = String(cnt);
      el.classList.toggle('hidden', cnt === 0);
    });
  }


  // ==================== V3.5: TỰ LƯU & TỰ BẬT BẢNG GỢI Ý LÝ DO TÁCH RIÊNG THEO TỪNG TAB ====================
  function ensureTabReasonsList(tabId) {
    if (!state.presets.reasonsByTab || typeof state.presets.reasonsByTab !== 'object') {
      state.presets.reasonsByTab = { tab1: [], tab2: [], tab3: [], tab4: [] };
    }
    if (!Array.isArray(state.presets.reasonsByTab[tabId])) {
      state.presets.reasonsByTab[tabId] = [];
    }
    return state.presets.reasonsByTab[tabId];
  }

  function getTabSavedReasons(tabId) {
    const savedList = ensureTabReasonsList(tabId);
    const delMap = (state.presets && state.presets.deletedPresets) || {};
    const addMap = (state.presets && state.presets.addedAt) || {};
    const seen = new Set();
    const out = [];

    const pushIfValid = (raw) => {
      const s = String(raw || '').trim();
      if (s.length < 3 || seen.has(s)) return;
      const k = `reasons_${tabId}:${s}`;
      const delTs = Number(delMap[k]) || 0;
      const addTs = Number(addMap[k]) || 0;
      if (delTs && delTs >= addTs) return;
      seen.add(s);
      out.push(s);
    };

    savedList.forEach(pushIfValid);
    if (tabId === 'tab3') (state.presets.reasons || []).forEach(pushIfValid);
    // Bổ sung thêm các lý do đã từng nhập trong Lịch sử đúng Tab đó
    getUserVisibleRecords(tabId).forEach((rec) => {
      (rec.forms || []).forEach((f) => pushIfValid(f.reason));
    });
    return out;
  }

  async function autoRememberTabReason(tabId, rawVal, silent = true) {
    const val = U.stripReasonTableMarkers(rawVal).trim();
    if (val.length < 5) return false;
    const list = ensureTabReasonsList(tabId);
    if (!state.presets.addedAt) state.presets.addedAt = {};
    if (!state.presets.deletedPresets) state.presets.deletedPresets = {};

    const key = `reasons_${tabId}:${val}`;
    const alreadyTop = list[0] === val;
    state.presets.addedAt[key] = Date.now();
    delete state.presets.deletedPresets[key];

    state.presets.reasonsByTab[tabId] = [val, ...list.filter((x) => String(x).trim() !== val)].slice(0, 60);
    if (tabId === 'tab3') {
      state.presets.addedAt[`reasons:${val}`] = Date.now();
      delete state.presets.deletedPresets[`reasons:${val}`];
      state.presets.reasons = [val, ...(state.presets.reasons || []).filter((x) => String(x).trim() !== val)].slice(0, 60);
    }
    if (!alreadyTop || !silent) {
      await persistAll(true);
      updatePresetCountBadges();
      if (!silent) {
        triggerImmediateSyncUp();
        showToast(`Đã lưu lý do vào danh sách (${state.presets.reasonsByTab[tabId].length})!`, 'success', 2000);
      }
    }
    return true;
  }

  async function deleteTabReasonSuggestion(tabId, val) {
    ensureTabReasonsList(tabId);
    if (!state.presets.deletedPresets) state.presets.deletedPresets = {};
    state.presets.reasonsByTab[tabId] = state.presets.reasonsByTab[tabId].filter((x) => x !== val);
    state.presets.deletedPresets[`reasons_${tabId}:${val}`] = Date.now();
    if (tabId === 'tab3') {
      state.presets.reasons = (state.presets.reasons || []).filter((x) => x !== val);
      state.presets.deletedPresets[`reasons:${val}`] = Date.now();
    }
    await persistAll(true);
    updatePresetCountBadges();
    triggerImmediateSyncUp();
  }

  function closeReasonSuggestDropdown(immediate = false) {
    const host = document.getElementById('reasonSuggestHost');
    if (!host) return;
    const dd = host.querySelector('.reason-suggest-dropdown');
    if (!dd || immediate) {
      host.innerHTML = '';
      return;
    }
    dd.classList.add('is-closing');
    setTimeout(() => {
      if (host.contains(dd)) host.innerHTML = '';
    }, 160);
  }

  function renderReasonSuggestDropdown(tabId, form, filterText = '') {
    const host = document.getElementById('reasonSuggestHost');
    if (!host) return;
    const allItems = getTabSavedReasons(tabId);
    const nq = U.normalizeText(filterText || '').trim();
    const filtered = allItems.filter((it) => !nq || U.normalizeText(it).includes(nq));

    if (allItems.length === 0 || (nq && filtered.length === 0)) {
      host.innerHTML = '';
      return;
    }

    const tabLabelMap = {
      tab1: 'Lý do chi phí đi lớp đã nhập',
      tab2: 'Lý do giảng viên phí đã nhập',
      tab3: 'Lý do đi công tác đã nhập',
      tab4: 'Lý do tạm ứng đã nhập'
    };

    host.innerHTML = `
      <div class="reason-suggest-dropdown" id="reasonSuggestDropdown">
        <div class="reason-suggest-head">
          <span>💡 ${U.escapeHtml(tabLabelMap[tabId] || 'Lý do đã nhập')} (${filtered.length})</span>
          <button type="button" class="btn btn-xs btn-glass" id="closeReasonSuggestBtn" style="padding:2px 7px;font-size:11px;">✕ Đóng</button>
        </div>
        <div class="reason-suggest-list">
          ${filtered.slice(0, 25).map((item) => `
            <div class="reason-suggest-item" data-suggest-reason="${U.escapeHtml(item)}">
              <span class="reason-suggest-text">${U.escapeHtml(item)}</span>
              <button type="button" class="reason-suggest-del" data-del-suggest="${U.escapeHtml(item)}" title="Xoá khỏi gợi ý">&times;</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const closeBtn = host.querySelector('#closeReasonSuggestBtn');
    if (closeBtn) {
      closeBtn.onmousedown = (e) => e.preventDefault();
      closeBtn.onclick = () => closeReasonSuggestDropdown();
    }

    host.querySelectorAll('.reason-suggest-item').forEach((row) => {
      row.onmousedown = (e) => e.preventDefault();
      row.onclick = (e) => {
        if (e.target.closest('.reason-suggest-del')) return;
        const val = row.dataset.suggestReason;
        form.reason = val;
        form.courseName = U.extractCourseName(val);
        const ta = document.getElementById('f_reason');
        if (ta) { ta.value = val; autoResizeTextarea(ta); }
        if (tabId === 'tab2' && !form.lecturerManual) {
          form.lecturerName = U.extractLecturerNameFromReason(val);
          const lHost = document.getElementById('tab2LecturerDetectHost');
          if (lHost) {
            lHost.innerHTML = renderTab2LecturerDetectBarHtml(form);
            bindTab2LecturerDetectEvents(tabId, form);
          }
        }
        refreshLiveA4Preview(tabId);
        closeReasonSuggestDropdown();
      };
    });

    host.querySelectorAll('.reason-suggest-del').forEach((btn) => {
      btn.onmousedown = (e) => e.preventDefault();
      btn.onclick = async (e) => {
        e.stopPropagation();
        const val = btn.dataset.delSuggest;
        closeReasonSuggestDropdown(true);
        await playDeleteTrashAnimation(val, 'Xoá khỏi danh sách gợi ý lý do');
        await deleteTabReasonSuggestion(tabId, val);
        const ta = document.getElementById('f_reason');
        renderReasonSuggestDropdown(tabId, form, ta ? ta.value : '');
      };
    });
  }

  // ==================== V3.5: HUY HIỆU ĐỊNH DẠNG XUẤT FILE TRONG LỊCH SỬ ====================
  function normalizeExportFormats(rec) {
    if (!rec) return [];
    const arr = Array.isArray(rec.exportFormats) ? rec.exportFormats : [];
    return Array.from(new Set(arr.filter((x) => ['docx', 'xlsx', 'pdf'].includes(x))));
  }

  function renderExportFormatBadgesHtml(rec) {
    const fmts = normalizeExportFormats(rec);
    if (fmts.length === 0) {
      return `<span class="history-fmt-badges"><span class="fmt-badge fmt-saved" title="Mới lưu lịch sử, chưa xuất tệp">💾 Chỉ lưu</span></span>`;
    }
    const meta = {
      docx: { cls: 'fmt-docx', icon: '📘', label: 'Word' },
      xlsx: { cls: 'fmt-xlsx', icon: '📗', label: 'Excel' },
      pdf:  { cls: 'fmt-pdf',  icon: '📕', label: 'PDF' }
    };
    return `<span class="history-fmt-badges">${fmts.map((f) => {
      const m = meta[f];
      return `<span class="fmt-badge ${m.cls}" title="Đã xuất định dạng ${m.label}">${m.icon} ${m.label}</span>`;
    }).join('')}</span>`;
  }

  // ==================== TAB 3 DESTINATION ALLOWANCE STATUS BANNER ====================
  function renderDestAllowanceBannerHtml(form) {
    if (!form || !form.destination || form.destination.trim().length < 2) return '';
    const rules = state.allowanceRules || CFG.DEFAULT_ALLOWANCE_RULES;
    const isWarn = form.detectedAllowanceMatched === false;
    const curVal = form.detectedAllowance === null || form.detectedAllowance === undefined ? '' : form.detectedAllowance;
    const displayFee = curVal ? `${curVal} VNĐ` : 'Không tính (0đ)';

    const tiers = [
      { val: '', label: 'Hà Nội / 0đ' },
      { val: rules.nearAmount || '150.000', label: `${rules.nearAmount || '150.000'}đ` },
      { val: rules.provinceAmount || '200.000', label: `${rules.provinceAmount || '200.000'}đ` },
      { val: rules.farAmount || '500.000', label: `${rules.farAmount || '500.000'}đ` }
    ];

    return `
      <div class="dest-allowance-bar ${isWarn ? 'is-warn' : ''}">
        <div>
          ${isWarn
            ? `⚠️ <strong>${U.escapeHtml(form.detectedAllowanceNote || 'Chưa tìm thấy địa chỉ trên bản đồ')}</strong> — Đang để trống (0đ), chọn nhanh bên dưới:`
            : `📍 <strong>${U.escapeHtml(form.detectedAllowanceNote || 'Đã nhận diện địa bàn')}</strong> → Công tác phí: <strong>${U.escapeHtml(displayFee)}</strong>`}
        </div>
        <div class="dest-allowance-quick">
          ${tiers.map((t) => `<button type="button" class="dest-tier-btn ${curVal === t.val ? 'active' : ''}" data-set-dest-alw="${U.escapeHtml(t.val)}">${U.escapeHtml(t.label)}</button>`).join('')}
        </div>
      </div>
    `;
  }

  function triggerDestinationLookup(tabId, form, immediate = false) {
    if (state.destLookupTimer) {
      clearTimeout(state.destLookupTimer);
      state.destLookupTimer = null;
    }
    const run = async () => {
      const destText = (form.destination || '').trim();
      const bannerHost = document.getElementById('destAllowanceBannerHost');
      if (!destText || destText.length < 2) {
        form.detectedAllowance = null;
        form.detectedAllowanceNote = '';
        form.detectedAllowanceMatched = true;
        if (bannerHost) bannerHost.innerHTML = '';
        return;
      }
      const res = await U.resolveDestinationAllowance(destText, state.allowanceRules);
      // Đảm bảo người dùng chưa sửa sang nơi khác trong lúc chờ tra cứu
      if ((form.destination || '').trim() !== destText) return;
      form.detectedAllowance = res.amount;
      form.detectedAllowanceNote = res.note;
      form.detectedAllowanceMatched = res.matched;
      if (bannerHost) {
        bannerHost.innerHTML = renderDestAllowanceBannerHtml(form);
        bindDestAllowanceButtons(tabId, form);
      }
    };
    if (immediate) run();
    else state.destLookupTimer = setTimeout(run, 580);
  }

  function bindDestAllowanceButtons(tabId, form) {
    const host = document.getElementById('destAllowanceBannerHost');
    if (!host) return;
    host.querySelectorAll('[data-set-dest-alw]').forEach((btn) => {
      btn.onclick = () => {
        const val = btn.dataset.setDestAlw;
        form.detectedAllowance = val;
        form.detectedAllowanceMatched = true;
        form.detectedAllowanceNote = val ? `Đã chọn thủ công mức ${val}đ` : 'Đã chọn thủ công: Không tính (0đ)';
        host.innerHTML = renderDestAllowanceBannerHtml(form);
        bindDestAllowanceButtons(tabId, form);
      };
    });
  }

  // ==================== TABS 1–4 WORKSPACE (V3.1 REFINED) ====================
  function renderFormTabWorkspace(tabId, options = {}) {
    const ws = document.getElementById('mainWorkspace');
    const ed = ensureEditor(tabId);
    const form = ed.forms[ed.activeFormIdx] || ed.forms[0];
    const tabMeta = CFG.TABS.find((t) => t.id === tabId);
    const isAdmin = isCurrentUserAdmin();

    if (!isAdmin && form.showSignerNames) {
      applyPositionNamesToForm(form, true);
    }

    const exportBtnLabel = tabId === 'tab3'
      ? 'Xuất thanh toán công tác phí'
      : (tabId === 'tab4' ? 'Xuất đề nghị tạm ứng' : 'Xuất đề nghị thanh toán');

    const reasonLabel = tabId === 'tab3'
      ? 'Lý do đi công tác'
      : (tabId === 'tab4' ? 'Lý do tạm ứng' : 'Lý do thanh toán');

    const nameLabel = tabId === 'tab3' ? 'Họ và tên người nhận' : 'Họ và tên';
    const amountWords = U.numberToVietnameseWords(form.amount, form.currency);
    const currencies = ['VNĐ', ...(state.presets.currencies || [])];
    const defaultProposerSig = state.currentUser ? state.currentUser.signature : '';

    const signSlots = tabId === 'tab4'
      ? [
          { key: 'accountant', label: 'Kế toán' },
          { key: 'treasurer', label: 'Thủ quỹ' },
          { key: 'proposer', label: 'Người đề nghị' }
        ]
      : [
          { key: 'director', label: form.directorRole || 'Giám đốc' },
          { key: 'accountant', label: 'Kế toán' },
          { key: 'treasurer', label: 'Thủ quỹ' },
          { key: 'proposer', label: tabId === 'tab3' ? 'Người nhận' : 'Người đề nghị' }
        ];

    // Preserve BOTH left pane and right preview scroll positions across re-renders!
    const prevLeftPane = document.getElementById('splitLeftPane');
    const prevLeftScroll = prevLeftPane ? prevLeftPane.scrollTop : 0;
    const prevRightBox = document.getElementById('liveA4PreviewBox');
    const prevRightScroll = prevRightBox ? prevRightBox.scrollTop : 0;

    const isCustomRole = !CFG.ROLES_LIST.includes(form.position) || form.position === 'Khác';

    ws.innerHTML = `
      <div class="tab-split-container" id="tabSplitContainer" style="--split-left-pct:${state.splitLeftPct}%;">
        <!-- LEFT PANE (INDEPENDENT SCROLL) -->
        <div class="split-left-pane" id="splitLeftPane">
          <div class="glass-panel workspace-card">
            <div class="card-header-bar">
              <h2 class="card-title">${TAB_ICONS[tabMeta.icon]} ${U.escapeHtml(tabMeta.name)}</h2>
              <div class="tab-tools-row">
                <div class="seg-control" id="layoutModeSeg">
                  <button type="button" class="seg-btn ${ed.layoutMode === 'one' ? 'active' : ''}" data-layout="one">1 biểu mẫu/trang</button>
                  <button type="button" class="seg-btn ${ed.layoutMode === 'two' ? 'active' : ''}" data-layout="two">2 biểu mẫu/trang</button>
                </div>
                ${tabId === 'tab2' ? `<button type="button" class="btn btn-sm btn-warning" id="openLecturerPopupBtn">📋 Giảng viên phí</button>` : ''}
              </div>
            </div>

            ${tabId === 'tab3' ? `
            <div class="field-group">
              <div class="field-label"><span>Ngày công tác</span></div>
              <div class="seg-control" id="tripModeSeg">
                <button type="button" class="seg-btn ${form.tripMode === 'multi' ? 'active' : ''}" data-trip="multi">Công tác nhiều ngày</button>
                <button type="button" class="seg-btn ${form.tripMode === 'single' ? 'active' : ''}" data-trip="single">Công tác một ngày</button>
              </div>
            </div>` : ''}

            <!-- Batch Forms Strip (clicking scrolls A4 preview to that form!) -->
            <div class="form-batch-strip">
              ${ed.forms.map((f, idx) => `
                <span class="batch-chip ${idx === ed.activeFormIdx ? 'active' : ''}" data-form-idx="${idx}">
                  Biểu mẫu ${idx + 1}
                  ${ed.forms.length > 1 ? `<span class="batch-chip-del" data-del-form-idx="${idx}" title="Xoá biểu mẫu này">&times;</span>` : ''}
                </span>
              `).join('')}
              <button type="button" class="btn btn-xs btn-glass" id="addBatchFormBtn">+ Thêm biểu mẫu</button>
              ${state.editingRecordId[tabId] ? `<span style="margin-left:auto;font-size:12px;font-weight:700;color:#d97706;">Đang sửa lịch sử <button type="button" class="btn btn-xs btn-glass" id="cancelEditRecBtn">Tạo mới</button></span>` : ''}
            </div>

            <!-- 1. Tên đơn vị -->
            <div class="field-group">
              <label class="field-label">1. Tên đơn vị</label>
              <select class="select-ctl" id="f_unitKey">
                <option value="CDMS" ${form.unitKey === 'CDMS' ? 'selected' : ''}>Trung tâm Nghiên cứu Đào tạo và Phát triển Kỹ năng Quản lý (CDMS)</option>
                <option value="AMSCT" ${form.unitKey === 'AMSCT' ? 'selected' : ''}>Công ty cổ phần Tư vấn và Đào tạo Kỹ năng Quản lý nâng cao (AMSCT)</option>
                <option value="OTHER" ${form.unitKey === 'OTHER' ? 'selected' : ''}>Tên đơn vị khác (nhập 3 dòng)</option>
              </select>
              ${form.unitKey === 'OTHER' ? `
                <div style="display:grid;gap:6px;margin-top:8px;">
                  <input class="input-ctl" id="f_customUnit1" placeholder="Dòng 1 (in đậm, in hoa)" value="${U.escapeHtml(form.customUnit1)}" />
                  <input class="input-ctl" id="f_customUnit2" placeholder="Dòng 2 (in đậm, in hoa)" value="${U.escapeHtml(form.customUnit2)}" />
                  <input class="input-ctl" id="f_customUnit3" placeholder="Dòng 3 (VD: tên viết tắt)" value="${U.escapeHtml(form.customUnit3)}" />
                </div>
              ` : ''}
            </div>

            <!-- 2. Họ và tên (1 dòng tiêu đề + icon danh sách popup thay cho dãy chip bên dưới) -->
            <div class="field-group">
              <label class="field-label"><span class="field-label-1line">2. ${nameLabel}</span></label>
              <div class="input-with-btn">
                <input class="input-ctl" id="f_fullName" placeholder="Nhập họ và tên..." value="${U.escapeHtml(form.fullName)}" />
                <button type="button" class="list-pick-btn" id="openNameListBtn" title="Chọn từ danh sách họ tên đã lưu">${LIST_ICON_SVG}<span id="nameListCountBadge" class="list-count-badge ${(state.presets.names || []).length ? '' : 'hidden'}">${(state.presets.names || []).length}</span></button>
                <button type="button" class="btn btn-sm btn-glass" id="saveNamePresetBtn">💾 Lưu tên</button>
              </div>
            </div>

            <!-- 3. Chức danh / Chức vụ (rộng 100% bằng đúng ô Họ và tên) -->
            ${tabId !== 'tab4' ? `
            <div class="field-group">
              <label class="field-label">${tabId === 'tab3' ? '3. Chức danh' : 'Chức vụ'}</label>
              <select class="select-ctl" id="f_positionSelect">
                ${CFG.ROLES_LIST.map((r) => `<option value="${U.escapeHtml(r)}" ${(CFG.ROLES_LIST.includes(form.position) ? form.position : 'Khác') === r ? 'selected' : ''}>${U.escapeHtml(r)}</option>`).join('')}
              </select>
              <input class="input-ctl ${!isCustomRole ? 'hidden' : ''}" style="margin-top:6px;" id="f_customPosition" placeholder="Nhập chức vụ/chức danh..." value="${U.escapeHtml(CFG.ROLES_LIST.includes(form.position) ? form.customPosition : form.position)}" />
            </div>` : ''}



            <!-- Tab 3: 4. Nơi đến (icon danh sách popup + tự tra cứu địa chỉ áp định mức công tác phí) -->
            ${tabId === 'tab3' ? `
            <div class="field-group">
              <label class="field-label">4. Nơi đến</label>
              <div class="input-with-btn">
                <input class="input-ctl" id="f_destination" placeholder="VD: Công ty Điện lực Bắc Giang / Công ty TNHH Mua bán nợ Việt Nam..." value="${U.escapeHtml(form.destination || '')}" />
                <button type="button" class="list-pick-btn" id="openDestListBtn" title="Chọn từ danh sách nơi đến đã lưu">${LIST_ICON_SVG}<span id="destListCountBadge" class="list-count-badge ${(state.presets.destinations || []).length ? '' : 'hidden'}">${(state.presets.destinations || []).length}</span></button>
                <button type="button" class="btn btn-sm btn-glass" id="saveDestBtn">💾 Lưu</button>
              </div>
              <div id="destAllowanceBannerHost">${renderDestAllowanceBannerHtml(form)}</div>
            </div>` : ''}

            <!-- Lý do (V3.7: Tự mở rộng khi viết nhiều chữ, xuống dòng tương ứng, chèn icon 📊[Bảng N] & tạo bảng 1, 2, 3, 4...) -->
            <div class="field-group">
              <label class="field-label">
                <span>${tabId === 'tab3' ? '5. ' : '3. '}${reasonLabel}</span>
                <span style="display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap;">
                  ${tabId === 'tab3' ? `
                    <button type="button" class="list-pick-btn" style="width:32px;height:32px;" id="openReasonListBtn" title="Chọn từ danh sách lý do đi công tác đã lưu">${LIST_ICON_SVG}<span id="reasonListCountBadge" class="list-count-badge ${(state.presets.reasons || []).length ? '' : 'hidden'}">${(state.presets.reasons || []).length}</span></button>
                    <button type="button" class="btn btn-xs btn-glass" id="saveReasonBtn">💾 Lưu lý do</button>
                  ` : ''}
                  <button type="button" class="btn btn-xs btn-primary" id="openReasonTableBtn" title="Tạo bảng chi tiết mới tại vị trí con trỏ (hỗ trợ tạo nhiều bảng 1, 2, 3, 4...)">
                    📊 ${U.hasActiveReasonTable(form) ? `+ Tạo bảng ${getNextReasonTableNum(form)}` : 'Tạo bảng'}
                  </button>
                </span>
              </label>
              <div class="reason-suggest-wrap" id="reasonSuggestWrap">
                <textarea class="textarea-ctl reason-auto-grow" id="f_reason" rows="2" placeholder="Bấm để chọn lý do đã nhập, gõ mới (nhấn Enter xuống dòng), hoặc gõ =100+50 để tính như Excel...">${U.escapeHtml(form.reason || '')}</textarea>
                <div id="reasonSuggestHost"></div>
              </div>
              <div id="reasonCursorTableHost"></div>
              <div id="reasonFormulaHintHost"></div>
              <div id="reasonTableSummaryHost">${renderReasonTableSummaryHtml(form)}</div>
              ${tabId === 'tab2' ? `<div id="tab2LecturerDetectHost">${renderTab2LecturerDetectBarHtml(form)}</div>` : ''}
            </div>

            <!-- Tab 3: 6. Thời gian công tác (Tự động thu gọn bằng Container Query khi mở rộng khung A4) -->
            ${tabId === 'tab3' ? `
            <div class="field-group">
              <label class="field-label">6. Thời gian công tác</label>
              <div class="trip-time-grid ${form.tripMode === 'single' ? 'is-single' : ''}">
                <div class="trip-time-row">
                  <span class="trip-time-tag">${form.tripMode === 'multi' ? 'Từ ngày:' : 'Ngày:'}</span>
                  <button type="button" class="btn btn-glass day-btn" id="pickFromDayBtn">📅 ${U.escapeHtml(form.fromDay)}</button>
                  <input class="input-ctl m-inp" id="f_fromMonth" value="${U.escapeHtml(form.fromMonth)}" title="Tháng" />
                  <input class="input-ctl y-inp" id="f_fromYear" value="${U.escapeHtml(form.fromYear)}" title="Năm" />
                </div>
                ${form.tripMode === 'multi' ? `
                <div class="trip-time-row">
                  <span class="trip-time-tag">Đến ngày:</span>
                  <button type="button" class="btn btn-glass day-btn" id="pickToDayBtn">📅 ${U.escapeHtml(form.toDay)}</button>
                  <input class="input-ctl m-inp" id="f_toMonth" value="${U.escapeHtml(form.toMonth)}" title="Tháng" />
                  <input class="input-ctl y-inp" id="f_toYear" value="${U.escapeHtml(form.toYear)}" title="Năm" />
                </div>` : ''}
              </div>
            </div>` : ''}

            <!-- Số tiền & Đơn vị tiền tệ -->
            <div class="field-group">
              <label class="field-label">4. Số tiền (Bằng số)</label>
              <div class="input-with-btn">
                <input class="input-ctl" id="f_amount" type="text" placeholder="VD: 12.570.000 hoặc =150.000*4" value="${U.escapeHtml(U.formatNumberVN(form.amount))}" />
                <select class="select-ctl" id="f_currency" style="max-width:130px;">
                  ${currencies.map((c) => `<option value="${U.escapeHtml(c)}" ${form.currency === c ? 'selected' : ''}>${U.escapeHtml(c)}</option>`).join('')}
                  <option value="__OTHER__">+ Khác...</option>
                </select>
              </div>
            </div>

            <!-- Bằng chữ thẳng (không nghiêng) -->
            <div class="field-group">
              <label class="field-label">Bằng chữ (Tự động theo quy tắc kế toán VN)</label>
              <div class="words-box" id="f_amountWords">${U.escapeHtml(amountWords || 'Nhập số tiền để tự động chuyển sang chữ...')}</div>
            </div>

            <!-- Ngày tháng năm ký -->
            <div class="field-group">
              <label class="field-label">5. Ngày tháng năm lập phiếu</label>
              <div class="date-row-3">
                <input class="input-ctl" id="f_dateDay" placeholder="Ngày" value="${U.escapeHtml(form.dateDay)}" />
                <input class="input-ctl" id="f_dateMonth" placeholder="Tháng" value="${U.escapeHtml(form.dateMonth)}" />
                <input class="input-ctl" id="f_dateYear" placeholder="Năm" value="${U.escapeHtml(form.dateYear)}" />
              </div>
            </div>

            <!-- 6. Chức vụ & Tên người ký (ĐÃ XOÁ nút "Lưu tên người ký") -->
            <div class="field-group">
              <div class="field-label">
                <span>6. Chức vụ &amp; Tên người ký</span>
                <label style="display:inline-flex;align-items:center;gap:6px;font-weight:600;cursor:pointer;">
                  <input type="checkbox" id="f_showSignerNames" ${form.showSignerNames ? 'checked' : ''} /> Hiển thị tên người ký
                </label>
              </div>
              ${tabId !== 'tab4' ? `
                <div style="margin-bottom:8px;">
                  <select class="select-ctl" id="f_directorRole">
                    <option value="Giám đốc" ${form.directorRole === 'Giám đốc' ? 'selected' : ''}>Giám đốc</option>
                    <option value="Phó Giám đốc" ${form.directorRole === 'Phó Giám đốc' ? 'selected' : ''}>Phó Giám đốc</option>
                  </select>
                </div>` : ''}
              ${form.showSignerNames ? `
                <div class="form-row-2" style="gap:8px;margin-top:6px;">
                  ${tabId !== 'tab4' ? `<input class="input-ctl" id="f_signerDirector" placeholder="Tên ${form.directorRole}" value="${U.escapeHtml(form.signerDirector || '')}" ${!isAdmin ? 'readonly title="Cố định theo Quản trị viên"' : ''} />` : ''}
                  <input class="input-ctl" id="f_signerAccountant" placeholder="Tên Kế toán" value="${U.escapeHtml(form.signerAccountant || '')}" ${!isAdmin ? 'readonly title="Cố định theo Quản trị viên"' : ''} />
                  <input class="input-ctl" id="f_signerTreasurer" placeholder="Tên Thủ quỹ" value="${U.escapeHtml(form.signerTreasurer || '')}" ${!isAdmin ? 'readonly title="Cố định theo Quản trị viên"' : ''} />
                  <input class="input-ctl" id="f_signerProposer" placeholder="Tên Người đề nghị" value="${U.escapeHtml(form.signerProposer || form.fullName || '')}" />
                </div>
                ${isAdmin ? `
                <div style="margin-top:6px;">
                  <button type="button" class="btn btn-xs btn-glass" id="fillFromPosCfgBtn">⚡ Nạp từ Cài đặt Chức vụ (${U.escapeHtml(form.unitKey === 'AMSCT' ? 'AMSCT' : 'CDMS')})</button>
                </div>` : `<div class="field-hint" style="margin-top:5px;">🔒 Chức vụ &amp; tên Giám đốc/Kế toán/Thủ quỹ được cố định theo thiết lập Quản trị viên.</div>`}
              ` : ''}
            </div>

            <!-- Ký trực tiếp lên biểu mẫu (cả 4 vị trí, mực xanh 0,5mm) -->
            <div class="quick-sign-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:13px;color:#0b3d91;">✍️ Ký trực tiếp lên biểu mẫu (Mực xanh 0,5mm)</strong>
                <span class="field-hint">Hoặc chạm thẳng vào ô trống trên mẫu A4</span>
              </div>
              <div class="quick-sign-grid ${signSlots.length === 3 ? 'cols-3' : ''}">
                ${signSlots.map((slot) => {
                  const sigUrl = TPL.resolveSlotSignature(form, slot.key, defaultProposerSig);
                  return `
                    <button type="button" class="quick-sign-btn ${sigUrl ? 'has-sig' : ''}" data-quick-sign="${slot.key}" data-quick-label="${U.escapeHtml(slot.label)}">
                      <span>${U.escapeHtml(slot.label)}</span>
                      ${sigUrl ? `<img src="${sigUrl}" alt="Đã ký" />` : `<span style="font-size:10.5px;color:#0b3d91;font-weight:600;">+ Ký ngay</span>`}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Mục chứng từ đính kèm -->
            <div class="attachment-box">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                <label style="display:inline-flex;align-items:center;gap:7px;font-weight:700;font-size:13.5px;cursor:pointer;">
                  <input type="checkbox" id="f_hasAttachments" ${ed.hasAttachments ? 'checked' : ''} /> 📎 Đính kèm chứng từ (Ảnh / PDF)
                </label>
                ${ed.hasAttachments ? `
                  <div style="display:flex;align-items:center;gap:8px;">
                    ${ed.attachments.length === 1 ? `
                      <label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;">
                        <input type="checkbox" id="f_singleAttHalf" ${ed.singleAttHalf ? 'checked' : ''} /> Vừa nửa trang A4
                      </label>` : ''}
                    <button type="button" class="btn btn-xs btn-primary" id="attachFilesBtn">➕ Đính kèm tệp</button>
                    <input type="file" id="attachFileInput" multiple accept="image/*,.pdf" class="hidden" />
                  </div>
                ` : ''}
              </div>
              ${ed.hasAttachments ? `
                <div class="att-list">
                  ${ed.attachments.length === 0 ? '<span class="field-hint">Chưa có tệp nào. Hỗ trợ ảnh &amp; PDF (tự xếp lưới 3x3 khi từ 3 chứng từ trở lên, luôn tạo trang A4 riêng).</span>' : ''}
                  ${ed.attachments.map((att, idx) => `
                    <div class="att-pill">
                      <span class="att-pill-name" title="${U.escapeHtml(att.name)}">${idx + 1}. ${U.escapeHtml(att.name)}</span>
                      ${att.r2Url ? '<span title="Đã đồng bộ Cloudflare R2" style="color:#10b981;">☁</span>' : ''}
                      <button type="button" class="att-icon-btn" data-view-att="${idx}" title="Xem chứng từ">👁</button>
                      <button type="button" class="att-icon-btn del" data-del-att="${idx}" title="Xoá chứng từ">&times;</button>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Action Buttons -->
            <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
              <button type="button" class="btn btn-glass" id="saveDraftHistoryBtn">💾 Lưu lịch sử</button>
              <button type="button" class="btn btn-primary" id="exportDocBtn">📤 ${exportBtnLabel}</button>
            </div>
            <div id="postActionChoiceHost">${renderPostExportChoiceHtml(tabId)}</div>
          </div>

          <section class="glass-panel history-panel" id="historyPanelSection"></section>
        </div>

        <!-- MIDDLE DRAGGABLE RESIZER BAR -->
        <div class="split-resizer" id="splitResizer" title="Kéo sang trái/phải để mở rộng hoặc thu hẹp khổ giấy (Nhấp đúp để đặt lại 50/50)"></div>

        <!-- RIGHT PANE (COMPLETELY FIXED, INDEPENDENT SCROLL, AUTO-SCALE A4 + VIEW EXPAND BUTTON) -->
        <div class="glass-panel split-right-pane" id="splitRightPane">
          <div class="card-header-bar" style="margin-bottom:10px;padding-bottom:8px;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h3 class="card-title" style="font-size:14.5px;">📄 Xem trước khổ giấy A4 (Times New Roman 12)</h3>
              <button type="button" class="view-expand-btn" id="openA4ViewerBtn" title="Phóng to nổi khổ giấy A4 để xem rõ &amp; ký trực tiếp">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <span>View</span>
              </button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span id="previewAutoSplitBadge" class="auto-split-pill ${TPL.hasAutoSplitPages(tabId, ed.forms, ed.layoutMode) ? '' : 'hidden'}">📄 Biểu mẫu dài — Tự tách 1 mẫu/trang</span>
              <span class="field-hint">${ed.forms.length} mẫu • ${ed.attachments.length} chứng từ</span>
            </div>
          </div>
          <div class="preview-scroll-box" id="liveA4PreviewBox"></div>
        </div>
      </div>
    `;

    const newLeftPane = document.getElementById('splitLeftPane');
    if (newLeftPane && prevLeftScroll > 0) newLeftPane.scrollTop = prevLeftScroll;

    bindFormTabEvents(tabId);
    bindSplitResizer();
    refreshLiveA4Preview(tabId, prevRightScroll);
    attachA4ResizeObserver();
    renderHistoryPanel(tabId);

    if (options.scrollPreviewToActive) {
      scrollPreviewToForm(ed.activeFormIdx);
    }
  }

  function bindSplitResizer() {
    const container = document.getElementById('tabSplitContainer');
    const resizer = document.getElementById('splitResizer');
    if (!container || !resizer) return;

    let dragging = false;

    const onPointerMove = (e) => {
      if (!dragging) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(30, Math.min(72, pct));
      state.splitLeftPct = Number(clamped.toFixed(1));
      container.style.setProperty('--split-left-pct', `${state.splitLeftPct}%`);
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      resizer.classList.remove('dragging');
      document.body.classList.remove('resizing-split');
      localStorage.setItem('qtdt_split_left_pct', String(state.splitLeftPct));
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    resizer.onpointerdown = (e) => {
      e.preventDefault();
      dragging = true;
      resizer.classList.add('dragging');
      document.body.classList.add('resizing-split');
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    };

    resizer.ondblclick = () => {
      state.splitLeftPct = 50;
      container.style.setProperty('--split-left-pct', '50%');
      localStorage.setItem('qtdt_split_left_pct', '50');
    };
  }

  function attachA4ResizeObserver() {
    cleanupPreviewObserver();
    const box = document.getElementById('liveA4PreviewBox');
    if (!box) return;
    const recalc = () => {
      const avail = Math.max(260, box.clientWidth - 32);
      const z = Math.max(0.42, Math.min(1.18, avail / 794));
      box.style.setProperty('--a4-zoom', z.toFixed(3));
    };
    recalc();
    if (window.ResizeObserver) {
      state.previewResizeObserver = new ResizeObserver(recalc);
      state.previewResizeObserver.observe(box);
    }
  }

  function bindPreviewSignatureClicks(container, tabId, onAfterSign) {
    if (!container) return;
    container.querySelectorAll('[data-sign-slot]').forEach((el) => {
      el.onclick = () => {
        const slotKey = el.dataset.signSlot;
        const fIdx = Number(el.dataset.signFormIdx || 0);
        const label = el.dataset.signLabel || slotKey;
        openDirectSignModal(tabId, fIdx, slotKey, label, onAfterSign);
      };
    });
  }

  // V3.1: Always preserve right-pane scrollTop so live edits never jump the preview!
  function refreshLiveA4Preview(tabId, forcedScrollTop = null) {
    const ed = ensureEditor(tabId);
    const sig = state.currentUser ? state.currentUser.signature : '';
    const html = TPL.renderDocumentPagesHtml(
      tabId,
      ed.forms,
      ed.layoutMode,
      sig,
      ed.hasAttachments ? ed.attachments : [],
      ed.singleAttHalf,
      true
    );
    const box = document.getElementById('liveA4PreviewBox');
    if (box) {
      const savedTop = forcedScrollTop !== null ? forcedScrollTop : box.scrollTop;
      box.innerHTML = html;
      box.scrollTop = savedTop;
      bindPreviewSignatureClicks(box, tabId);
    }
    const splitBadge = document.getElementById('previewAutoSplitBadge');
    if (splitBadge) {
      splitBadge.classList.toggle('hidden', !TPL.hasAutoSplitPages(tabId, ed.forms, ed.layoutMode));
    }
    return html;
  }

  function bindFormTabEvents(tabId) {
    const ed = ensureEditor(tabId);
    const form = ed.forms[ed.activeFormIdx];

    const viewBtn = document.getElementById('openA4ViewerBtn');
    if (viewBtn) viewBtn.onclick = () => openFullA4ViewerModal(tabId);

    document.querySelectorAll('#layoutModeSeg .seg-btn').forEach((b) => {
      b.onclick = () => { ed.layoutMode = b.dataset.layout; renderFormTabWorkspace(tabId, { scrollPreviewToActive: true }); };
    });

    document.querySelectorAll('#tripModeSeg .seg-btn').forEach((b) => {
      b.onclick = () => { form.tripMode = b.dataset.trip; renderFormTabWorkspace(tabId); };
    });

    const lecBtn = document.getElementById('openLecturerPopupBtn');
    if (lecBtn) lecBtn.onclick = () => openLecturerFeeModal(tabId);

    // V3.1: Clicking Biểu mẫu 1 / Biểu mẫu 2 auto-scrolls preview right to that form, then stays locked!
    document.querySelectorAll('[data-form-idx]').forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest('[data-del-form-idx]')) return;
        ed.activeFormIdx = Number(el.dataset.formIdx);
        renderFormTabWorkspace(tabId, { scrollPreviewToActive: true });
      };
    });
    document.querySelectorAll('[data-del-form-idx]').forEach((el) => {
      el.onclick = async (e) => {
        e.stopPropagation();
        const idx = Number(el.dataset.delFormIdx);
        await playDeleteTrashAnimation(`Biểu mẫu ${idx + 1}`, 'Xoá biểu mẫu khỏi danh sách đang soạn');
        ed.forms.splice(idx, 1);
        ed.activeFormIdx = Math.max(0, Math.min(ed.activeFormIdx, ed.forms.length - 1));
        renderFormTabWorkspace(tabId, { scrollPreviewToActive: true });
      };
    });
    document.getElementById('addBatchFormBtn').onclick = () => {
      ed.forms.push(createEmptyForm(tabId));
      ed.activeFormIdx = ed.forms.length - 1;
      renderFormTabWorkspace(tabId, { scrollPreviewToActive: true });
      showToast(`Đã thêm Biểu mẫu ${ed.forms.length}`, 'success', 1500);
    };

    const cancelEditBtn = document.getElementById('cancelEditRecBtn');
    if (cancelEditBtn) {
      cancelEditBtn.onclick = () => {
        state.editingRecordId[tabId] = null;
        state.editors[tabId] = null;
        ensureEditor(tabId);
        renderFormTabWorkspace(tabId);
      };
    }

    // 1. Unit selector — immediately updates preview across ALL tabs (including Tab 1!)
    const unitSel = document.getElementById('f_unitKey');
    const handleUnitChange = () => {
      form.unitKey = unitSel.value;
      if (form.unitKey === 'CDMS' || form.unitKey === 'AMSCT') {
        applyPositionNamesToForm(form, true);
      }
      renderFormTabWorkspace(tabId);
    };
    unitSel.onchange = handleUnitChange;
    unitSel.oninput = handleUnitChange;

    ['customUnit1', 'customUnit2', 'customUnit3'].forEach((k) => {
      const inp = document.getElementById(`f_${k}`);
      if (inp) inp.oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });

    // 2. Full name + List Picker Popup
    document.getElementById('f_fullName').oninput = (e) => {
      const prev = form.fullName;
      form.fullName = e.target.value;
      if (!form.signerProposer || form.signerProposer === prev) {
        form.signerProposer = form.fullName;
        const sp = document.getElementById('f_signerProposer');
        if (sp) sp.value = form.signerProposer;
      }
      refreshLiveA4Preview(tabId);
    };
    document.getElementById('saveNamePresetBtn').onclick = async () => {
      const inp = document.getElementById('f_fullName');
      const val = (inp ? inp.value : form.fullName || '').trim();
      form.fullName = val;
      await savePresetItem('names', val, 'họ tên');
    };
    document.getElementById('openNameListBtn').onclick = () => {
      openPresetPickerModal({
        title: '📋 Danh sách Họ và tên đã lưu',
        items: [...(state.presets.names || [])],
        emptyText: 'Chưa có họ tên nào được lưu. Nhập tên rồi bấm "Lưu tên".',
        isNamePicker: true,
        onSelect: (nm) => {
          form.fullName = nm;
          form.signerProposer = nm;
          renderFormTabWorkspace(tabId);
        },
        onSetDefault: async (nm, checked) => {
          state.presets.defaultName = checked ? nm : '';
          if (checked) { form.fullName = nm; form.signerProposer = nm; }
          await persistAll(true);
          triggerImmediateSyncUp();
          refreshLiveA4Preview(tabId);
        },
        onDelete: async (nm) => {
          await deletePresetItem('names', nm);
        }
      });
    };

    // 3. Position / Role
    const posSel = document.getElementById('f_positionSelect');
    const posCustom = document.getElementById('f_customPosition');
    if (posSel) {
      posSel.onchange = () => {
        if (posSel.value === 'Khác') {
          posCustom.classList.remove('hidden');
          form.position = posCustom.value || 'Khác';
        } else {
          posCustom.classList.add('hidden');
          form.position = posSel.value;
        }
        refreshLiveA4Preview(tabId);
      };
    }
    if (posCustom) {
      posCustom.oninput = () => {
        form.customPosition = posCustom.value;
        form.position = posCustom.value;
        refreshLiveA4Preview(tabId);
      };
    }

    if (tabId === 'tab2') bindTab2LecturerDetectEvents(tabId, form);
    const rtBtn = document.getElementById('openReasonTableBtn');
    if (rtBtn) {
      rtBtn.onclick = () => {
        const ta = document.getElementById('f_reason');
        const pos = ta && typeof ta.selectionEnd === 'number' ? ta.selectionEnd : (form.reason || '').length;
        openReasonTableModal(tabId, null, { isNew: true, insertAtPos: pos });
      };
    }
    bindReasonTableSummaryEvents(tabId, form);
    bindPostExportChoiceEvents(tabId);

    // 4. Destination (Tab 3) + List Picker Popup + Smart 2-layer address lookup
    const destInp = document.getElementById('f_destination');
    if (destInp) {
      destInp.oninput = (e) => {
        form.destination = e.target.value;
        refreshLiveA4Preview(tabId);
        triggerDestinationLookup(tabId, form, false);
      };
      bindDestAllowanceButtons(tabId, form);
    }
    const saveDestBtn = document.getElementById('saveDestBtn');
    if (saveDestBtn) {
      saveDestBtn.onclick = async () => {
        const inp = document.getElementById('f_destination');
        const val = (inp ? inp.value : form.destination || '').trim();
        form.destination = val;
        await savePresetItem('destinations', val, 'nơi đến');
      };
    }
    const openDestListBtn = document.getElementById('openDestListBtn');
    if (openDestListBtn) {
      openDestListBtn.onclick = () => {
        openPresetPickerModal({
          title: '📍 Danh sách Nơi đến đã lưu',
          items: [...(state.presets.destinations || [])],
          emptyText: 'Chưa có nơi đến nào được lưu. Nhập nơi đến rồi bấm "Lưu".',
          onSelect: (d) => {
            form.destination = d;
            renderFormTabWorkspace(tabId);
            triggerDestinationLookup(tabId, form, true);
          },
          onDelete: async (d) => {
            await deletePresetItem('destinations', d);
          }
        });
      };
    }

    // 5. Reason (V3.6: Tự tính công thức Excel =100+50, =400-(10+20+10), =SUM(...) + tự lưu bộ nhớ & gợi ý theo từng Tab + tự trích khóa học & tên giảng viên Tab 2)
    const reasonEl = document.getElementById('f_reason');
    const reasonFormulaHost = document.getElementById('reasonFormulaHintHost');

    const updateReasonDerived = () => {
      form.courseName = U.extractCourseName(form.reason);
      if (tabId === 'tab2' && !form.lecturerManual) {
        form.lecturerName = U.extractLecturerNameFromReason(form.reason);
        const host = document.getElementById('tab2LecturerDetectHost');
        if (host) {
          host.innerHTML = renderTab2LecturerDetectBarHtml(form);
          bindTab2LecturerDetectEvents(tabId, form);
        }
      }
      refreshLiveA4Preview(tabId);
    };

    const commitReasonFormulas = (showSuccessToast = false) => {
      const cur = reasonEl.value;
      if (!cur || !cur.includes('=')) return false;
      const evalRes = U.evaluateFormulasInText(cur, { isCurrency: false });
      if (!evalRes.changed) return false;
      reasonEl.value = evalRes.text;
      form.reason = evalRes.text;
      if (reasonFormulaHost) reasonFormulaHost.innerHTML = '';
      updateReasonDerived();
      if (showSuccessToast && evalRes.matches.length > 0) {
        const m = evalRes.matches[evalRes.matches.length - 1];
        showToast(`🧮 ${m.raw} = ${m.result}`, 'success', 1800);
      }
      return true;
    };

    const refreshReasonFormulaPreview = () => {
      if (!reasonFormulaHost) return;
      const cur = reasonEl.value || '';
      if (!cur.includes('=')) {
        reasonFormulaHost.innerHTML = '';
        return;
      }
      const evalRes = U.evaluateFormulasInText(cur, { isCurrency: false });
      if (evalRes.changed && evalRes.matches.length > 0) {
        const previewSummary = evalRes.matches.map((m) => `<span class="formula-hint-expr">${U.escapeHtml(m.raw)}</span> → <span class="formula-hint-res">${U.escapeHtml(m.result)}</span>`).join(' &nbsp;•&nbsp; ');
        reasonFormulaHost.innerHTML = `
          <div class="formula-hint-bar">
            <span>🧮 ${previewSummary}</span>
            <button type="button" class="btn btn-xs btn-success" id="applyReasonFormulaBtn">⚡ Tính ngay (Enter)</button>
          </div>
        `;
        const btn = reasonFormulaHost.querySelector('#applyReasonFormulaBtn');
        if (btn) {
          btn.onmousedown = (ev) => ev.preventDefault();
          btn.onclick = () => commitReasonFormulas(true);
        }
      } else if (cur.trim().startsWith('=')) {
        reasonFormulaHost.innerHTML = `
          <div class="formula-hint-bar">
            <span>🧮 Đang nhập công thức Excel (hỗ trợ <code>+ - * / () ^ %</code>, <code>SUM</code>, <code>AVERAGE</code>, <code>ROUND</code>, <code>MIN</code>, <code>MAX</code>, <code>IF</code>...)</span>
          </div>
        `;
      } else {
        reasonFormulaHost.innerHTML = '';
      }
    };

    const reasonCursorHost = document.getElementById('reasonCursorTableHost');
    const refreshCursorTablePrompt = () => {
      if (!reasonCursorHost) return;
      const pos = typeof reasonEl.selectionStart === 'number' ? reasonEl.selectionStart : -1;
      const hit = findTableMarkerAtCursor(reasonEl.value, pos);
      if (!hit) {
        reasonCursorHost.innerHTML = '';
        return;
      }
      const tbl = ensureFormReasonTables(form).find((t) => Number(t.num) === hit.num);
      if (!tbl) {
        reasonCursorHost.innerHTML = '';
        return;
      }
      reasonCursorHost.innerHTML = `
        <div class="reason-cursor-tbl-bar">
          <span>📊 Đang chọn <strong>Bảng ${tbl.num}</strong> trong ô Lý do</span>
          <span style="display:inline-flex;gap:5px;">
            <button type="button" class="btn btn-xs btn-primary" id="cursorEditTblBtn">✏️ Mở sửa Bảng ${tbl.num}</button>
            <button type="button" class="btn btn-xs btn-glass" id="cursorBelowTblBtn">↵ Xuống dòng dưới bảng</button>
          </span>
        </div>
      `;
      const eb = reasonCursorHost.querySelector('#cursorEditTblBtn');
      if (eb) {
        eb.onmousedown = (ev) => ev.preventDefault();
        eb.onclick = () => openReasonTableModal(tabId, tbl.id, { isNew: false });
      }
      const bb = reasonCursorHost.querySelector('#cursorBelowTblBtn');
      if (bb) {
        bb.onmousedown = (ev) => ev.preventDefault();
        bb.onclick = () => {
          const curStr = reasonEl.value;
          let targetPos = hit.end;
          if (curStr[targetPos] !== '\n') {
            reasonEl.value = curStr.slice(0, targetPos) + '\n' + curStr.slice(targetPos);
            form.reason = reasonEl.value;
          }
          targetPos += 1;
          reasonEl.focus();
          reasonEl.setSelectionRange(targetPos, targetPos);
          autoResizeTextarea(reasonEl);
          reasonCursorHost.innerHTML = '';
          refreshLiveA4Preview(tabId);
        };
      }
    };

    // Tự mở rộng chiều cao ô Lý do ngay khi hiển thị
    autoResizeTextarea(reasonEl);

    reasonEl.onfocus = () => {
      autoResizeTextarea(reasonEl);
      if (Date.now() < (state.suppressReasonSuggestUntil || 0)) return;
      if (!reasonEl.value.trim().startsWith('=')) renderReasonSuggestDropdown(tabId, form, reasonEl.value);
    };
    reasonEl.onclick = () => {
      refreshCursorTablePrompt();
      if (!reasonEl.value.trim().startsWith('=')) renderReasonSuggestDropdown(tabId, form, reasonEl.value);
    };
    reasonEl.onkeyup = () => refreshCursorTablePrompt();
    reasonEl.ondblclick = () => {
      const hit = findTableMarkerAtCursor(reasonEl.value, reasonEl.selectionStart);
      if (hit) {
        const tbl = ensureFormReasonTables(form).find((t) => Number(t.num) === hit.num);
        if (tbl) openReasonTableModal(tabId, tbl.id, { isNew: false });
      }
    };
    reasonEl.oninput = (e) => {
      form.reason = e.target.value;
      autoResizeTextarea(reasonEl);
      updateReasonDerived();
      refreshReasonFormulaPreview();
      refreshCursorTablePrompt();
      if (form.reason.trim().startsWith('=')) {
        closeReasonSuggestDropdown(true);
      } else {
        renderReasonSuggestDropdown(tabId, form, form.reason);
      }
    };
    reasonEl.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey && reasonEl.value.includes('=')) {
        if (commitReasonFormulas(true)) {
          e.preventDefault();
          autoResizeTextarea(reasonEl);
        }
      }
    };
    reasonEl.onblur = () => {
      if (commitReasonFormulas(false)) autoResizeTextarea(reasonEl);
      const val = U.stripReasonTableMarkers(reasonEl.value || '').trim();
      if (val.length >= 5) autoRememberTabReason(tabId, val, true);
      setTimeout(() => {
        closeReasonSuggestDropdown();
        if (reasonCursorHost) reasonCursorHost.innerHTML = '';
      }, 180);
    };

    const saveReasonBtn = document.getElementById('saveReasonBtn');
    if (saveReasonBtn) {
      saveReasonBtn.onclick = async () => {
        const inp = document.getElementById('f_reason');
        const val = (inp ? inp.value : form.reason || '').trim();
        form.reason = val;
        if (!val) return showToast('Vui lòng nhập lý do công tác trước khi lưu', 'error');
        await autoRememberTabReason('tab3', val, false);
      };
    }
    const openReasonListBtn = document.getElementById('openReasonListBtn');
    if (openReasonListBtn) {
      openReasonListBtn.onclick = () => {
        openPresetPickerModal({
          title: '📝 Danh sách Lý do đi công tác đã lưu',
          items: getTabSavedReasons('tab3'),
          emptyText: 'Chưa có lý do đi công tác nào được lưu.',
          onSelect: (r) => {
            form.reason = r;
            form.courseName = U.extractCourseName(r);
            renderFormTabWorkspace(tabId);
          },
          onDelete: async (r) => {
            await deleteTabReasonSuggestion('tab3', r);
          }
        });
      };
    }

    // 6. Trip Dates
    const pickFrom = document.getElementById('pickFromDayBtn');
    if (pickFrom) pickFrom.onclick = () => openDayPickerPopup(form.fromMonth, form.fromYear, form.fromDay, (d) => { form.fromDay = d; renderFormTabWorkspace(tabId); });
    const pickTo = document.getElementById('pickToDayBtn');
    if (pickTo) pickTo.onclick = () => openDayPickerPopup(form.toMonth, form.toYear, form.toDay, (d) => { form.toDay = d; renderFormTabWorkspace(tabId); });
    ['fromMonth', 'fromYear', 'toMonth', 'toYear'].forEach((k) => {
      const inp = document.getElementById(`f_${k}`);
      if (inp) inp.oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });

    // Amount & Currency (V3.6: Hỗ trợ nhập công thức Excel trực tiếp như =150.000*4, =400.000-(10.000+20.000))
    const amtInp = document.getElementById('f_amount');
    const commitAmountFormula = () => {
      const raw = amtInp.value.trim();
      if (!raw.startsWith('=')) return false;
      const res = U.evaluateExcelFormula(raw);
      if (!res.ok) {
        showToast(`⚠️ Lỗi công thức số tiền: ${res.error}`, 'error', 2600);
        return false;
      }
      const rounded = Math.max(0, Math.round(res.value));
      form.amount = String(rounded);
      amtInp.value = U.formatNumberVN(form.amount);
      amtInp.classList.remove('formula-cell-editing');
      document.getElementById('f_amountWords').textContent = U.numberToVietnameseWords(form.amount, form.currency) || 'Nhập số tiền để tự động chuyển sang chữ...';
      refreshLiveA4Preview(tabId);
      showToast(`🧮 ${raw} = ${U.formatNumberVN(form.amount)} ${form.currency || 'VNĐ'}`, 'success', 1800);
      return true;
    };
    amtInp.oninput = (e) => {
      const raw = e.target.value;
      if (raw.trim().startsWith('=')) {
        amtInp.classList.add('formula-cell-editing');
        const res = U.evaluateExcelFormula(raw.trim());
        const wordsBox = document.getElementById('f_amountWords');
        if (res.ok) {
          const rounded = Math.max(0, Math.round(res.value));
          form.amount = String(rounded);
          if (wordsBox) {
            wordsBox.textContent = `🧮 = ${U.formatNumberVN(rounded)} ${form.currency || 'VNĐ'} (Nhấn Enter để điền) — ${U.numberToVietnameseWords(rounded, form.currency)}`;
          }
          refreshLiveA4Preview(tabId);
        } else if (wordsBox) {
          wordsBox.textContent = '🧮 Đang nhập công thức Excel (nhấn Enter hoặc rời ô để tính)...';
        }
        return;
      }
      amtInp.classList.remove('formula-cell-editing');
      const digits = applyFormattedNumberKeepingCaret(e.target, raw, false);
      form.amount = digits;
      document.getElementById('f_amountWords').textContent = U.numberToVietnameseWords(digits, form.currency) || 'Nhập số tiền để tự động chuyển sang chữ...';
      refreshLiveA4Preview(tabId);
    };
    amtInp.onkeydown = (e) => {
      if (e.key === 'Enter' && amtInp.value.trim().startsWith('=')) {
        e.preventDefault();
        commitAmountFormula();
      }
    };
    amtInp.onblur = () => {
      if (amtInp.value.trim().startsWith('=')) commitAmountFormula();
    };
    document.getElementById('f_currency').onchange = async (e) => {
      if (e.target.value === '__OTHER__') {
        e.target.value = form.currency || 'VNĐ';
        openIosPromptModal({
          title: '💱 Thêm đơn vị tiền tệ',
          message: 'Nhập đơn vị tiền tệ khác (VD: USD, EUR, JPY):',
          defaultValue: '',
          placeholder: 'VD: USD',
          confirmText: 'Lưu đơn vị',
          onConfirm: async (custom) => {
            if (custom && custom.trim()) {
              const val = custom.trim();
              form.currency = val;
              if (val !== 'VNĐ' && !state.presets.currencies.includes(val)) {
                state.presets.currencies.push(val);
                await persistAll(true);
                triggerImmediateSyncUp();
              }
            }
            renderFormTabWorkspace(tabId);
          }
        });
      } else {
        form.currency = e.target.value;
        document.getElementById('f_amountWords').textContent = U.numberToVietnameseWords(form.amount, form.currency) || '';
        refreshLiveA4Preview(tabId);
      }
    };

    ['dateDay', 'dateMonth', 'dateYear'].forEach((k) => {
      document.getElementById(`f_${k}`).oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });

    // Signers
    const dirSel = document.getElementById('f_directorRole');
    if (dirSel) {
      dirSel.onchange = (e) => {
        form.directorRole = e.target.value;
        const pos = getEffectivePositionsForUnit(form.unitKey);
        const newDirName = form.directorRole === 'Phó Giám đốc' ? pos.deputyDirector : pos.director;
        if (newDirName) form.signerDirector = newDirName;
        renderFormTabWorkspace(tabId);
      };
    }
    document.getElementById('f_showSignerNames').onchange = (e) => {
      form.showSignerNames = e.target.checked;
      if (form.showSignerNames) {
        applyPositionNamesToForm(form, true);
      }
      renderFormTabWorkspace(tabId);
    };
    ['signerDirector', 'signerAccountant', 'signerTreasurer', 'signerProposer'].forEach((k) => {
      const inp = document.getElementById(`f_${k}`);
      if (inp && !inp.readOnly) inp.oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });
    const fillPosBtn = document.getElementById('fillFromPosCfgBtn');
    if (fillPosBtn) {
      fillPosBtn.onclick = () => {
        applyPositionNamesToForm(form, true);
        renderFormTabWorkspace(tabId);
        showToast('Đã nạp tên người ký từ Mục Chức vụ trong Cài đặt!', 'success');
      };
    }

    document.querySelectorAll('[data-quick-sign]').forEach((btn) => {
      btn.onclick = () => {
        openDirectSignModal(tabId, ed.activeFormIdx, btn.dataset.quickSign, btn.dataset.quickLabel);
      };
    });

    // Attachments
    document.getElementById('f_hasAttachments').onchange = (e) => {
      ed.hasAttachments = e.target.checked;
      renderFormTabWorkspace(tabId);
    };
    const singleHalfCb = document.getElementById('f_singleAttHalf');
    if (singleHalfCb) {
      singleHalfCb.onchange = (e) => { ed.singleAttHalf = e.target.checked; refreshLiveA4Preview(tabId); };
    }
    const attachBtn = document.getElementById('attachFilesBtn');
    const attachInput = document.getElementById('attachFileInput');
    if (attachBtn && attachInput) {
      attachBtn.onclick = () => attachInput.click();
      attachInput.onchange = async () => {
        const files = Array.from(attachInput.files || []);
        if (!files.length) return;
        const newlyAdded = [];
        for (const file of files) {
          try {
            if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
              const pdfPages = await U.convertPdfToImages(file);
              for (const pg of pdfPages) {
                const attObj = { id: U.generateId('att'), ...pg, r2Key: '', r2Url: '' };
                await DB.saveBlob(attObj.id, attObj.dataUrl, { name: attObj.name, mime: attObj.mime });
                ed.attachments.push(attObj);
                newlyAdded.push(attObj);
              }
            } else if (file.type.startsWith('image/')) {
              const comp = await U.compressImageFile(file, CFG.MAX_IMAGE_SIZE_BYTES);
              const attObj = { id: U.generateId('att'), name: file.name, ...comp, r2Key: '', r2Url: '' };
              await DB.saveBlob(attObj.id, attObj.dataUrl, { name: attObj.name, mime: attObj.mime });
              ed.attachments.push(attObj);
              newlyAdded.push(attObj);
            }
          } catch (err) {
            showToast(`Lỗi tệp ${file.name}: ${err.message}`, 'error');
          }
        }
        attachInput.value = '';
        if (newlyAdded.length > 0) {
          await playUploadParticleAnimation(newlyAdded[0].dataUrl, newlyAdded[0].name, newlyAdded.length);
          renderFormTabWorkspace(tabId);
          showToast('Đính kèm tệp chứng từ thành công', 'success', 2800);
        }
      };
    }

    document.querySelectorAll('[data-view-att]').forEach((b) => {
      b.onclick = () => {
        const att = ed.attachments[Number(b.dataset.viewAtt)];
        if (!att) return;
        openModal({
          title: `Xem chứng từ: ${att.name}`,
          size: 'modal-lg',
          bodyHtml: `<div style="text-align:center;"><img src="${att.dataUrl}" style="max-width:100%;max-height:72vh;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,0.18);" /></div>`
        });
      };
    });
    document.querySelectorAll('[data-del-att]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.delAtt);
        showConfirmDelete('Xoá tệp chứng từ này khỏi biểu mẫu (đồng thời xoá trên R2 nếu đã lưu)?', async () => {
          const [removed] = ed.attachments.splice(idx, 1);
          if (removed) {
            await DB.deleteBlob(removed.id);
            if (removed.r2Key || removed.r2Url) {
              await SYNC.deleteAttachmentFromR2(removed.r2Key || removed.r2Url);
            }
            const editId = state.editingRecordId[tabId];
            if (editId) {
              const rec = state.records.find((r) => r.id === editId);
              if (rec && Array.isArray(rec.attachments)) {
                rec.attachments = rec.attachments.filter((a) => a.id !== removed.id);
                rec.updatedAt = Date.now();
                await persistAll(true);
                triggerImmediateSyncUp();
              }
            }
          }
          renderFormTabWorkspace(tabId);
          showToast('Đã xoá tệp đính kèm', 'success');
        });
      };
    });

    document.getElementById('saveDraftHistoryBtn').onclick = async () => {
      await saveCurrentEditorToHistory(tabId, 'Lưu hồ sơ');
      showToast('Đã lưu vào lịch sử!', 'success');
      showPostExportChoice(tabId, 'Đã lưu hồ sơ vào lịch sử — Bạn muốn xử lý dữ liệu đang nhập?');
    };

    document.getElementById('exportDocBtn').onclick = () => openExportPopup(tabId);
  }

  function openDayPickerPopup(month, year, currentDay, onSelect) {
    const m = Number(month) || (new Date().getMonth() + 1);
    const y = Number(year) || new Date().getFullYear();
    const totalDays = new Date(y, m, 0).getDate();
    openModal({
      title: `Chọn ngày (Tháng ${String(m).padStart(2, '0')}/${y})`,
      size: 'modal-sm',
      bodyHtml: `
        <div class="day-picker-grid">
          ${Array.from({ length: totalDays }, (_, i) => {
            const dStr = String(i + 1).padStart(2, '0');
            return `<button type="button" class="day-pick-btn ${Number(currentDay) === i + 1 ? 'active' : ''}" data-day="${dStr}">${i + 1}</button>`;
          }).join('')}
        </div>
      `,
      onMount: (root) => {
        root.querySelectorAll('.day-pick-btn').forEach((btn) => {
          btn.onclick = () => { closeModal(); onSelect(btn.dataset.day); };
        });
      }
    });
  }

  async function saveCurrentEditorToHistory(tabId, actionLabel = 'Xuất báo cáo', exportFmt = null) {
    const ed = ensureEditor(tabId);
    const first = ed.forms[0] || createEmptyForm(tabId);
    // Tự động lưu các lý do vừa nhập vào bộ nhớ gợi ý của đúng Tab đó
    for (const f of ed.forms) {
      if (f && f.reason && f.reason.trim().length >= 5) {
        await autoRememberTabReason(tabId, f.reason.trim(), true);
      }
    }
    const m = String(first.dateMonth || (new Date().getMonth() + 1)).padStart(2, '0');
    const y = String(first.dateYear || new Date().getFullYear());
    const monthKey = `${m}/${y}`;
    const unitShort = TPL.getUnitShortName(first);
    const totalAmount = ed.forms.reduce((s, f) => s + U.parseNumberVN(f.amount), 0);

    const existingId = state.editingRecordId[tabId];
    const oldRec = existingId ? state.records.find((r) => r.id === existingId) : null;

    const finalAttachments = [];
    if (ed.hasAttachments && ed.attachments.length > 0) {
      for (const att of ed.attachments) {
        const copy = { ...att };
        if (!copy.r2Key && copy.dataUrl) {
          const up = await SYNC.uploadAttachmentToR2(copy, state.currentUser.id);
          if (up.uploaded) {
            copy.r2Key = up.r2Key;
            copy.r2Url = up.r2Url;
            att.r2Key = up.r2Key;
            att.r2Url = up.r2Url;
          }
        }
        finalAttachments.push(copy);
      }
    }

    if (oldRec && Array.isArray(oldRec.attachments)) {
      const keepIds = new Set(finalAttachments.map((a) => a.id));
      for (const oldAtt of oldRec.attachments) {
        if (!keepIds.has(oldAtt.id) && (oldAtt.r2Key || oldAtt.r2Url)) {
          SYNC.deleteAttachmentFromR2(oldAtt.r2Key || oldAtt.r2Url);
        }
      }
    }

    const rec = {
      id: existingId || U.generateId('rec'),
      ownerId: state.currentUser.id,
      ownerName: state.currentUser.displayName,
      tabId,
      monthKey,
      unitShort,
      layoutMode: ed.layoutMode,
      hasAttachments: ed.hasAttachments,
      singleAttHalf: ed.singleAttHalf,
      forms: JSON.parse(JSON.stringify(ed.forms)),
      attachments: finalAttachments,
      totalAmount,
      currency: first.currency || 'VNĐ',
      exportFormats: (() => {
        const prev = oldRec ? normalizeExportFormats(oldRec) : [];
        if (exportFmt && ['docx', 'xlsx', 'pdf'].includes(exportFmt) && !prev.includes(exportFmt)) {
          return [...prev, exportFmt];
        }
        return prev;
      })(),
      updatedAt: Date.now()
    };

    const idx = state.records.findIndex((r) => r.id === rec.id);
    if (idx >= 0) state.records[idx] = rec;
    else state.records.unshift(rec);

    await persistAll(true);
    const tabName = (CFG.TABS.find((t) => t.id === tabId) || {}).name || tabId;
    const cleanAuditReason = U.stripReasonTableMarkers(first.reason || '') || 'Không ghi chú';
    await recordAudit(existingId ? 'edit' : 'export', `${actionLabel} [${tabName}] - ${unitShort} - ${U.formatNumberVN(totalAmount)} ${rec.currency} (${cleanAuditReason})`, { recordId: rec.id, tabId });
    renderHistoryPanel(tabId);
    triggerImmediateSyncUp();
    return rec;
  }

  function openExportPopup(tabId, existingRecord = null) {
    const labelMap = {
      tab1: 'Xuất đề nghị thanh toán (Chi phí đi lớp)',
      tab2: 'Xuất đề nghị thanh toán (Giảng viên phí)',
      tab3: 'Xuất thanh toán công tác phí',
      tab4: 'Xuất đề nghị tạm ứng'
    };
    openModal({
      title: labelMap[tabId] || 'Xuất biểu mẫu',
      size: 'modal-sm',
      bodyHtml: `
        <p style="margin-top:0;font-size:13.5px;color:var(--text-muted);">Chọn định dạng tệp muốn xuất (giữ nguyên toàn bộ chữ ký mực xanh 0,5mm và tự động lưu vào Lịch sử):</p>
        <div style="display:grid;gap:10px;">
          <button type="button" class="btn btn-primary" data-fmt="docx">📘 Xuất file Word (.docx)</button>
          <button type="button" class="btn btn-danger" data-fmt="pdf">📕 Xuất file PDF (.pdf)</button>
          <button type="button" class="btn btn-success" data-fmt="xlsx">📗 Xuất file Excel (.xlsx)</button>
        </div>
      `,
      onMount: (root) => {
        root.querySelectorAll('[data-fmt]').forEach((btn) => {
          btn.onclick = async () => {
            const fmt = btn.dataset.fmt;
            closeModal();
            try {
              let rec = existingRecord;
              if (!rec) {
                rec = await saveCurrentEditorToHistory(tabId, `Xuất ${fmt.toUpperCase()}`, fmt);
              } else {
                const fmts = normalizeExportFormats(rec);
                if (!fmts.includes(fmt)) {
                  rec.exportFormats = [...fmts, fmt];
                  rec.updatedAt = Date.now();
                  await persistAll(true);
                  renderHistoryPanel(tabId);
                  triggerImmediateSyncUp();
                }
              }
              const sig = state.currentUser ? state.currentUser.signature : '';
              const atts = await hydrateAttachments(rec.attachments || []);
              const baseName = buildExportFileBaseName(tabId);
              showToast(`Đang tạo tệp "${baseName}.${fmt}"...`, 'info', 2000);
              if (fmt === 'docx') await EXP.exportFormsToDocx(tabId, rec.forms, rec.layoutMode, sig, atts, rec.singleAttHalf, baseName);
              else if (fmt === 'pdf') await EXP.exportFormsToPdf(tabId, rec.forms, rec.layoutMode, sig, atts, rec.singleAttHalf, baseName);
              else if (fmt === 'xlsx') await EXP.exportFormsToXlsx(tabId, rec.forms, rec.layoutMode, sig, atts, baseName);
              showToast(`Xuất file "${baseName}.${fmt}" thành công!`, 'success');
              if (!existingRecord) {
                showPostExportChoice(tabId, `Đã xuất file "${baseName}.${fmt}" — Bạn muốn xử lý dữ liệu đang nhập?`);
              }
            } catch (err) {
              showToast('Lỗi xuất file: ' + err.message, 'error', 4000);
            }
          };
        });
      }
    });
  }

  async function hydrateAttachments(attList) {
    const out = [];
    for (const a of attList) {
      if (a.dataUrl) { out.push(a); continue; }
      const blob = await DB.getBlob(a.id);
      if (blob && blob.dataUrl) { out.push({ ...a, dataUrl: blob.dataUrl }); continue; }
      if (a.r2Url || a.r2Key) {
        const fetched = await SYNC.fetchAttachmentFromR2(a.r2Url || a.r2Key);
        if (fetched) {
          await DB.saveBlob(a.id, fetched, { name: a.name, mime: a.mime });
          out.push({ ...a, dataUrl: fetched });
        }
      }
    }
    return out;
  }

  // ==================== HISTORY PANEL ====================
  function renderHistoryPanel(tabId) {
    const panel = document.getElementById('historyPanelSection');
    if (!panel) return;
    const titleMap = {
      tab1: 'Lịch sử quyết toán chi phí đi lớp',
      tab2: 'Lịch sử đề nghị thanh toán giảng viên phí',
      tab3: 'Lịch sử thanh toán công tác phí',
      tab4: 'Lịch sử đề nghị tạm ứng'
    };

    const q = U.normalizeText(state.historySearch[tabId] || '');
    const fmtFilter = state.historyFormatFilter[tabId] || 'all';
    const items = getUserVisibleRecords(tabId).filter((r) => {
      if (fmtFilter !== 'all') {
        const fmts = normalizeExportFormats(r);
        if (fmtFilter === 'saved' && fmts.length > 0) return false;
        if (fmtFilter !== 'saved' && !fmts.includes(fmtFilter)) return false;
      }
      if (!q) return true;
      const hay = U.normalizeText([
        r.monthKey, r.unitShort,
        ...(r.forms || []).map((f) => `${f.fullName} ${f.reason} ${f.destination || ''} ${f.lecturerName || ''} ${f.amount}`)
      ].join(' '));
      return hay.includes(q);
    });

    const grouped = {};
    items.forEach((r) => {
      const mk = r.monthKey || 'Khác';
      const un = r.unitShort || 'CDMS';
      if (!grouped[mk]) grouped[mk] = {};
      if (!grouped[mk][un]) grouped[mk][un] = [];
      grouped[mk][un].push(r);
    });
    const monthKeys = Object.keys(grouped).sort((a, b) => {
      const [ma, ya] = a.split('/').map(Number);
      const [mb, yb] = b.split('/').map(Number);
      return (yb * 100 + mb) - (ya * 100 + ma);
    });

    panel.innerHTML = `
      <div class="history-search-row">
        <h3 class="card-title" style="font-size:16px;">🗂 ${titleMap[tabId]} (${items.length})</h3>
        <input class="input-ctl" id="historySearchInput" style="max-width:290px;" placeholder="🔍 Tìm nhanh theo tên, nội dung, số tiền..." value="${U.escapeHtml(state.historySearch[tabId] || '')}" />
      </div>
      <div class="history-filter-bar">
        ${[
          { k: 'all', lbl: 'Tất cả' },
          { k: 'docx', lbl: '📘 Word' },
          { k: 'xlsx', lbl: '📗 Excel' },
          { k: 'pdf', lbl: '📕 PDF' },
          { k: 'saved', lbl: '💾 Chỉ lưu' }
        ].map((f) => `<button type="button" class="history-filter-pill ${fmtFilter === f.k ? 'active' : ''}" data-hist-fmt="${f.k}">${f.lbl}</button>`).join('')}
      </div>
      ${monthKeys.length === 0 ? `<div class="field-hint" style="padding:14px 0;">Chưa có lịch sử nào phù hợp.</div>` : ''}
      ${monthKeys.map((mk) => {
        const cKey = `${tabId}_${mk}`;
        const isCollapsed = !!state.historyCollapsed[cKey];
        const unitMap = grouped[mk];
        const monthTotal = Object.values(unitMap).flat().reduce((s, x) => s + (x.totalAmount || 0), 0);
        return `
          <div class="history-month-group">
            <div class="history-month-header" data-toggle-month="${cKey}">
              <span>📅 Tháng ${U.escapeHtml(mk)} &nbsp;•&nbsp; <span style="color:var(--primary);">${U.formatNumberVN(monthTotal)} VNĐ</span></span>
              <span>${isCollapsed ? '▸ Mở rộng' : '▾ Thu gọn'}</span>
            </div>
            ${!isCollapsed ? Object.keys(unitMap).map((un) => `
              <div class="history-unit-sub">
                <div class="history-unit-label">🏢 Đơn vị: ${U.escapeHtml(un)} (${unitMap[un].length})</div>
                ${unitMap[un].map((rec) => {
                  const f0 = rec.forms[0] || {};
                  const cleanHistReason = U.stripReasonTableMarkers(f0.reason || '') || '(Chưa ghi lý do)';
                  const tblCnt = U.getActiveReasonTables(f0).length;
                  return `
                    <div class="history-item-card">
                      <div class="history-item-meta">
                        <div class="history-item-title">${U.escapeHtml(cleanHistReason)}${tblCnt ? ` <span class="fmt-badge fmt-docx">📊 ${tblCnt} bảng</span>` : ''}${renderExportFormatBadgesHtml(rec)}</div>
                        <div class="history-item-sub">
                          👤 ${U.escapeHtml(f0.fullName || '')} &nbsp;|&nbsp;
                          💰 <strong>${U.formatNumberVN(rec.totalAmount)} ${U.escapeHtml(rec.currency || 'VNĐ')}</strong> &nbsp;|&nbsp;
                          📄 ${rec.forms.length} biểu mẫu${rec.attachments && rec.attachments.length ? ` • 📎 ${rec.attachments.length} chứng từ` : ''} &nbsp;|&nbsp;
                          🕒 ${U.formatDateTimeVN(rec.updatedAt)}
                        </div>
                      </div>
                      <div class="history-item-actions">
                        <button type="button" class="btn btn-xs btn-glass" data-rec-view="${rec.id}">👁 Xem</button>
                        <button type="button" class="btn btn-xs btn-glass" data-rec-edit="${rec.id}">✏️ Sửa</button>
                        <button type="button" class="btn btn-xs btn-glass" data-rec-clone="${rec.id}" title="Nhân bản nhanh sang phiếu mới">📋 Nhân bản</button>
                        <button type="button" class="btn btn-xs btn-primary" data-rec-export="${rec.id}">📤 Xuất</button>
                        <button type="button" class="btn btn-xs btn-danger" data-rec-del="${rec.id}">🗑</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `).join('') : ''}
          </div>
        `;
      }).join('')}
    `;

    const sInp = document.getElementById('historySearchInput');
    if (sInp) {
      sInp.oninput = (e) => {
        state.historySearch[tabId] = e.target.value;
        const pos = e.target.selectionStart;
        renderHistoryPanel(tabId);
        const re = document.getElementById('historySearchInput');
        if (re) { re.focus(); re.setSelectionRange(pos, pos); }
      };
    }

    panel.querySelectorAll('[data-hist-fmt]').forEach((btn) => {
      btn.onclick = () => {
        state.historyFormatFilter[tabId] = btn.dataset.histFmt;
        renderHistoryPanel(tabId);
      };
    });

    panel.querySelectorAll('[data-toggle-month]').forEach((el) => {
      el.onclick = () => {
        const k = el.dataset.toggleMonth;
        state.historyCollapsed[k] = !state.historyCollapsed[k];
        renderHistoryPanel(tabId);
      };
    });

    panel.querySelectorAll('[data-rec-view]').forEach((b) => {
      b.onclick = async () => {
        const rec = state.records.find((r) => r.id === b.dataset.recView);
        if (!rec) return;
        const atts = await hydrateAttachments(rec.attachments || []);
        const html = TPL.renderDocumentPagesHtml(tabId, rec.forms, rec.layoutMode, state.currentUser.signature, atts, rec.singleAttHalf, false);
        openScaledA4Modal({
          title: '👁 Xem lại hồ sơ lịch sử',
          htmlPages: html,
          tabId: null,
          interactive: false
        });
      };
    });

    panel.querySelectorAll('[data-rec-edit]').forEach((b) => {
      b.onclick = async () => {
        const rec = state.records.find((r) => r.id === b.dataset.recEdit);
        if (!rec) return;
        const atts = await hydrateAttachments(rec.attachments || []);
        state.editingRecordId[tabId] = rec.id;
        state.editors[tabId] = {
          layoutMode: rec.layoutMode || 'two',
          forms: JSON.parse(JSON.stringify(rec.forms)),
          activeFormIdx: 0,
          hasAttachments: !!rec.hasAttachments && atts.length > 0,
          singleAttHalf: !!rec.singleAttHalf,
          attachments: atts
        };
        renderFormTabWorkspace(tabId, { scrollPreviewToActive: true });
        const lp = document.getElementById('splitLeftPane');
        if (lp) lp.scrollTo({ top: 0, behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('Đã nạp hồ sơ để chỉnh sửa', 'info');
      };
    });

    panel.querySelectorAll('[data-rec-clone]').forEach((b) => {
      b.onclick = () => {
        const rec = state.records.find((r) => r.id === b.dataset.recClone);
        if (!rec) return;
        const today = U.getTodayParts();
        const clonedForms = JSON.parse(JSON.stringify(rec.forms)).map((f) => ({
          ...f,
          id: U.generateId('frm'),
          dateDay: today.day,
          dateMonth: today.month,
          dateYear: today.year
        }));
        state.editingRecordId[tabId] = null;
        state.editors[tabId] = {
          layoutMode: rec.layoutMode || 'two',
          forms: clonedForms,
          activeFormIdx: 0,
          hasAttachments: false,
          singleAttHalf: false,
          attachments: []
        };
        renderFormTabWorkspace(tabId, { scrollPreviewToActive: true });
        const lp = document.getElementById('splitLeftPane');
        if (lp) lp.scrollTo({ top: 0, behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('Đã nhân bản nhanh! Bạn chỉ cần sửa ngày & số tiền.', 'success');
      };
    });

    panel.querySelectorAll('[data-rec-export]').forEach((b) => {
      b.onclick = () => {
        const rec = state.records.find((r) => r.id === b.dataset.recExport);
        if (rec) openExportPopup(tabId, rec);
      };
    });

    panel.querySelectorAll('[data-rec-del]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.recDel;
        showConfirmDelete('Bạn có chắc chắn muốn xoá hồ sơ quyết toán này (đồng thời xoá tệp đính kèm trên R2)?', async () => {
          const rec = state.records.find((r) => r.id === id);
          if (rec && Array.isArray(rec.attachments)) {
            for (const att of rec.attachments) {
              await DB.deleteBlob(att.id);
              if (att.r2Key || att.r2Url) {
                await SYNC.deleteAttachmentFromR2(att.r2Key || att.r2Url);
              }
            }
          }
          addTombstone('record', id, rec ? rec.ownerId : state.currentUser.id);
          state.records = state.records.filter((r) => r.id !== id);
          if (state.editingRecordId[tabId] === id) state.editingRecordId[tabId] = null;
          await persistAll(true);
          await recordAudit('delete', `Xoá hồ sơ lịch sử [${tabId}] (${rec?.forms?.[0]?.reason || id})`);
          renderHistoryPanel(tabId);
          triggerImmediateSyncUp();
          showToast('Đã xoá hồ sơ & tệp đính kèm liên quan', 'success');
        });
      };
    });
  }

  // ==================== TAB 2: SHARED LECTURER FEES POPUP TABLE ====================
  function openLecturerFeeModal(tabId) {
    const tbl = state.lecturerTable;
    function renderTableHtml() {
      return `
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;align-items:center;justify-content:space-between;">
          <span class="field-hint">Bảng dùng chung toàn nhóm — đồng bộ tự động qua máy chủ</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs btn-primary" id="lecAddRowBtn">+ Thêm hàng</button>
            <button type="button" class="btn btn-xs btn-glass" id="lecAddColBtn">+ Thêm cột</button>
            <button type="button" class="btn btn-xs btn-glass" id="lecDelColBtn">- Xoá cột cuối</button>
          </div>
        </div>
        <div class="sched-table-wrap">
          <table class="sched-edit-table" style="min-width:680px;">
            <thead>
              <tr>
                ${tbl.columns.map((c, ci) => `<th><input class="sched-cell-input center" style="font-weight:800;" data-col-head="${ci}" value="${U.escapeHtml(c)}" /></th>`).join('')}
                <th style="width:120px;">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${tbl.rows.length === 0 ? `<tr><td colspan="${tbl.columns.length + 1}" class="ta-center field-hint" style="padding:18px;">Chưa có giảng viên nào. Bấm "+ Thêm hàng" để nhập.</td></tr>` : ''}
              ${tbl.rows.map((row, ri) => `
                <tr>
                  ${tbl.columns.map((_, ci) => `
                    <td><input class="sched-cell-input ${ci === 0 || ci === 2 || ci === 4 ? 'center' : ''}" data-lec-r="${ri}" data-lec-c="${ci}" value="${U.escapeHtml(ci === 0 ? String(ri + 1) : (row[ci] || ''))}" ${ci === 0 ? 'readonly' : ''} /></td>
                  `).join('')}
                  <td class="ta-center">
                    <button type="button" class="btn btn-xs btn-success" data-lec-use="${ri}" title="Điền nhanh vào biểu mẫu">Chọn</button>
                    <button type="button" class="btn btn-xs btn-danger" data-lec-del="${ri}" title="Xoá hàng">✕</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    openModal({
      title: '📋 Bảng Giảng viên phí',
      size: 'modal-lg',
      bodyHtml: `<div id="lecModalWrap">${renderTableHtml()}</div>`,
      footerHtml: `
        <button type="button" class="btn btn-glass" data-close-modal>Đóng</button>
        <button type="button" class="btn btn-primary" id="saveLecTableBtn">💾 Lưu bảng</button>
      `,
      onMount: (root) => {
        function bindInner() {
          const wrap = root.querySelector('#lecModalWrap');
          wrap.querySelectorAll('[data-col-head]').forEach((inp) => {
            inp.oninput = () => { tbl.columns[Number(inp.dataset.colHead)] = inp.value; };
          });
          wrap.querySelectorAll('[data-lec-r]').forEach((inp) => {
            const ri = Number(inp.dataset.lecR);
            const ci = Number(inp.dataset.lecC);
            const commitLecFormula = () => {
              if (!inp.value.includes('=')) return false;
              const res = U.evaluateFormulasInText(inp.value, { isCurrency: ci === 2, tableContext: { rows: tbl.rows, costColIdx: 2 } });
              if (res.changed) {
                tbl.rows[ri][ci] = res.text;
                inp.value = res.text;
                return true;
              }
              return false;
            };
            inp.oninput = () => { tbl.rows[ri][ci] = inp.value; };
            inp.onkeydown = (e) => {
              if (e.key === 'Enter' && inp.value.includes('=')) {
                if (commitLecFormula()) e.preventDefault();
              }
            };
            inp.onblur = () => { commitLecFormula(); };
          });
          wrap.querySelector('#lecAddRowBtn').onclick = () => {
            const today = U.getTodayParts();
            const newRow = tbl.columns.map((_, i) => (i === 4 ? `${today.day}/${today.month}/${today.year}` : ''));
            tbl.rows.push(newRow);
            wrap.innerHTML = renderTableHtml();
            bindInner();
          };
          wrap.querySelector('#lecAddColBtn').onclick = () => {
            openIosPromptModal({
              title: '➕ Thêm cột mới',
              message: 'Nhập tên cột mới cho bảng Giảng viên phí:',
              defaultValue: '',
              placeholder: 'VD: Số điện thoại, Ghi chú...',
              confirmText: 'Thêm cột',
              onConfirm: (colName) => {
                if (!colName || !colName.trim()) return;
                tbl.columns.push(colName.trim());
                tbl.rows.forEach((r) => r.push(''));
                wrap.innerHTML = renderTableHtml();
                bindInner();
              }
            });
          };
          wrap.querySelector('#lecDelColBtn').onclick = async () => {
            if (tbl.columns.length <= 5) return showToast('Không thể xoá 5 cột mặc định', 'error');
            const colName = tbl.columns[tbl.columns.length - 1];
            await playDeleteTrashAnimation(`Cột "${colName}"`, 'Xoá cột khỏi bảng Giảng viên phí');
            tbl.columns.pop();
            tbl.rows.forEach((r) => r.pop());
            wrap.innerHTML = renderTableHtml();
            bindInner();
          };
          wrap.querySelectorAll('[data-lec-del]').forEach((btn) => {
            btn.onclick = async () => {
              const ri = Number(btn.dataset.lecDel);
              const lecLabel = (tbl.rows[ri] && tbl.rows[ri][1]) || `Hàng ${ri + 1}`;
              await playDeleteTrashAnimation(lecLabel, 'Xoá khỏi bảng Giảng viên phí');
              tbl.rows.splice(ri, 1);
              wrap.innerHTML = renderTableHtml();
              bindInner();
            };
          });
          wrap.querySelectorAll('[data-lec-use]').forEach((btn) => {
            btn.onclick = () => {
              const row = tbl.rows[Number(btn.dataset.lecUse)];
              const ed = ensureEditor(tabId);
              const f = ed.forms[ed.activeFormIdx];
              if (row[1]) {
                f.lecturerName = row[1].trim();
                f.lecturerManual = false;
              }
              if (row[2]) f.amount = String(row[2]).replace(/[^\d]/g, '');
              if (row[3]) {
                f.reason = `Thanh toán giảng viên phí chuyên đề: ${row[3]}${row[1] ? ` - GV ${row[1].trim()}` : ''}`;
                f.courseName = row[3];
              }
              closeModal();
              renderFormTabWorkspace(tabId);
              showToast('Đã điền thông tin giảng viên vào biểu mẫu!', 'success');
            };
          });
        }
        bindInner();

        root.querySelector('#saveLecTableBtn').onclick = async () => {
          tbl.updatedAt = Date.now();
          await persistAll(true);
          triggerImmediateSyncUp();
          await recordAudit('edit', `Cập nhật bảng Giảng viên phí dùng chung (${tbl.rows.length} dòng)`);
          closeModal();
          showToast('Đã lưu bảng Giảng viên phí!', 'success');
        };
      }
    });
  }

  // ==================== TAB 5: LỊCH CÔNG TÁC ====================
  function getScheduleKey(m, y) {
    return `${y}-${String(m).padStart(2, '0')}`;
  }

  function loadOrBuildScheduleDraft(month, year, forceExtract = false) {
    const key = getScheduleKey(month, year);
    const mine = getUserVisibleSchedules();
    const existingDraft = mine.find((s) => s.monthKey === key && !s.isHistory);
    if (!forceExtract && existingDraft && Array.isArray(existingDraft.rows)) {
      state.schedRows = JSON.parse(JSON.stringify(existingDraft.rows));
    } else {
      state.schedRows = SCHED.buildRowsFromRecords(getUserVisibleRecords(), month, year, state.allowanceRules, { allowDateRange: state.schedAllowDateRange });
    }
  }

  async function saveScheduleDraft(lightOnly = false) {
    if (state.schedSaveTimer) {
      clearTimeout(state.schedSaveTimer);
      state.schedSaveTimer = null;
    }
    const key = getScheduleKey(state.schedMonth, state.schedYear);
    if (state.schedEditingHistoryId) {
      const hist = state.schedules.find((s) => s.id === state.schedEditingHistoryId);
      if (hist) {
        hist.rows = JSON.parse(JSON.stringify(state.schedRows));
        hist.updatedAt = Date.now();
        if (lightOnly) {
          await DB.set('schedules', state.schedules);
          SYNC.markDirty();
        } else {
          await persistAll(true);
        }
        return hist;
      }
    }
    let draft = state.schedules.find((s) => s.ownerId === state.currentUser.id && s.monthKey === key && !s.isHistory);
    if (!draft) {
      draft = {
        id: U.generateId('sch'),
        ownerId: state.currentUser.id,
        ownerName: state.currentUser.displayName,
        monthKey: key,
        month: state.schedMonth,
        year: state.schedYear,
        isHistory: false,
        rows: [],
        updatedAt: Date.now()
      };
      state.schedules.push(draft);
    }
    draft.rows = JSON.parse(JSON.stringify(state.schedRows));
    draft.updatedAt = Date.now();
    if (lightOnly) {
      await DB.set('schedules', state.schedules);
      SYNC.markDirty();
    } else {
      await persistAll(true);
    }
    return draft;
  }

  function scheduleDebouncedDraftSave() {
    if (state.schedSaveTimer) clearTimeout(state.schedSaveTimer);
    state.schedSaveTimer = setTimeout(() => {
      state.schedSaveTimer = null;
      saveScheduleDraft(true).catch(() => {});
    }, 380);
  }

  async function archiveScheduleToHistory(month, year, rows, isAuto = false) {
    const key = getScheduleKey(month, year);
    let hist = state.schedules.find((s) => s.ownerId === state.currentUser.id && s.monthKey === key && s.isHistory);
    if (hist) {
      hist.rows = JSON.parse(JSON.stringify(rows));
      hist.updatedAt = Date.now();
    } else {
      hist = {
        id: U.generateId('schh'),
        ownerId: state.currentUser.id,
        ownerName: state.currentUser.displayName,
        monthKey: key,
        month: Number(month),
        year: Number(year),
        isHistory: true,
        autoArchived: isAuto,
        rows: JSON.parse(JSON.stringify(rows)),
        updatedAt: Date.now()
      };
      state.schedules.unshift(hist);
    }
    await persistAll(true);
    await recordAudit('export', `${isAuto ? 'Tự động chốt' : 'Xuất'} Lịch công tác Tháng ${String(month).padStart(2, '0')}/${year} sang lịch sử`);
    triggerImmediateSyncUp();
    return hist;
  }

  async function checkClientAutoArchiveSchedule() {
    if (!state.currentUser) return;
    const archivedKeys = new Set(getUserVisibleSchedules().filter((s) => s.isHistory).map((s) => s.monthKey));
    const check = SCHED.shouldAutoArchiveNow(archivedKeys);
    if (check) {
      const rows = SCHED.buildRowsFromRecords(getUserVisibleRecords(), check.month, check.year, state.allowanceRules, { allowDateRange: state.schedAllowDateRange });
      if (rows.length > 0) {
        await archiveScheduleToHistory(check.month, check.year, rows, true);
      }
    }
  }

  function renderTab5Workspace() {
    const ws = document.getElementById('mainWorkspace');
    if (!state.schedEditingHistoryId) {
      loadOrBuildScheduleDraft(state.schedMonth, state.schedYear, false);
    }

    const totalAllowance = state.schedRows.reduce((s, r) => s + U.parseNumberVN(r.allowance), 0);
    const histItems = getUserVisibleSchedules().filter((s) => s.isHistory);
    const byYear = {};
    histItems.forEach((h) => {
      const y = String(h.year || (h.monthKey || '').split('-')[0] || new Date().getFullYear());
      if (!byYear[y]) byYear[y] = [];
      byYear[y].push(h);
    });
    const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

    ws.innerHTML = `
      <div class="glass-panel workspace-card">
        <div class="card-header-bar">
          <h2 class="card-title">${TAB_ICONS.calendar} Lịch công tác — Tháng ${String(state.schedMonth).padStart(2, '0')}/${state.schedYear}</h2>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <select class="select-ctl" id="schedMonthSel" style="width:110px;">
              ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${state.schedMonth === i + 1 ? 'selected' : ''}>Tháng ${i + 1}</option>`).join('')}
            </select>
            <input class="input-ctl" id="schedYearInp" type="number" style="width:88px;" value="${state.schedYear}" />
            <button type="button" class="btn btn-sm btn-glass" id="reExtractSchedBtn">🔄 Trích xuất từ Tab 1–3</button>
            <button type="button" class="btn btn-sm btn-primary" id="addSchedRowBtn">+ Thêm dòng</button>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding:7px 11px;border-radius:11px;background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.28);font-size:12px;">
          <span>📌 Chỉ trích xuất các lớp <strong>có Giấy đề nghị Giảng viên phí (Tab 2)</strong> — tự ghép theo Tên khóa + Đơn vị + Tên giảng viên + Ngày.</span>
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="schedAllowRangeCb" ${state.schedAllowDateRange ? 'checked' : ''} /> Ghép ngày GV phí trong khoảng Từ ngày – Đến ngày công tác
          </label>
        </div>

        ${state.schedEditingHistoryId ? `
          <div style="margin-bottom:10px;padding:8px 12px;border-radius:10px;background:rgba(245,158,11,0.14);display:flex;justify-content:space-between;align-items:center;">
            <strong>Đang chỉnh sửa Lịch công tác trong Lịch sử (Tháng ${String(state.schedMonth).padStart(2, '0')}/${state.schedYear})</strong>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-xs btn-success" id="overwriteHistSchedBtn">💾 Lưu đè lịch sử</button>
              <button type="button" class="btn btn-xs btn-glass" id="exitEditHistSchedBtn">Quay về tháng hiện tại</button>
            </div>
          </div>` : ''}

        <div class="sched-table-wrap">
          <table class="sched-edit-table">
            <thead>
              <tr>
                <th style="width:44px;">TT</th>
                <th style="width:62px;">Ngày</th>
                <th style="width:64px;">Thứ</th>
                <th style="width:180px;">Đơn vị công tác</th>
                <th style="width:155px;">Tên giảng viên</th>
                <th style="min-width:210px;">Nội dung giảng dạy</th>
                <th style="width:92px;">Pháp nhân</th>
                <th style="width:105px;">Công tác phí</th>
                <th style="width:110px;">Ghi chú</th>
                <th style="width:44px;"></th>
              </tr>
            </thead>
            <tbody>
              ${state.schedRows.length === 0 ? `<tr><td colspan="10" class="ta-center field-hint" style="padding:20px;">Chưa có dữ liệu tháng này. Bấm "🔄 Trích xuất từ Tab 1–3" hoặc "+ Thêm dòng".</td></tr>` : ''}
              ${state.schedRows.map((r, idx) => `
                <tr>
                  <td class="ta-center"><strong>${idx + 1}</strong></td>
                  <td><input class="sched-cell-input center" data-sr="${idx}" data-sf="day" value="${U.escapeHtml(r.day || '')}" /></td>
                  <td><input class="sched-cell-input center" data-sr="${idx}" data-sf="weekday" value="${U.escapeHtml(r.weekday || '')}" /></td>
                  <td><input class="sched-cell-input center" data-sr="${idx}" data-sf="unit" value="${U.escapeHtml(r.unit || '')}" /></td>
                  <td><input class="sched-cell-input" style="text-align:justify;" data-sr="${idx}" data-sf="lecturer" value="${U.escapeHtml(r.lecturer || '')}" /></td>
                  <td><input class="sched-cell-input" style="text-align:justify;" data-sr="${idx}" data-sf="content" value="${U.escapeHtml(r.content || '')}" /></td>
                  <td><input class="sched-cell-input center" data-sr="${idx}" data-sf="legalEntity" value="${U.escapeHtml(r.legalEntity || '')}" /></td>
                  <td><input class="sched-cell-input center" data-sr="${idx}" data-sf="allowance" value="${U.escapeHtml(r.allowance || '')}" /></td>
                  <td><input class="sched-cell-input" data-sr="${idx}" data-sf="note" value="${U.escapeHtml(r.note || '')}" /></td>
                  <td class="ta-center"><button type="button" class="btn btn-xs btn-danger" data-sdel="${idx}">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;">
          <div style="font-size:14px;font-weight:700;">
            Tổng công tác phí tháng: <span style="color:var(--primary);">${U.formatNumberVN(totalAllowance)} VNĐ</span>
            <span class="field-hint" style="margin-left:8px;">(Tự chốt sang lịch sử lúc 23:00 ngày cuối tháng)</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-primary" id="exportSchedFileBtn">📤 Xuất lịch công tác (Word / Excel / PDF)</button>
            <button type="button" class="btn btn-success" id="pushSchedHistoryBtn">🗂 Xuất lịch sử</button>
          </div>
        </div>
        <div id="postActionChoiceHost">${renderPostExportChoiceHtml('tab5')}</div>
      </div>

      <section class="glass-panel history-panel">
        <div class="card-header-bar">
          <h3 class="card-title" style="font-size:16.5px;">📚 Lịch sử Lịch công tác (Theo Năm / Tháng)</h3>
        </div>
        ${years.length === 0 ? `<div class="field-hint">Chưa có lịch công tác nào được lưu trong lịch sử.</div>` : ''}
        ${years.map((yr) => {
          const yrOpen = state.schedCollapsed[`yr_${yr}`] !== false;
          const monthsList = byYear[yr].sort((a, b) => Number(b.month) - Number(a.month));
          return `
            <div class="history-month-group">
              <div class="history-month-header">
                <span>📆 Năm ${U.escapeHtml(yr)} (${monthsList.length} tháng)</span>
                <label class="ios-switch" title="Thu gọn / Mở rộng năm">
                  <input type="checkbox" class="sched-yr-toggle" data-yr="${yr}" ${yrOpen ? 'checked' : ''} />
                  <span class="ios-slider"></span>
                </label>
              </div>
              ${yrOpen ? monthsList.map((item) => {
                const mOpen = state.schedCollapsed[`m_${item.id}`] !== false;
                const sum = (item.rows || []).reduce((s, r) => s + U.parseNumberVN(r.allowance), 0);
                return `
                  <div class="history-unit-sub">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">
                      <strong>Tháng ${String(item.month).padStart(2, '0')}/${yr} — ${(item.rows || []).length} dòng (${U.formatNumberVN(sum)} VNĐ) ${item.autoArchived ? '<span class="account-pill-badge">Tự động 23h</span>' : ''}${renderExportFormatBadgesHtml(item)}</strong>
                      <label class="ios-switch" title="Thu gọn / Mở rộng tháng">
                        <input type="checkbox" class="sched-m-toggle" data-mid="${item.id}" ${mOpen ? 'checked' : ''} />
                        <span class="ios-slider"></span>
                      </label>
                    </div>
                    ${mOpen ? `
                      <div class="history-item-actions">
                        <button type="button" class="btn btn-xs btn-glass" data-sh-edit="${item.id}">✏️ Sửa &amp; Lưu đè</button>
                        <button type="button" class="btn btn-xs btn-primary" data-sh-dl="${item.id}">📥 Tải về (Word/Excel/PDF)</button>
                        <button type="button" class="btn btn-xs btn-danger" data-sh-del="${item.id}">🗑 Xoá</button>
                      </div>` : ''}
                  </div>
                `;
              }).join('') : ''}
            </div>
          `;
        }).join('')}
      </section>
    `;

    document.getElementById('schedMonthSel').onchange = (e) => {
      state.schedEditingHistoryId = null;
      state.schedMonth = Number(e.target.value);
      renderTab5Workspace();
    };
    document.getElementById('schedYearInp').onchange = (e) => {
      state.schedEditingHistoryId = null;
      state.schedYear = Number(e.target.value) || new Date().getFullYear();
      renderTab5Workspace();
    };
    const rangeCb = document.getElementById('schedAllowRangeCb');
    if (rangeCb) {
      rangeCb.onchange = async () => {
        state.schedAllowDateRange = rangeCb.checked;
        loadOrBuildScheduleDraft(state.schedMonth, state.schedYear, true);
        await saveScheduleDraft();
        renderTab5Workspace();
      };
    }
    document.getElementById('reExtractSchedBtn').onclick = async () => {
      loadOrBuildScheduleDraft(state.schedMonth, state.schedYear, true);
      await saveScheduleDraft();
      renderTab5Workspace();
      showToast(`Đã trích xuất ${state.schedRows.length} dòng (đã lọc theo hồ sơ Giảng viên phí)!`, 'success');
    };
    document.getElementById('addSchedRowBtn').onclick = async () => {
      const today = U.getTodayParts();
      state.schedRows.push({
        id: U.generateId('row'),
        day: today.day,
        weekday: U.getVietnameseWeekday(state.schedYear, state.schedMonth, today.day),
        unit: '', lecturer: '', content: '', legalEntity: 'CDMS', allowance: '', note: ''
      });
      await saveScheduleDraft();
      renderTab5Workspace();
    };

    ws.querySelectorAll('[data-sr]').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.sr);
        const field = inp.dataset.sf;
        if (!state.schedRows[idx]) return;
        state.schedRows[idx][field] = inp.value;
        if (field === 'day') {
          const wd = SCHED.formatWeekdayForDayInput(state.schedYear, state.schedMonth, inp.value);
          state.schedRows[idx].weekday = wd;
          const wdInp = ws.querySelector(`[data-sr="${idx}"][data-sf="weekday"]`);
          if (wdInp) wdInp.value = wd;
        }
        if (field === 'unit') {
          const val = inp.value;
          if (state.schedUnitLookupTimer) clearTimeout(state.schedUnitLookupTimer);
          state.schedUnitLookupTimer = setTimeout(async () => {
            const res = await U.resolveDestinationAllowance(val, state.allowanceRules);
            if (state.schedRows[idx] && state.schedRows[idx].unit === val) {
              state.schedRows[idx].allowance = res.amount;
              const feeInp = ws.querySelector(`[data-sr="${idx}"][data-sf="allowance"]`);
              if (feeInp) feeInp.value = res.amount;
              scheduleDebouncedDraftSave();
            }
          }, 520);
        }
        scheduleDebouncedDraftSave();
      };
      const commitSchedFormula = async () => {
        if (!inp.value.includes('=')) return false;
        const idx = Number(inp.dataset.sr);
        const field = inp.dataset.sf;
        const res = U.evaluateFormulasInText(inp.value, { isCurrency: field === 'allowance' });
        if (res.changed) {
          state.schedRows[idx][field] = res.text;
          inp.value = res.text;
          await saveScheduleDraft(true);
          if (field === 'allowance') renderTab5Workspace();
          return true;
        }
        return false;
      };
      inp.onkeydown = async (e) => {
        if (e.key === 'Enter' && inp.value.includes('=')) {
          e.preventDefault();
          await commitSchedFormula();
        }
      };
      inp.onblur = async () => {
        const applied = await commitSchedFormula();
        if (!applied && state.schedSaveTimer) {
          await saveScheduleDraft(true);
        }
      };
    });

    ws.querySelectorAll('[data-sdel]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.sdel);
        showConfirmDelete('Xoá dòng này khỏi Lịch công tác?', async () => {
          state.schedRows.splice(idx, 1);
          await saveScheduleDraft();
          renderTab5Workspace();
        });
      };
    });

    const owBtn = document.getElementById('overwriteHistSchedBtn');
    if (owBtn) {
      owBtn.onclick = async () => {
        await saveScheduleDraft();
        showToast('Đã lưu đè vào lịch sử công tác!', 'success');
        renderTab5Workspace();
      };
    }
    const exBtn = document.getElementById('exitEditHistSchedBtn');
    if (exBtn) {
      exBtn.onclick = () => {
        state.schedEditingHistoryId = null;
        state.schedMonth = new Date().getMonth() + 1;
        state.schedYear = new Date().getFullYear();
        renderTab5Workspace();
      };
    }

    bindPostExportChoiceEvents('tab5');
    document.getElementById('exportSchedFileBtn').onclick = () => openScheduleExportPopup(state.schedMonth, state.schedYear, state.schedRows);
    document.getElementById('pushSchedHistoryBtn').onclick = async () => {
      await archiveScheduleToHistory(state.schedMonth, state.schedYear, state.schedRows, false);
      state.postExportChoice.tab5 = { label: 'Đã lưu Lịch công tác vào lịch sử — Bạn muốn xử lý dữ liệu đang nhập?', ts: Date.now() };
      renderTab5Workspace();
      showToast('Đã xuất Lịch công tác sang Lịch sử!', 'success');
    };

    ws.querySelectorAll('.sched-yr-toggle').forEach((cb) => {
      cb.onchange = () => { state.schedCollapsed[`yr_${cb.dataset.yr}`] = cb.checked; renderTab5Workspace(); };
    });
    ws.querySelectorAll('.sched-m-toggle').forEach((cb) => {
      cb.onchange = () => { state.schedCollapsed[`m_${cb.dataset.mid}`] = cb.checked; renderTab5Workspace(); };
    });

    ws.querySelectorAll('[data-sh-edit]').forEach((b) => {
      b.onclick = () => {
        const item = state.schedules.find((s) => s.id === b.dataset.shEdit);
        if (!item) return;
        state.schedEditingHistoryId = item.id;
        state.schedMonth = item.month;
        state.schedYear = item.year;
        state.schedRows = JSON.parse(JSON.stringify(item.rows || []));
        renderTab5Workspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });
    ws.querySelectorAll('[data-sh-dl]').forEach((b) => {
      b.onclick = () => {
        const item = state.schedules.find((s) => s.id === b.dataset.shDl);
        if (item) openScheduleExportPopup(item.month, item.year, item.rows || [], item.id);
      };
    });
    ws.querySelectorAll('[data-sh-del]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.shDel;
        showConfirmDelete('Xoá bản lịch sử Lịch công tác này?', async () => {
          const item = state.schedules.find((s) => s.id === id);
          addTombstone('schedule', id, item ? item.ownerId : state.currentUser.id);
          state.schedules = state.schedules.filter((s) => s.id !== id);
          if (state.schedEditingHistoryId === id) state.schedEditingHistoryId = null;
          await persistAll(true);
          renderTab5Workspace();
          triggerImmediateSyncUp();
          showToast('Đã xoá lịch sử công tác', 'success');
        });
      };
    });
  }

  function openScheduleExportPopup(month, year, rows, histId = null) {
    openModal({
      title: `Xuất Lịch công tác Tháng ${String(month).padStart(2, '0')}/${year}`,
      size: 'modal-sm',
      bodyHtml: `
        <div style="display:grid;gap:10px;">
          <button type="button" class="btn btn-primary" data-sfmt="docx">📘 Xuất file Word (.docx)</button>
          <button type="button" class="btn btn-success" data-sfmt="xlsx">📗 Xuất file Excel (.xlsx)</button>
          <button type="button" class="btn btn-danger" data-sfmt="pdf">📕 Xuất file PDF (.pdf)</button>
        </div>
      `,
      onMount: (root) => {
        root.querySelectorAll('[data-sfmt]').forEach((btn) => {
          btn.onclick = async () => {
            const fmt = btn.dataset.sfmt;
            closeModal();
            try {
              const histItem = histId
                ? state.schedules.find((s) => s.id === histId)
                : await archiveScheduleToHistory(month, year, rows, false);
              if (histItem) {
                const fmts = normalizeExportFormats(histItem);
                if (!fmts.includes(fmt)) {
                  histItem.exportFormats = [...fmts, fmt];
                  histItem.updatedAt = Date.now();
                  await persistAll(true);
                  triggerImmediateSyncUp();
                }
                renderTab5Workspace();
              }
              const base = buildExportFileBaseName('tab5');
              showToast(`Đang xuất file "${base}.${fmt}"...`, 'info', 1800);
              if (fmt === 'docx') await EXP.exportScheduleToDocx(month, year, rows, base);
              else if (fmt === 'xlsx') await EXP.exportScheduleToXlsx(month, year, rows, base);
              else if (fmt === 'pdf') await EXP.exportScheduleToPdf(month, year, rows, base);
              showToast(`Xuất file "${base}.${fmt}" thành công!`, 'success');
              if (!histId) {
                showPostExportChoice('tab5', `Đã xuất file "${base}.${fmt}" — Bạn muốn xử lý dữ liệu đang nhập?`);
              }
            } catch (err) {
              showToast('Lỗi xuất file: ' + err.message, 'error');
            }
          };
        });
      }
    });
  }

  // ==================== RELIABLE ACCOUNT / PASSWORD UPDATE HELPER ====================
  async function updateUserAccountSafely(user, { newPin = '', displayName, recoveryEmail, signature, unitName, logo } = {}) {
    const oldPinHash = user.pinHash;
    let newSalt, newHash, newLen;
    if (newPin) {
      newSalt = U.generateSalt();
      newHash = await U.hashPin(newPin, newSalt);
      newLen = newPin.length;
    }

    const serverRes = await SYNC.updateUserAccountOnServer({
      userId: user.id,
      oldPinHash,
      newPinSalt: newSalt,
      newPinHash: newHash,
      newPinLen: newLen,
      displayName: displayName !== undefined ? displayName : user.displayName,
      recoveryEmail: user.role === 'admin' && recoveryEmail !== undefined ? recoveryEmail : undefined,
      signature: signature !== undefined ? signature : undefined,
      unitName: user.role === 'admin' && unitName !== undefined ? unitName : undefined,
      logo: user.role === 'admin' && logo !== undefined ? logo : undefined,
      userSnapshot: { ...user }
    });

    if (!serverRes.ok) {
      return { ok: false, error: serverRes.error };
    }

    if (newPin) {
      user.pinSalt = newSalt;
      user.pinHash = newHash;
      user.pinLen = newLen;
    }
    if (displayName !== undefined) user.displayName = displayName;
    if (user.role === 'admin' && recoveryEmail !== undefined) user.recoveryEmail = recoveryEmail;
    if (signature !== undefined) user.signature = signature;
    if (user.role === 'admin' && unitName !== undefined) user.unitName = unitName;
    if (user.role === 'admin' && logo !== undefined) user.logo = logo;

    user.failedAttempts = 0;
    user.lockUntil = 0;
    user.updatedAt = Date.now();

    await DB.set('users', state.users);
    if (serverRes.localOnly) SYNC.markDirty();
    return { ok: true, synced: !!serverRes.synced, localOnly: !!serverRes.localOnly };
  }

  // ==================== HEADER ICON POPUPS ====================
  function openAccountModal() {
    const u = state.currentUser;
    openModal({
      title: '👤 Tài khoản & Đăng nhập',
      size: 'modal-sm',
      bodyHtml: `
        <div class="settings-block">
          <div style="font-size:12.5px;color:var(--text-muted);">Tên hiển thị</div>
          <div style="font-size:17px;font-weight:800;margin-top:2px;">${U.escapeHtml(u.displayName)}</div>
          <div style="font-size:12.5px;color:var(--primary);margin-top:3px;">${u.role === 'admin' ? 'Tài khoản Quản trị viên' : 'Tài khoản Thành viên'}</div>
        </div>
        <div class="settings-block">
          <div class="settings-block-title" style="margin-bottom:8px;">🔑 Thay đổi mật khẩu (6–12 chữ số)</div>
          <div class="field-group"><input type="password" inputmode="numeric" class="input-ctl" id="accOldPin" placeholder="Mật khẩu hiện tại" /></div>
          <div class="field-group"><input type="password" inputmode="numeric" class="input-ctl" id="accNewPin" placeholder="Mật khẩu mới (6–12 số)" /></div>
          <button type="button" class="btn btn-primary btn-sm" id="accChangePinBtn" style="width:100%;">Lưu &amp; Đồng bộ mật khẩu mới</button>
        </div>
        <button type="button" class="btn btn-danger" id="accLogoutBtn" style="width:100%;">🚪 Đăng xuất ngay</button>
      `,
      onMount: (root) => {
        root.querySelector('#accChangePinBtn').onclick = async () => {
          const btn = root.querySelector('#accChangePinBtn');
          const oldP = root.querySelector('#accOldPin').value.trim();
          const newP = root.querySelector('#accNewPin').value.trim();
          if (!/^\d{6,12}$/.test(newP)) return showToast('Mật khẩu phải là số từ 6 đến 12 chữ số!', 'error');
          const oldH = await U.hashPin(oldP, u.pinSalt || '');
          if (oldH !== u.pinHash) return showToast('Mật khẩu hiện tại không đúng!', 'error');

          btn.disabled = true;
          btn.textContent = 'Đang lưu & đồng bộ...';
          const res = await updateUserAccountSafely(u, { newPin: newP });
          btn.disabled = false;
          btn.textContent = 'Lưu & Đồng bộ mật khẩu mới';

          if (!res.ok) return showToast('Không thể cập nhật mật khẩu trên máy chủ: ' + res.error, 'error', 4200);
          await recordAudit('edit', `Tài khoản "${u.displayName}" đã thay đổi mật khẩu đăng nhập.`);
          showToast(res.synced ? 'Đã đổi mật khẩu và đồng bộ ngay lên máy chủ!' : 'Đã đổi mật khẩu (lưu cục bộ dạng SHA-256)!', 'success', 3200);
          closeModal();
        };
        root.querySelector('#accLogoutBtn').onclick = () => logoutInstant('Bạn đã đăng xuất');
      }
    });
  }

  function openNotifyModal() {
    const isAdmin = isCurrentUserAdmin();
    if (isAdmin) {
      state.lastSeenAuditTs = Date.now();
      localStorage.setItem('qtdt_last_audit_ts', String(state.lastSeenAuditTs));
      updateNotifyBadge();
    }

    const list = isAdmin
      ? state.audits.slice(0, 60)
      : state.audits.filter((a) => a.actorId === state.currentUser.id).slice(0, 40);

    openModal({
      title: '🔔 Thông báo hoạt động & Bảo mật',
      bodyHtml: `
        ${list.length === 0 ? '<div class="field-hint">Chưa có thông báo nào.</div>' : ''}
        <div style="display:flex;flex-direction:column;gap:8px;max-height:55vh;overflow-y:auto;">
          ${list.map((ev) => `
            <div style="padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.55);border:1px solid var(--input-border);">
              <div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;">
                <strong>${ev.type === 'security_lock' || ev.type === 'forgot_pin' ? '🚨' : '📌'} ${U.escapeHtml(ev.actorName)}</strong>
                <span class="field-hint">${U.formatDateTimeVN(ev.timestamp)}</span>
              </div>
              <div style="font-size:13.5px;margin-top:3px;">${U.escapeHtml(ev.summary)}</div>
              ${ev.device ? `<div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">💻 ${U.escapeHtml(ev.device)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      `,
      footerHtml: `
        ${isAdmin ? '<button type="button" class="btn btn-primary" id="openAdminInspectorBtn">🕵️ Xem chi tiết (Chế độ ẩn danh)</button>' : ''}
        <button type="button" class="btn btn-glass" data-close-modal>Đóng</button>
      `,
      onMount: (root) => {
        const inspBtn = root.querySelector('#openAdminInspectorBtn');
        if (inspBtn) inspBtn.onclick = () => openAdminIncognitoInspector();
      }
    });
  }

  async function openAdminIncognitoInspector() {
    let remoteData = { users: state.users, records: state.records, schedules: state.schedules, certHistory: state.certHistory || [], audits: state.audits };
    if (SYNC.getActiveScriptEndpoint()) {
      try {
        const res = await SYNC.adminInspectAll(state.currentUser);
        if (res && res.ok && res.data) remoteData = res.data;
      } catch (_) {}
    }

    const members = (remoteData.users || []).filter((u) => u.role !== 'admin');
    let selectedUid = members[0] ? members[0].id : 'ALL';

    function renderInspectorInner() {
      const recs = (remoteData.records || []).filter((r) => selectedUid === 'ALL' ? true : r.ownerId === selectedUid);
      const schs = (remoteData.schedules || []).filter((s) => selectedUid === 'ALL' ? true : s.ownerId === selectedUid);
      const certs = (remoteData.certHistory || state.certHistory || []).filter((c) => selectedUid === 'ALL' ? true : c.ownerId === selectedUid);
      const auds = (remoteData.audits || []).filter((a) => selectedUid === 'ALL' ? true : a.actorId === selectedUid);

      return `
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>Chọn thành viên xem ẩn danh:</strong>
            <select class="select-ctl" id="inspMemberSel" style="width:240px;">
              <option value="ALL" ${selectedUid === 'ALL' ? 'selected' : ''}>Tất cả tài khoản</option>
              ${(remoteData.users || []).map((u) => `<option value="${U.escapeHtml(u.id)}" ${selectedUid === u.id ? 'selected' : ''}>${U.escapeHtml(u.displayName)} (${u.role === 'admin' ? 'Admin' : 'Thành viên'})</option>`).join('')}
            </select>
          </div>
          <span class="account-pill-badge">🕵️ Chế độ ẩn danh — Thành viên không nhận thông báo</span>
        </div>

        <div class="form-row-2" style="align-items:start;">
          <div class="settings-block">
            <h4 class="settings-block-title" style="margin-bottom:10px;">📂 Hồ sơ quyết toán (${recs.length})</h4>
            <div style="max-height:58vh;overflow-y:auto;display:grid;gap:8px;">
              ${recs.length === 0 ? '<div class="field-hint">Chưa có hồ sơ.</div>' : ''}
              ${recs.map((r) => `
                <div style="padding:9px 11px;border-radius:10px;border:1px solid var(--input-border);background:var(--glass-strong);">
                  <div style="font-weight:700;font-size:13.5px;">[${U.escapeHtml(r.tabId.toUpperCase())}] ${U.escapeHtml(r.forms?.[0]?.reason || '(Không lý do)')}</div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">
                    👤 ${U.escapeHtml(r.ownerName || r.ownerId)} • 🏢 ${U.escapeHtml(r.unitShort)} • 💰 ${U.formatNumberVN(r.totalAmount)} ${U.escapeHtml(r.currency || 'VNĐ')} • 🕒 ${U.formatDateTimeVN(r.updatedAt)}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;gap:12px;">
            <div class="settings-block">
              <h4 class="settings-block-title" style="margin-bottom:8px;">🏅 Lịch sử xuất Chứng chỉ (${certs.length})</h4>
              <div style="max-height:20vh;overflow-y:auto;display:grid;gap:6px;">
                ${certs.length === 0 ? '<div class="field-hint">Chưa có lịch sử xuất chứng chỉ.</div>' : ''}
                ${certs.map((c) => `<div style="font-size:12.5px;padding:7px 9px;border-radius:8px;background:var(--glass-strong);border:1px solid var(--input-border);"><strong>[${U.escapeHtml(c.unitKey || 'CDMS')}] ${U.escapeHtml(c.title || c.certHeading || 'Chứng chỉ')}</strong><div class="field-hint">👤 ${U.escapeHtml(c.ownerName || c.ownerId)} • ${c.studentCount || 1} HV (${c.pageCount || 1} trang) • 🕒 ${U.formatDateTimeVN(c.updatedAt || c.createdAt)}</div></div>`).join('')}
              </div>
            </div>
            <div class="settings-block">
              <h4 class="settings-block-title" style="margin-bottom:8px;">🗓 Lịch công tác (${schs.length})</h4>
              <div style="max-height:18vh;overflow-y:auto;display:grid;gap:6px;">
                ${schs.length === 0 ? '<div class="field-hint">Chưa có lịch công tác.</div>' : ''}
                ${schs.map((s) => `<div style="font-size:13px;padding:6px 8px;border-radius:8px;background:var(--glass-strong);border:1px solid var(--input-border);">Tháng ${U.escapeHtml(s.monthKey)} (${(s.rows || []).length} dòng) — ${s.isHistory ? 'Đã chốt lịch sử' : 'Bản nháp'}</div>`).join('')}
              </div>
            </div>
            <div class="settings-block">
              <h4 class="settings-block-title" style="margin-bottom:8px;">📜 Nhật ký thao tác &amp; Thiết bị (${auds.length})</h4>
              <div style="max-height:28vh;overflow-y:auto;display:grid;gap:6px;">
                ${auds.slice(0, 50).map((a) => `
                  <div style="font-size:12.5px;padding:7px 9px;border-radius:8px;background:var(--glass-strong);border:1px solid var(--input-border);">
                    <div><strong>${U.escapeHtml(a.actorName)}</strong> • ${U.formatDateTimeVN(a.timestamp)}</div>
                    <div>${U.escapeHtml(a.summary)}</div>
                    ${a.device ? `<div class="field-hint">💻 ${U.escapeHtml(a.device)}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    openModal({
      title: '🕵️ Quản trị viên — Xem chi tiết ẩn danh',
      size: 'modal-full',
      bodyHtml: `<div id="adminInspBody">${renderInspectorInner()}</div>`,
      footerHtml: `<button type="button" class="btn btn-primary" id="backToNotifyBtn">Đóng về Thông báo</button>`,
      onMount: (root) => {
        function bindSel() {
          const sel = root.querySelector('#inspMemberSel');
          if (sel) sel.onchange = () => {
            selectedUid = sel.value;
            root.querySelector('#adminInspBody').innerHTML = renderInspectorInner();
            bindSel();
          };
        }
        bindSel();
        root.querySelector('#backToNotifyBtn').onclick = () => openNotifyModal();
      }
    });
  }

  // ==================== SETTINGS MODAL (V3.1: SMOOTH IN-PLACE CDMS/AMSCT SWITCH + ALLOWANCE CONFIG) ====================
  function openSettingsModal() {
    const u = state.currentUser;
    const isAdmin = isCurrentUserAdmin();
    const syncCfg = SYNC.getSyncConfig();
    const members = state.users.filter((x) => x.role !== 'admin');
    const activePosUnit = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
    const curPos = getEffectivePositionsForUnit(activePosUnit);
    const fixedUnitForMember = u.unitName || getAdminFixedUnitName();
    const alw = state.allowanceRules || CFG.DEFAULT_ALLOWANCE_RULES;

    if (isAdmin) {
      SYNC.fetchPublicUsers().then((remoteUsers) => {
        if (!Array.isArray(remoteUsers) || !remoteUsers.length) return;
        let changed = false;
        remoteUsers.forEach((ru) => {
          if (ru.role === 'admin') return;
          const idx = state.users.findIndex((x) => x.id === ru.id);
          if (idx >= 0 && (ru.updatedAt || 0) > (state.users[idx].updatedAt || 0)) {
            state.users[idx] = { ...state.users[idx], ...ru };
            changed = true;
          }
        });
        if (changed) DB.set('users', state.users);
      });
    }

    const adminBodyHtml = `
      <!-- 1. TÀI KHOẢN QUẢN TRỊ VIÊN -->
      <div class="settings-block">
        <div class="settings-block-head"><h4 class="settings-block-title">1. Tài khoản Quản trị viên</h4></div>
        <div class="form-row-2">
          <div class="field-group"><label class="field-label">Tên hiển thị màn hình khoá</label><input class="input-ctl" id="setAdminName" value="${U.escapeHtml(u.displayName)}" /></div>
          <div class="field-group"><label class="field-label">Đổi mật khẩu (6–12 số, để trống nếu giữ nguyên)</label><input type="password" inputmode="numeric" class="input-ctl" id="setAdminPin" placeholder="Nhập mật khẩu mới..." /></div>
        </div>
        <div class="field-group"><label class="field-label">Gmail nhận mật khẩu khôi phục khi quên / bị khoá</label><input type="email" class="input-ctl" id="setAdminEmail" placeholder="example@gmail.com" value="${U.escapeHtml(u.recoveryEmail || '')}" /></div>
        <button type="button" class="btn btn-sm btn-primary" id="saveAdminAccBtn">💾 Lưu &amp; Đồng bộ tài khoản Quản trị</button>
      </div>

      <!-- 2. QUẢN LÝ TÀI KHOẢN THÀNH VIÊN -->
      <div class="settings-block">
        <div class="settings-block-head">
          <h4 class="settings-block-title">2. Quản lý tài khoản Thành viên (${members.length})</h4>
          <label class="ios-switch"><input type="checkbox" id="toggleMembersSec" ${state.settingsOpenSections.members ? 'checked' : ''} /><span class="ios-slider"></span></label>
        </div>
        <div id="membersSecBody" class="${state.settingsOpenSections.members ? '' : 'hidden'}">
          <div class="form-row-2" style="margin-top:8px;">
            <div class="field-group"><label class="field-label">Tên hiển thị đăng nhập</label><input class="input-ctl" id="newMemName" placeholder="VD: Nguyễn Thị B" /></div>
            <div class="field-group"><label class="field-label">Mật khẩu (6–12 chữ số)</label><input type="password" inputmode="numeric" class="input-ctl" id="newMemPin" placeholder="VD: 123456" /></div>
          </div>
          <button type="button" class="btn btn-sm btn-success" id="addMemberBtn">➕ Lưu tài khoản thành viên</button>
          <div style="margin-top:12px;display:grid;gap:8px;">
            ${members.map((m) => `
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:12px;background:var(--glass-strong);border:1px solid var(--input-border);">
                <div><strong>${U.escapeHtml(m.displayName)}</strong> ${m.lockUntil > Date.now() ? '<span style="color:#ef4444;font-size:12px;">(Đang bị khoá)</span>' : ''}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-xs btn-glass" data-mem-rename="${m.id}">Đổi tên</button>
                  <button type="button" class="btn btn-xs btn-glass" data-mem-pin="${m.id}">Đổi mật khẩu</button>
                  <button type="button" class="btn btn-xs btn-danger" data-mem-del="${m.id}">Xoá</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 3. THÔNG TIN NGƯỜI DÙNG & CHỮ KÝ -->
      <div class="settings-block">
        <div class="settings-block-head"><h4 class="settings-block-title">3. Thông tin người dùng &amp; Chữ ký cá nhân</h4></div>
        <div class="form-row-2">
          <div class="field-group"><label class="field-label">Dòng 1 — Người dùng (để trống để ẩn)</label><input class="input-ctl" id="setProfName" value="${U.escapeHtml(u.displayName)}" /></div>
          <div class="field-group"><label class="field-label">Dòng 2 — Tên đơn vị (để trống để ẩn)</label><input class="input-ctl" id="setProfUnit" value="${U.escapeHtml(u.unitName || '')}" /></div>
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label">Dòng 3 — Logo hiển thị (tự bo 4 góc mềm mại)</label>
            <div style="display:flex;align-items:center;gap:12px;">
              <img id="setLogoPreview" src="${u.logo || './assets/icon.svg'}" style="width:52px;height:52px;border-radius:14px;object-fit:cover;border:1px solid var(--input-border);" />
              <div>
                <input type="file" id="setLogoFile" accept="image/*" class="hidden" />
                <button type="button" class="btn btn-xs btn-glass" id="pickLogoBtn">🖼 Tải ảnh Logo</button>
                <button type="button" class="btn btn-xs btn-glass" id="clearLogoBtn">Mặc định</button>
              </div>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">Chữ ký mặc định (mực xanh 0,5mm)</label>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              <div style="width:120px;height:48px;border-radius:10px;border:1px dashed var(--input-border);background:#fff;display:flex;align-items:center;justify-content:center;">
                ${u.signature ? `<img id="setSigPreview" src="${u.signature}" style="max-height:44px;max-width:112px;object-fit:contain;" />` : `<span id="setSigPreview" style="font-size:11px;color:#94a3b8;">Chưa có chữ ký</span>`}
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;">
                <input type="file" id="setSigFile" accept="image/*" class="hidden" />
                <button type="button" class="btn btn-xs btn-glass" id="pickSigBtn">📷 Tải ảnh (Tự tách nền)</button>
                <button type="button" class="btn btn-xs btn-glass" id="drawSigToggleBtn">✍️ Ký tay mực xanh</button>
              </div>
            </div>
            <div id="drawSigBox" class="hidden" style="margin-top:6px;">
              <canvas id="sigCanvas" class="sig-canvas-box" width="380" height="130"></canvas>
              <div style="display:flex;gap:6px;margin-top:6px;">
                <button type="button" class="btn btn-xs btn-glass" id="clearSigCanvasBtn">Xoá nét</button>
                <button type="button" class="btn btn-xs btn-success" id="applySigCanvasBtn">Dùng chữ ký này</button>
              </div>
            </div>
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="saveProfileBtn">💾 Lưu thông tin người dùng</button>
      </div>

      <!-- 4. MỤC CHỨC VỤ (CDMS & AMSCT — CHUYỂN MƯỢT TẠI CHỖ KHÔNG NHẢY MÀN HÌNH) -->
      <div class="settings-block">
        <div class="settings-block-head">
          <h4 class="settings-block-title">4. Mục chức vụ (CDMS &amp; AMSCT — Tự điền tên người ký)</h4>
          <label class="ios-switch"><input type="checkbox" id="togglePositionsSec" ${state.settingsOpenSections.positions ? 'checked' : ''} /><span class="ios-slider"></span></label>
        </div>
        <div id="positionsSecBody" class="${state.settingsOpenSections.positions ? '' : 'hidden'}">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:8px 0 12px;">
            <div class="seg-control" id="posUnitSeg">
              <button type="button" class="seg-btn ${activePosUnit === 'CDMS' ? 'active' : ''}" data-pos-unit="CDMS">🏢 CDMS</button>
              <button type="button" class="seg-btn ${activePosUnit === 'AMSCT' ? 'active' : ''}" data-pos-unit="AMSCT">🏢 AMSCT</button>
            </div>
            <span class="field-hint">Tự động đồng bộ cố định xuống tài khoản thành viên</span>
          </div>
          <div class="form-row-2">
            <div class="field-group"><label class="field-label" id="lbl_pos_dir">Giám đốc (${activePosUnit})</label><input class="input-ctl" id="pos_director" placeholder="Họ tên Giám đốc..." value="${U.escapeHtml(curPos.director)}" /></div>
            <div class="field-group"><label class="field-label" id="lbl_pos_dep">Phó Giám đốc (${activePosUnit})</label><input class="input-ctl" id="pos_deputyDirector" placeholder="Họ tên Phó Giám đốc..." value="${U.escapeHtml(curPos.deputyDirector)}" /></div>
            <div class="field-group"><label class="field-label" id="lbl_pos_acc">Kế toán (${activePosUnit})</label><input class="input-ctl" id="pos_accountant" placeholder="Họ tên Kế toán..." value="${U.escapeHtml(curPos.accountant)}" /></div>
            <div class="field-group"><label class="field-label" id="lbl_pos_tre">Thủ quỹ (${activePosUnit})</label><input class="input-ctl" id="pos_treasurer" placeholder="Họ tên Thủ quỹ..." value="${U.escapeHtml(curPos.treasurer)}" /></div>
          </div>
          <div class="field-group"><label class="field-label" id="lbl_pos_spe">Chuyên viên (${activePosUnit})</label><input class="input-ctl" id="pos_specialist" placeholder="Họ tên Chuyên viên đề nghị / nhận..." value="${U.escapeHtml(curPos.specialist)}" /></div>

          <!-- V3.9.7: KHO 10 CHỮ KÝ & 10 CON DẤU ĐỎ THEO ĐƠN VỊ (TỰ NHẬN DIỆN KHI TẠO CHỨNG CHỈ) -->
          <div class="pos-media-card" id="posMediaCard">
            <div class="pos-media-title" id="posMediaHeader">🖋 Kho Chữ ký &amp; Con dấu đỏ cho Chứng chỉ — Đơn vị ${activePosUnit} (Tối đa 10 mẫu/loại)</div>
            <div class="field-hint" style="margin-bottom:9px;">✓ Tự động tách nền trắng &amp; giữ nguyên màu mực gốc. Khi tạo chứng chỉ, hệ thống tự nhận diện theo đơn vị và chọn ngẫu nhiên để các chứng chỉ liền kề khác nhau.</div>

            <div class="pos-media-section">
              <div class="pos-media-sec-head">
                <strong>Chữ ký (<span id="posSigCountLbl">0</span>/10)</strong>
                <div style="display:inline-flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-xs btn-primary" id="posAddSigsBtn">➕ Tải chữ ký (chọn nhiều)</button>
                  <button type="button" class="btn btn-xs btn-danger hidden" id="posClearSigsBtn">🗑 Xoá hết</button>
                  <input type="file" id="posSigFilesInp" accept="image/*" multiple class="hidden" />
                </div>
              </div>
              <div class="pos-media-grid" id="posSigsGrid"></div>
            </div>

            <div class="pos-media-section" style="margin-top:10px;">
              <div class="pos-media-sec-head">
                <strong>Con dấu đỏ (<span id="posStampCountLbl">0</span>/10)</strong>
                <div style="display:inline-flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-xs btn-danger" id="posAddStampsBtn">➕ Tải con dấu đỏ (chọn nhiều)</button>
                  <button type="button" class="btn btn-xs btn-glass hidden" id="posClearStampsBtn">🗑 Xoá hết</button>
                  <input type="file" id="posStampFilesInp" accept="image/*" multiple class="hidden" />
                </div>
              </div>
              <div class="pos-media-grid" id="posStampsGrid"></div>
            </div>
          </div>

          <button type="button" class="btn btn-sm btn-primary" id="savePositionsBtn">💾 Lưu chức vụ, chữ ký &amp; con dấu (${activePosUnit})</button>
        </div>
      </div>

      <!-- 5. MỤC CÔNG TÁC PHÍ (V3.1 MỚI — CẬP NHẬT NHANH ĐỊNH MỨC & ĐỊA BÀN) -->
      <div class="settings-block">
        <div class="settings-block-head">
          <h4 class="settings-block-title">5. Mục công tác phí (Định mức &amp; Địa bàn áp dụng)</h4>
          <label class="ios-switch"><input type="checkbox" id="toggleAllowanceSec" ${state.settingsOpenSections.allowance ? 'checked' : ''} /><span class="ios-slider"></span></label>
        </div>
        <div id="allowanceSecBody" class="${state.settingsOpenSections.allowance ? '' : 'hidden'}">
          <p class="field-hint" style="margin:6px 0 10px;">Cập nhật số tiền và danh sách quận/tỉnh/tên cơ quan (cách nhau bằng dấu phẩy). Thay đổi sẽ tự đồng bộ xuống toàn nhóm và áp ngay vào Tab 3 &amp; Tab 5.</p>
          <div class="form-row-2">
            <div class="field-group">
              <label class="field-label">Mức 1 — Nội thành / Không tính phí</label>
              <input class="input-ctl" id="alw_innerAmount" placeholder="Để trống = 0đ" value="${U.escapeHtml(alw.innerAmount || '')}" />
              <textarea class="textarea-ctl" style="margin-top:5px;min-height:52px;font-size:12.5px;" id="alw_innerKeywords" placeholder="Hà Nội, Ba Đình, Mua bán nợ Việt Nam...">${U.escapeHtml(alw.innerKeywords || '')}</textarea>
            </div>
            <div class="field-group">
              <label class="field-label">Mức 2 — Ngoại thành / Vùng gần</label>
              <input class="input-ctl" id="alw_nearAmount" placeholder="VD: 150.000" value="${U.escapeHtml(alw.nearAmount || '150.000')}" />
              <textarea class="textarea-ctl" style="margin-top:5px;min-height:52px;font-size:12.5px;" id="alw_nearKeywords" placeholder="Long Biên, Nội Bài, Hà Đông...">${U.escapeHtml(alw.nearKeywords || '')}</textarea>
            </div>
            <div class="field-group">
              <label class="field-label">Mức 3 — Các đơn vị tỉnh</label>
              <input class="input-ctl" id="alw_provinceAmount" placeholder="VD: 200.000" value="${U.escapeHtml(alw.provinceAmount || '200.000')}" />
              <div class="field-hint" style="margin-top:4px;">Tự nhận diện toàn bộ 63 tỉnh/thành trên cả nước.</div>
            </div>
            <div class="field-group">
              <label class="field-label">Mức 4 — Công tác đi xa</label>
              <input class="input-ctl" id="alw_farAmount" placeholder="VD: 500.000" value="${U.escapeHtml(alw.farAmount || '500.000')}" />
              <textarea class="textarea-ctl" style="margin-top:5px;min-height:52px;font-size:12.5px;" id="alw_farKeywords" placeholder="Đà Nẵng, Hồ Chí Minh, Khánh Hòa, Nha Trang...">${U.escapeHtml(alw.farKeywords || '')}</textarea>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="saveAllowanceBtn">💾 Lưu định mức công tác phí</button>
        </div>
      </div>

      <!-- 6. ĐỒNG BỘ DỮ LIỆU -->
      <div class="settings-block">
        <div class="settings-block-head">
          <h4 class="settings-block-title">6. Đồng bộ dữ liệu (Google Sheets &amp; Cloudflare R2)</h4>
          <label class="ios-switch"><input type="checkbox" id="toggleSyncSec" ${state.settingsOpenSections.sync ? 'checked' : ''} /><span class="ios-slider"></span></label>
        </div>
        <div id="syncSecBody" class="${state.settingsOpenSections.sync ? '' : 'hidden'}">
          <div style="margin:6px 0 10px;font-size:12.5px;font-weight:700;color:${SYNC.getState().cfProxyAvailable ? '#059669' : '#b45309'};" id="cfSyncStatusLine">
            ${SYNC.getState().cfProxyAvailable ? '✅ Đã kết nối tự động Cloudflare Secrets Proxy (/api/sync) cho toàn bộ thiết bị!' : 'ℹ️ Chưa phát hiện Secret APPS_SCRIPT_URL trên Cloudflare — bạn có thể kiểm tra lại hoặc điền link bên dưới.'}
          </div>
          <div class="field-group">
            <label class="field-label">Link Google Apps Script (để trống nếu đã gắn APPS_SCRIPT_URL trên Cloudflare)</label>
            <input class="input-ctl" id="setScriptUrl" placeholder="https://script.google.com/macros/s/.../exec" value="${U.escapeHtml(syncCfg.scriptUrl || '')}" />
          </div>
          <div class="field-group">
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;">
              <input type="checkbox" id="setUseCfProxy" ${syncCfg.useCloudflareProxy ? 'checked' : ''} />
              Ưu tiên dùng Cloudflare Secrets Proxy (/api/sync)
            </label>
          </div>
          <div class="form-row-2">
            <div class="field-group">
              <label class="field-label">Endpoint Cloudflare R2 (Đồng bộ ảnh &amp; PDF)</label>
              <input class="input-ctl" id="setR2Endpoint" value="${U.escapeHtml(syncCfg.r2Endpoint || '/api/r2')}" />
            </div>
            <div class="field-group">
              <label class="field-label">Mã bảo mật R2 (tuỳ chọn nếu cài R2_UPLOAD_TOKEN)</label>
              <input type="password" class="input-ctl" id="setR2Token" placeholder="Để trống nếu không đặt token" value="${U.escapeHtml(syncCfg.r2Token || '')}" />
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">Link kho lưu trữ TeraBox dự phòng (tuỳ chọn)</label>
            <div class="input-with-btn">
              <input class="input-ctl" id="setTeraboxUrl" placeholder="https://terabox.com/..." value="${U.escapeHtml(syncCfg.teraboxUrl || '')}" />
              ${syncCfg.teraboxUrl ? `<a class="btn btn-sm btn-glass" href="${U.escapeHtml(syncCfg.teraboxUrl)}" target="_blank" rel="noopener">Mở</a>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" id="saveSyncCfgBtn">💾 Lưu cấu hình đồng bộ</button>
            <button type="button" class="btn btn-sm btn-glass" id="testCfSyncBtn">🔍 Kiểm tra /api/sync</button>
            <button type="button" class="btn btn-sm btn-glass" id="testR2Btn">☁ Kiểm tra R2</button>
            <button type="button" class="btn btn-sm btn-glass" id="forceClearCacheBtn">🔄 Xoá cache &amp; Cập nhật bản mới</button>
          </div>
        </div>
      </div>

      <!-- 7. XOÁ DỮ LIỆU THEO TAB -->
      <div class="settings-block" style="border-color:rgba(239,68,68,0.45);">
        <div class="settings-block-head"><h4 class="settings-block-title" style="color:#dc2626;">7. Xoá dữ liệu theo Tab (Yêu cầu mã Quản trị viên)</h4></div>
        <div class="form-row-2">
          <select class="select-ctl" id="wipeTabTarget">
            <option value="tab1">Tab 1: Chi phí đi lớp</option>
            <option value="tab2">Tab 2: Giảng viên phí</option>
            <option value="tab3">Tab 3: Công tác phí</option>
            <option value="tab4">Tab 4: Đề nghị tạm ứng</option>
            <option value="tab5">Tab 5: Lịch công tác</option>
            <option value="tab6">Tab 6: Lịch sử mã QR</option>
            <option value="tab6_cert">Tab 6: Lịch sử chứng chỉ</option>
            <option value="ALL">⚠️ TẤT CẢ DỮ LIỆU CÁC TAB</option>
          </select>
          <input type="password" inputmode="numeric" class="input-ctl" id="wipeAdminPin" placeholder="Nhập mật khẩu Quản trị viên..." />
        </div>
        <button type="button" class="btn btn-sm btn-danger" id="wipeTabDataBtn" style="margin-top:8px;">🗑 Xoá sạch dữ liệu mục đã chọn</button>
      </div>
    `;

    // MEMBER SETTINGS (Ẩn Đồng bộ & Xoá dữ liệu Tab; khoá cố định Đơn vị & Chức vụ)
    const memberBodyHtml = `
      <div class="settings-block">
        <div class="settings-block-head"><h4 class="settings-block-title">1. Tài khoản thành viên</h4></div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label">Tên hiển thị</label>
            <input class="input-ctl" id="memAccountName" value="${U.escapeHtml(u.displayName)}" />
          </div>
          <div class="field-group">
            <label class="field-label">Đổi mật khẩu (6–12 số, để trống nếu giữ nguyên)</label>
            <input type="password" inputmode="numeric" class="input-ctl" id="memAccountPin" placeholder="Nhập mật khẩu mới..." />
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="saveMemberAccBtn">💾 Lưu tài khoản thành viên</button>
      </div>

      <div class="settings-block">
        <div class="settings-block-head"><h4 class="settings-block-title">2. Thông tin người dùng &amp; Chữ ký cá nhân</h4></div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label">Tên hiển thị của bạn</label>
            <input class="input-ctl" id="setProfName" value="${U.escapeHtml(u.displayName)}" />
          </div>
          <div class="field-group">
            <label class="field-label">Tên đơn vị (Cố định)</label>
            <input class="input-ctl" value="${U.escapeHtml(fixedUnitForMember)}" readonly disabled />
          </div>
        </div>

        <div class="field-group">
          <label class="field-label">Chữ ký cá nhân của bạn (tự chèn vào mục Người đề nghị / Người nhận)</label>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap;">
            <div style="width:130px;height:52px;border-radius:10px;border:1px dashed var(--input-border);background:#fff;display:flex;align-items:center;justify-content:center;">
              ${u.signature ? `<img id="setSigPreview" src="${u.signature}" style="max-height:46px;max-width:120px;object-fit:contain;" />` : `<span id="setSigPreview" style="font-size:11px;color:#94a3b8;">Chưa có chữ ký</span>`}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <input type="file" id="setSigFile" accept="image/*" class="hidden" />
              <button type="button" class="btn btn-xs btn-glass" id="pickSigBtn">📷 Tải ảnh (Tự tách nền)</button>
              <button type="button" class="btn btn-xs btn-glass" id="drawSigToggleBtn">✍️ Ký tay mực xanh 0,5mm</button>
            </div>
          </div>
          <div id="drawSigBox" class="hidden" style="margin-top:6px;">
            <canvas id="sigCanvas" class="sig-canvas-box" width="380" height="130"></canvas>
            <div style="display:flex;gap:6px;margin-top:6px;">
              <button type="button" class="btn btn-xs btn-glass" id="clearSigCanvasBtn">Xoá nét</button>
              <button type="button" class="btn btn-xs btn-success" id="applySigCanvasBtn">Dùng chữ ký này</button>
            </div>
          </div>
        </div>

        <div style="padding:10px 12px;border-radius:12px;background:rgba(148,163,184,0.1);border:1px solid var(--input-border);margin-bottom:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <strong style="font-size:13px;">🔒 Chức vụ &amp; Tên người ký (Cố định theo Quản trị viên)</strong>
            <div class="seg-control" id="posUnitSeg">
              <button type="button" class="seg-btn ${activePosUnit === 'CDMS' ? 'active' : ''}" data-pos-unit="CDMS">CDMS</button>
              <button type="button" class="seg-btn ${activePosUnit === 'AMSCT' ? 'active' : ''}" data-pos-unit="AMSCT">AMSCT</button>
            </div>
          </div>
          <div class="form-row-2" style="gap:8px;">
            <div><span class="field-hint">Giám đốc:</span><input class="input-ctl" id="mem_pos_dir" value="${U.escapeHtml(curPos.director || 'Chưa thiết lập')}" readonly disabled /></div>
            <div><span class="field-hint">Phó Giám đốc:</span><input class="input-ctl" id="mem_pos_dep" value="${U.escapeHtml(curPos.deputyDirector || 'Chưa thiết lập')}" readonly disabled /></div>
            <div><span class="field-hint">Kế toán:</span><input class="input-ctl" id="mem_pos_acc" value="${U.escapeHtml(curPos.accountant || 'Chưa thiết lập')}" readonly disabled /></div>
            <div><span class="field-hint">Thủ quỹ:</span><input class="input-ctl" id="mem_pos_tre" value="${U.escapeHtml(curPos.treasurer || 'Chưa thiết lập')}" readonly disabled /></div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-sm btn-primary" id="saveProfileBtn">💾 Lưu tên &amp; Chữ ký cá nhân</button>
          <button type="button" class="btn btn-xs btn-glass" id="forceClearCacheBtn">🔄 Kiểm tra cập nhật bản mới (Xoá cache)</button>
        </div>
      </div>
    `;

    let cleanupSettingsListeners = null;
    openModal({
      title: isAdmin ? `⚙️ Cài đặt Quản trị viên (V${CFG.APP_VERSION})` : `⚙️ Cài đặt Thành viên (V${CFG.APP_VERSION})`,
      size: 'modal-lg',
      bodyHtml: isAdmin ? adminBodyHtml : memberBodyHtml,
      onBeforeClose: () => {
        if (typeof cleanupSettingsListeners === 'function') {
          cleanupSettingsListeners();
          cleanupSettingsListeners = null;
        }
      },
      onMount: (root) => {
        cleanupSettingsListeners = bindSettingsModalEvents(root, isAdmin);
      }
    });
  }

  function bindSettingsModalEvents(root, isAdmin) {
    const cleanups = [];
    const u = state.currentUser;
    let tempLogo = u.logo || '';
    let tempSig = u.signature || '';

    const tm = root.querySelector('#toggleMembersSec');
    if (tm) tm.onchange = () => {
      state.settingsOpenSections.members = tm.checked;
      root.querySelector('#membersSecBody').classList.toggle('hidden', !tm.checked);
    };
    const tp = root.querySelector('#togglePositionsSec');
    if (tp) tp.onchange = () => {
      state.settingsOpenSections.positions = tp.checked;
      root.querySelector('#positionsSecBody').classList.toggle('hidden', !tp.checked);
    };
    const ta = root.querySelector('#toggleAllowanceSec');
    if (ta) ta.onchange = () => {
      state.settingsOpenSections.allowance = ta.checked;
      root.querySelector('#allowanceSecBody').classList.toggle('hidden', !ta.checked);
    };
    const ts = root.querySelector('#toggleSyncSec');
    if (ts) ts.onchange = () => {
      state.settingsOpenSections.sync = ts.checked;
      root.querySelector('#syncSecBody').classList.toggle('hidden', !ts.checked);
    };

    // ADMIN: Save Admin Account
    const saveAdminBtn = root.querySelector('#saveAdminAccBtn');
    if (saveAdminBtn) {
      saveAdminBtn.onclick = async () => {
        const name = root.querySelector('#setAdminName').value.trim();
        const pin = root.querySelector('#setAdminPin').value.trim();
        const email = root.querySelector('#setAdminEmail').value.trim();

        if (pin && !/^\d{6,12}$/.test(pin)) return showToast('Mật khẩu phải gồm 6–12 chữ số!', 'error');
        saveAdminBtn.disabled = true;
        saveAdminBtn.textContent = 'Đang lưu & đồng bộ...';
        const res = await updateUserAccountSafely(u, { newPin: pin, displayName: name, recoveryEmail: email });
        saveAdminBtn.disabled = false;
        saveAdminBtn.textContent = '💾 Lưu & Đồng bộ tài khoản Quản trị';
        if (!res.ok) return showToast('Lỗi cập nhật trên máy chủ: ' + res.error, 'error', 4200);
        if (pin) root.querySelector('#setAdminPin').value = '';
        renderHeaderIdentity();
        showToast(res.synced ? 'Đã lưu & đồng bộ ngay tài khoản Quản trị viên!' : 'Đã lưu tài khoản Quản trị viên (cục bộ)!', 'success', 3200);
      };
    }

    // MEMBER: Save Member Account
    const saveMemberAccBtn = root.querySelector('#saveMemberAccBtn');
    if (saveMemberAccBtn) {
      saveMemberAccBtn.onclick = async () => {
        const name = root.querySelector('#memAccountName').value.trim();
        const pin = root.querySelector('#memAccountPin').value.trim();
        if (!name) return showToast('Tên hiển thị không được để trống!', 'error');
        if (pin && !/^\d{6,12}$/.test(pin)) return showToast('Mật khẩu phải gồm 6–12 chữ số!', 'error');

        saveMemberAccBtn.disabled = true;
        saveMemberAccBtn.textContent = 'Đang lưu & đồng bộ...';
        const res = await updateUserAccountSafely(u, { newPin: pin, displayName: name });
        saveMemberAccBtn.disabled = false;
        saveMemberAccBtn.textContent = '💾 Lưu tài khoản thành viên';

        if (!res.ok) return showToast('Không thể cập nhật trên máy chủ: ' + res.error, 'error', 4200);
        root.querySelector('#memAccountPin').value = '';
        const profNameInp = root.querySelector('#setProfName');
        if (profNameInp) profNameInp.value = name;
        renderHeaderIdentity();
        await recordAudit('edit', `Thành viên "${name}" đã cập nhật ${pin ? 'tên hiển thị & mật khẩu' : 'tên hiển thị'}.`);
        showToast(res.synced ? 'Đã lưu & tự động đồng bộ về tài khoản Quản trị viên!' : 'Đã lưu tài khoản thành viên!', 'success', 3200);
      };
    }

    // ADMIN: Members CRUD
    const addMemBtn = root.querySelector('#addMemberBtn');
    if (addMemBtn) {
      addMemBtn.onclick = async () => {
        const name = root.querySelector('#newMemName').value.trim();
        const pin = root.querySelector('#newMemPin').value.trim();
        if (!name) return showToast('Vui lòng nhập tên hiển thị thành viên', 'error');
        if (!/^\d{6,12}$/.test(pin)) return showToast('Mật khẩu thành viên phải là 6–12 chữ số', 'error');
        const salt = U.generateSalt();
        const hash = await U.hashPin(pin, salt);
        state.users.push({
          id: U.generateId('mem'),
          role: 'member',
          displayName: name,
          unitName: u.unitName || '',
          logo: '',
          signature: '',
          pinSalt: salt,
          pinHash: hash,
          pinLen: pin.length,
          failedAttempts: 0,
          lockUntil: 0,
          updatedAt: Date.now()
        });
        await persistAll(true);
        if (SYNC.getActiveScriptEndpoint() && SYNC.isDeviceSyncedForUser(u.id)) {
          await SYNC.syncUp(u, buildSyncPayload, true);
        }
        showToast(`Đã tạo tài khoản thành viên "${name}"!`, 'success');
        openSettingsModal();
      };
    }

    root.querySelectorAll('[data-mem-rename]').forEach((b) => {
      b.onclick = () => {
        const m = state.users.find((x) => x.id === b.dataset.memRename);
        if (!m) return;
        openIosPromptModal({
          title: '✏️ Đổi tên thành viên',
          message: `Nhập tên hiển thị mới cho tài khoản "${m.displayName}":`,
          defaultValue: m.displayName,
          placeholder: 'Nhập tên hiển thị...',
          confirmText: 'Lưu tên mới',
          onConfirm: async (nv) => {
            if (nv && nv.trim()) {
              m.displayName = nv.trim();
              m.updatedAt = Date.now();
              await persistAll(true);
              if (SYNC.getActiveScriptEndpoint() && SYNC.isDeviceSyncedForUser(u.id)) await SYNC.syncUp(u, buildSyncPayload, true);
              openSettingsModal();
              showToast('Đã đổi tên hiển thị thành viên!', 'success');
            }
          }
        });
      };
    });
    root.querySelectorAll('[data-mem-pin]').forEach((b) => {
      b.onclick = () => {
        const m = state.users.find((x) => x.id === b.dataset.memPin);
        if (!m) return;
        openIosPromptModal({
          title: '🔑 Đổi mật khẩu thành viên',
          message: `Nhập mật khẩu mới (6–12 chữ số) cho ${m.displayName}:`,
          defaultValue: '',
          placeholder: 'VD: 123456',
          inputType: 'password',
          inputMode: 'numeric',
          confirmText: 'Cập nhật mật khẩu',
          onConfirm: async (np) => {
            if (!np) return;
            if (!/^\d{6,12}$/.test(np.trim())) return showToast('Mật khẩu phải gồm 6–12 chữ số!', 'error');
            const salt = U.generateSalt();
            m.pinSalt = salt;
            m.pinHash = await U.hashPin(np.trim(), salt);
            m.pinLen = np.trim().length;
            m.failedAttempts = 0;
            m.lockUntil = 0;
            m.updatedAt = Date.now();
            await persistAll(true);
            if (SYNC.getActiveScriptEndpoint() && SYNC.isDeviceSyncedForUser(u.id)) await SYNC.syncUp(u, buildSyncPayload, true);
            showToast(`Đã đổi mật khẩu & mở khoá cho ${m.displayName}!`, 'success');
            openSettingsModal();
          }
        });
      };
    });
    root.querySelectorAll('[data-mem-del]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.memDel;
        const m = state.users.find((x) => x.id === id);
        showConfirmDelete(`Xoá tài khoản thành viên "${m?.displayName || ''}"?`, async () => {
          state.users = state.users.filter((x) => x.id !== id);
          await persistAll(true);
          if (SYNC.getActiveScriptEndpoint() && SYNC.isDeviceSyncedForUser(u.id)) await SYNC.syncUp(u, buildSyncPayload, true);
          openSettingsModal();
          showToast('Đã xoá tài khoản thành viên', 'success');
        });
      };
    });

    // Logo upload
    const logoFile = root.querySelector('#setLogoFile');
    const pickLogoBtn = root.querySelector('#pickLogoBtn');
    if (pickLogoBtn && logoFile) {
      pickLogoBtn.onclick = () => logoFile.click();
      logoFile.onchange = async () => {
        const f = logoFile.files[0];
        if (!f) return;
        const comp = await U.compressImageFile(f, 300 * 1024);
        tempLogo = comp.dataUrl;
        root.querySelector('#setLogoPreview').src = tempLogo;
      };
    }
    const clearLogoBtn = root.querySelector('#clearLogoBtn');
    if (clearLogoBtn) {
      clearLogoBtn.onclick = () => {
        tempLogo = '';
        root.querySelector('#setLogoPreview').src = './assets/icon.svg';
      };
    }

    // Personal Signature upload + drawing
    const sigFile = root.querySelector('#setSigFile');
    const pickSigBtn = root.querySelector('#pickSigBtn');
    if (pickSigBtn && sigFile) {
      pickSigBtn.onclick = () => sigFile.click();
      sigFile.onchange = async () => {
        const f = sigFile.files[0];
        if (!f) return;
        tempSig = await U.processSignatureImage(f, true);
        const prev = root.querySelector('#setSigPreview');
        prev.outerHTML = `<img id="setSigPreview" src="${tempSig}" style="max-height:46px;max-width:120px;object-fit:contain;" />`;
        showToast('Đã tải & tự động tách nền trắng chữ ký!', 'success');
      };
    }

    const drawBox = root.querySelector('#drawSigBox');
    const canvas = root.querySelector('#sigCanvas');
    if (canvas && drawBox) {
      const ctx = canvas.getContext('2d');
      ctx.strokeStyle = 'rgba(11, 61, 145, 0.94)';
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      let drawing = false;

      function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        return {
          x: (pt.clientX - rect.left) * (canvas.width / rect.width),
          y: (pt.clientY - rect.top) * (canvas.height / rect.height)
        };
      }
      const startDraw = (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
      const moveDraw = (e) => { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); };
      const endDraw = () => { drawing = false; };
      canvas.addEventListener('mousedown', startDraw);
      canvas.addEventListener('mousemove', moveDraw);
      window.addEventListener('mouseup', endDraw);
      cleanups.push(() => window.removeEventListener('mouseup', endDraw));
      canvas.addEventListener('touchstart', startDraw, { passive: false });
      canvas.addEventListener('touchmove', moveDraw, { passive: false });
      canvas.addEventListener('touchend', endDraw);

      root.querySelector('#drawSigToggleBtn').onclick = () => drawBox.classList.toggle('hidden');
      root.querySelector('#clearSigCanvasBtn').onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
      root.querySelector('#applySigCanvasBtn').onclick = () => {
        tempSig = exportTrimmedSignaturePng(canvas);
        const prev = root.querySelector('#setSigPreview');
        prev.outerHTML = `<img id="setSigPreview" src="${tempSig}" style="max-height:46px;max-width:120px;object-fit:contain;" />`;
        drawBox.classList.add('hidden');
        showToast('Đã vẽ chữ ký mực xanh 0,5mm! Nhấn Lưu để áp dụng.', 'success');
      };
    }

    const saveProfileBtn = root.querySelector('#saveProfileBtn');
    if (saveProfileBtn) {
      saveProfileBtn.onclick = async () => {
        const newName = root.querySelector('#setProfName').value.trim();
        if (!isAdmin && !newName) return showToast('Tên hiển thị không được để trống!', 'error');
        const newUnit = isAdmin ? root.querySelector('#setProfUnit').value.trim() : undefined;

        saveProfileBtn.disabled = true;
        const res = await updateUserAccountSafely(u, {
          displayName: newName,
          signature: tempSig,
          unitName: newUnit,
          logo: isAdmin ? tempLogo : undefined
        });
        saveProfileBtn.disabled = false;

        if (!res.ok) return showToast('Lỗi lưu thông tin lên máy chủ: ' + res.error, 'error', 4000);
        if (!isAdmin) {
          const memAccInp = root.querySelector('#memAccountName');
          if (memAccInp) memAccInp.value = newName;
          await recordAudit('edit', `Thành viên "${newName}" đã cập nhật thông tin hiển thị / chữ ký cá nhân.`);
        }
        renderHeaderIdentity();
        if (state.activeTab !== 'tab5' && state.activeTab !== 'tab6') refreshLiveA4Preview(state.activeTab);
        showToast('Đã lưu thông tin & chữ ký cá nhân!', 'success');
      };
    }

    // V3.9.7: Kho nháp 10 chữ ký & 10 con dấu đỏ cho từng đơn vị (CDMS & AMSCT) trong Mục chức vụ
    const extractUnitMediaList = (unitKey, arrKey, singleKey) => {
      const ca = (state.certAssets && state.certAssets[unitKey]) || {};
      if (Array.isArray(ca[arrKey]) && ca[arrKey].length > 0) {
        return ca[arrKey].filter((x) => typeof x === 'string' && x.length > 0).slice(0, 10);
      }
      return ca[singleKey] ? [ca[singleKey]] : [];
    };
    const posMediaDraft = {
      CDMS: {
        signatures: extractUnitMediaList('CDMS', 'signatures', 'signature'),
        stamps: extractUnitMediaList('CDMS', 'stamps', 'stamp')
      },
      AMSCT: {
        signatures: extractUnitMediaList('AMSCT', 'signatures', 'signature'),
        stamps: extractUnitMediaList('AMSCT', 'stamps', 'stamp')
      }
    };

    const renderPosMediaGrids = (unitKey) => {
      if (!isAdmin) return;
      const curM = posMediaDraft[unitKey] || { signatures: [], stamps: [] };
      const hdr = root.querySelector('#posMediaHeader');
      if (hdr) hdr.textContent = `🖋 Kho Chữ ký & Con dấu đỏ cho Chứng chỉ — Đơn vị ${unitKey} (Tối đa 10 mẫu/loại)`;

      const sigCnt = root.querySelector('#posSigCountLbl');
      if (sigCnt) sigCnt.textContent = String(curM.signatures.length);
      const stpCnt = root.querySelector('#posStampCountLbl');
      if (stpCnt) stpCnt.textContent = String(curM.stamps.length);

      const clrSigBtn = root.querySelector('#posClearSigsBtn');
      if (clrSigBtn) clrSigBtn.classList.toggle('hidden', curM.signatures.length === 0);
      const clrStpBtn = root.querySelector('#posClearStampsBtn');
      if (clrStpBtn) clrStpBtn.classList.toggle('hidden', curM.stamps.length === 0);

      const sigGrid = root.querySelector('#posSigsGrid');
      if (sigGrid) {
        sigGrid.innerHTML = curM.signatures.length === 0
          ? '<div class="field-hint" style="grid-column:1/-1;padding:6px 0;">Chưa có chữ ký nào. Bấm "➕ Tải chữ ký" để tải lên (tối đa 10 ảnh).</div>'
          : curM.signatures.map((src, idx) => `
              <div class="pos-media-thumb" title="Chữ ký #${idx + 1}">
                <span class="pos-media-idx">#${idx + 1}</span>
                <img src="${src}" alt="Chữ ký ${idx + 1}" />
                <button type="button" class="pos-media-del" data-pos-del-sig="${idx}" title="Xoá chữ ký #${idx + 1}">&times;</button>
              </div>
            `).join('');
        sigGrid.querySelectorAll('[data-pos-del-sig]').forEach((b) => {
          b.onclick = () => {
            curM.signatures.splice(Number(b.dataset.posDelSig), 1);
            renderPosMediaGrids(unitKey);
          };
        });
      }

      const stpGrid = root.querySelector('#posStampsGrid');
      if (stpGrid) {
        stpGrid.innerHTML = curM.stamps.length === 0
          ? '<div class="field-hint" style="grid-column:1/-1;padding:6px 0;">Chưa có con dấu đỏ nào. Bấm "➕ Tải con dấu đỏ" để tải lên (tối đa 10 ảnh).</div>'
          : curM.stamps.map((src, idx) => `
              <div class="pos-media-thumb" title="Con dấu #${idx + 1}">
                <span class="pos-media-idx is-red">#${idx + 1}</span>
                <img src="${src}" alt="Con dấu ${idx + 1}" />
                <button type="button" class="pos-media-del" data-pos-del-stamp="${idx}" title="Xoá con dấu #${idx + 1}">&times;</button>
              </div>
            `).join('');
        stpGrid.querySelectorAll('[data-pos-del-stamp]').forEach((b) => {
          b.onclick = () => {
            curM.stamps.splice(Number(b.dataset.posDelStamp), 1);
            renderPosMediaGrids(unitKey);
          };
        });
      }
    };

    if (isAdmin) {
      renderPosMediaGrids(state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS');

      const handlePosMediaUpload = async (fileList, kind) => {
        const unitKey = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
        const arr = kind === 'signature' ? posMediaDraft[unitKey].signatures : posMediaDraft[unitKey].stamps;
        const remain = 10 - arr.length;
        if (remain <= 0) {
          return showToast(`Đơn vị ${unitKey} đã đủ tối đa 10 ${kind === 'signature' ? 'chữ ký' : 'con dấu'}! Hãy xoá bớt trước khi thêm.`, 'error', 3200);
        }
        const files = Array.from(fileList || []).slice(0, remain);
        if (!files.length) return;
        const processor = (window.CertificateBuilder && window.CertificateBuilder.processStampOrSignaturePng)
          ? window.CertificateBuilder.processStampOrSignaturePng
          : (f) => U.processSignatureImage(f, true);

        let added = 0;
        let firstPreview = '';
        for (const f of files) {
          try {
            const png = await processor(f, kind);
            arr.push(png);
            if (!firstPreview) firstPreview = png;
            added++;
          } catch (err) {
            showToast(`Lỗi xử lý tệp ${f.name}: ${err.message}`, 'error', 3200);
          }
        }
        if (added > 0) {
          await playUploadParticleAnimation(firstPreview, files[0].name, added, `Đã tải & tách nền ${added} ${kind === 'signature' ? 'chữ ký' : 'con dấu đỏ'}`);
          renderPosMediaGrids(unitKey);
          const extraNote = (fileList.length > remain) ? ` (chỉ nhận tối đa 10 mẫu/đơn vị)` : '';
          showToast(`Đã thêm ${added} ${kind === 'signature' ? 'chữ ký' : 'con dấu'} cho ${unitKey}${extraNote}. Bấm Lưu để đồng bộ!`, 'success', 3000);
        }
      };

      const addSigsBtn = root.querySelector('#posAddSigsBtn');
      const sigFilesInp = root.querySelector('#posSigFilesInp');
      if (addSigsBtn && sigFilesInp) {
        addSigsBtn.onclick = () => sigFilesInp.click();
        sigFilesInp.onchange = async () => {
          await handlePosMediaUpload(sigFilesInp.files, 'signature');
          sigFilesInp.value = '';
        };
      }
      const clrSigsBtn = root.querySelector('#posClearSigsBtn');
      if (clrSigsBtn) {
        clrSigsBtn.onclick = () => {
          const unitKey = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
          posMediaDraft[unitKey].signatures = [];
          renderPosMediaGrids(unitKey);
        };
      }

      const addStampsBtn = root.querySelector('#posAddStampsBtn');
      const stampFilesInp = root.querySelector('#posStampFilesInp');
      if (addStampsBtn && stampFilesInp) {
        addStampsBtn.onclick = () => stampFilesInp.click();
        stampFilesInp.onchange = async () => {
          await handlePosMediaUpload(stampFilesInp.files, 'stamp');
          stampFilesInp.value = '';
        };
      }
      const clrStampsBtn = root.querySelector('#posClearStampsBtn');
      if (clrStampsBtn) {
        clrStampsBtn.onclick = () => {
          const unitKey = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
          posMediaDraft[unitKey].stamps = [];
          renderPosMediaGrids(unitKey);
        };
      }
    }

    // V3.1 FIXED: Smooth in-place switching between CDMS & AMSCT without reopening/jumping modal scroll!
    root.querySelectorAll('#posUnitSeg [data-pos-unit]').forEach((btn) => {
      btn.onclick = () => {
        const targetUnit = btn.dataset.posUnit === 'AMSCT' ? 'AMSCT' : 'CDMS';
        // Nếu là Admin, lưu nháp giá trị đang gõ ở đơn vị cũ trước khi chuyển sang đơn vị kia
        if (isAdmin) {
          const prevUnit = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
          const dInp = root.querySelector('#pos_director');
          if (dInp) {
            state.positionsConfig[prevUnit] = {
              director: dInp.value.trim(),
              deputyDirector: root.querySelector('#pos_deputyDirector').value.trim(),
              accountant: root.querySelector('#pos_accountant').value.trim(),
              treasurer: root.querySelector('#pos_treasurer').value.trim(),
              specialist: root.querySelector('#pos_specialist').value.trim()
            };
          }
        }
        state.settingsPosTab = targetUnit;
        root.querySelectorAll('#posUnitSeg [data-pos-unit]').forEach((b) => {
          b.classList.toggle('active', b.dataset.posUnit === targetUnit);
        });

        const nextPos = getEffectivePositionsForUnit(targetUnit);
        if (isAdmin) {
          root.querySelector('#lbl_pos_dir').textContent = `Giám đốc (${targetUnit})`;
          root.querySelector('#lbl_pos_dep').textContent = `Phó Giám đốc (${targetUnit})`;
          root.querySelector('#lbl_pos_acc').textContent = `Kế toán (${targetUnit})`;
          root.querySelector('#lbl_pos_tre').textContent = `Thủ quỹ (${targetUnit})`;
          root.querySelector('#lbl_pos_spe').textContent = `Chuyên viên (${targetUnit})`;
          root.querySelector('#pos_director').value = nextPos.director || '';
          root.querySelector('#pos_deputyDirector').value = nextPos.deputyDirector || '';
          root.querySelector('#pos_accountant').value = nextPos.accountant || '';
          root.querySelector('#pos_treasurer').value = nextPos.treasurer || '';
          root.querySelector('#pos_specialist').value = nextPos.specialist || '';
          root.querySelector('#savePositionsBtn').textContent = `💾 Lưu chức vụ, chữ ký & con dấu (${targetUnit})`;
          renderPosMediaGrids(targetUnit);
        } else {
          root.querySelector('#mem_pos_dir').value = nextPos.director || 'Chưa thiết lập';
          root.querySelector('#mem_pos_dep').value = nextPos.deputyDirector || 'Chưa thiết lập';
          root.querySelector('#mem_pos_acc').value = nextPos.accountant || 'Chưa thiết lập';
          root.querySelector('#mem_pos_tre').value = nextPos.treasurer || 'Chưa thiết lập';
        }
      };
    });

    // Save Positions + 10 Signatures & 10 Stamps (Admin)
    const savePosBtn = root.querySelector('#savePositionsBtn');
    if (savePosBtn && isAdmin) {
      savePosBtn.onclick = async () => {
        const unitKey = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
        const dirName = root.querySelector('#pos_director').value.trim();
        state.positionsConfig[unitKey] = {
          director: dirName,
          deputyDirector: root.querySelector('#pos_deputyDirector').value.trim(),
          accountant: root.querySelector('#pos_accountant').value.trim(),
          treasurer: root.querySelector('#pos_treasurer').value.trim(),
          specialist: root.querySelector('#pos_specialist').value.trim()
        };

        // Đồng bộ kho 10 chữ ký & 10 con dấu đỏ vào state.certAssets[unitKey]
        state.certAssets = state.certAssets || {};
        const prevCA = state.certAssets[unitKey] || {};
        const sigs = (posMediaDraft[unitKey].signatures || []).slice(0, 10);
        const stps = (posMediaDraft[unitKey].stamps || []).slice(0, 10);
        state.certAssets[unitKey] = {
          ...prevCA,
          signerName: prevCA.signerName || dirName || '',
          signatures: sigs,
          stamps: stps,
          signature: sigs[0] || '',
          stamp: stps[0] || '',
          updatedAt: Date.now()
        };

        ['tab1', 'tab2', 'tab3', 'tab4'].forEach((tid) => {
          const ed = state.editors[tid];
          if (!ed) return;
          ed.forms.forEach((f) => {
            if (f.unitKey === unitKey) applyPositionNamesToForm(f, true);
          });
        });
        await persistAll(true);
        triggerImmediateSyncUp();
        if (state.activeTab === 'tab6' && EXT && typeof EXT.refreshCertAssetsView === 'function') {
          EXT.refreshCertAssetsView();
        } else if (state.activeTab !== 'tab5' && state.activeTab !== 'tab6') {
          renderFormTabWorkspace(state.activeTab);
        }
        showToast(`Đã lưu Chức vụ, ${sigs.length} chữ ký & ${stps.length} con dấu cho ${unitKey}!`, 'success', 2800);
      };
    }

    // V3.1 NEW: Save Allowance Rules (Admin)
    const saveAlwBtn = root.querySelector('#saveAllowanceBtn');
    if (saveAlwBtn && isAdmin) {
      saveAlwBtn.onclick = async () => {
        state.allowanceRules = {
          innerAmount: root.querySelector('#alw_innerAmount').value.trim(),
          innerKeywords: root.querySelector('#alw_innerKeywords').value.trim(),
          nearAmount: root.querySelector('#alw_nearAmount').value.trim() || '150.000',
          nearKeywords: root.querySelector('#alw_nearKeywords').value.trim(),
          provinceAmount: root.querySelector('#alw_provinceAmount').value.trim() || '200.000',
          farAmount: root.querySelector('#alw_farAmount').value.trim() || '500.000',
          farKeywords: root.querySelector('#alw_farKeywords').value.trim()
        };
        await persistAll(true);
        showToast('Đã lưu định mức Công tác phí & đồng bộ toàn nhóm!', 'success');
      };
    }

    // Sync Config & Diagnostics
    const saveSyncCfgBtn = root.querySelector('#saveSyncCfgBtn');
    if (saveSyncCfgBtn) {
      saveSyncCfgBtn.onclick = async () => {
        const cfg = {
          scriptUrl: root.querySelector('#setScriptUrl').value.trim(),
          useCloudflareProxy: root.querySelector('#setUseCfProxy').checked,
          r2Endpoint: root.querySelector('#setR2Endpoint').value.trim() || '/api/r2',
          r2Token: root.querySelector('#setR2Token').value.trim(),
          teraboxUrl: root.querySelector('#setTeraboxUrl').value.trim()
        };
        SYNC.saveSyncConfig(cfg);
        await SYNC.detectCloudflareProxy();
        SYNC.evaluateInitialStatus(u);
        showToast('Đã lưu cấu hình đồng bộ!', 'success');
      };
    }

    const testCfSyncBtn = root.querySelector('#testCfSyncBtn');
    if (testCfSyncBtn) {
      testCfSyncBtn.onclick = async () => {
        const ok = await SYNC.detectCloudflareProxy();
        const line = root.querySelector('#cfSyncStatusLine');
        if (ok) {
          if (line) {
            line.style.color = '#059669';
            line.textContent = '✅ Đã kết nối tự động Cloudflare Secrets Proxy (/api/sync) cho toàn bộ thiết bị!';
          }
          showToast('Cloudflare /api/sync đã sẵn sàng! Mọi thiết bị mới sẽ tự động đồng bộ.', 'success', 3400);
        } else {
          if (line) {
            line.style.color = '#dc2626';
            line.textContent = '⚠️ Chưa thấy Secret APPS_SCRIPT_URL trên Cloudflare Pages (nhớ bấm Retry deployment sau khi thêm Secret).';
          }
          showToast('Chưa phát hiện Secret APPS_SCRIPT_URL trên Cloudflare Pages!', 'error', 4200);
        }
      };
    }

    const testR2Btn = root.querySelector('#testR2Btn');
    if (testR2Btn) {
      testR2Btn.onclick = async () => {
        const ep = root.querySelector('#setR2Endpoint').value.trim() || '/api/r2';
        try {
          const res = await fetch(`${ep}?ping=1`, { cache: 'no-store' });
          const j = await res.json();
          if (j && j.ok) showToast(j.message || 'Kết nối Cloudflare R2 thành công!', 'success');
          else showToast((j && j.error) || 'Chưa kết nối được R2 Bucket.', 'error', 4000);
        } catch (_) {
          showToast('Chưa tìm thấy Cloudflare Function /api/r2 (chỉ hoạt động sau khi deploy lên Cloudflare Pages).', 'error', 4500);
        }
      };
    }

    const forceCacheBtn = root.querySelector('#forceClearCacheBtn');
    if (forceCacheBtn) {
      forceCacheBtn.onclick = async () => {
        showToast('Đang xoá cache trình duyệt & cập nhật giao diện mới nhất...', 'info', 2000);
        await U.clearBrowserCachesAndReload();
      };
    }

    const wipeBtn = root.querySelector('#wipeTabDataBtn');
    if (wipeBtn && isAdmin) {
      wipeBtn.onclick = async () => {
        const target = root.querySelector('#wipeTabTarget').value;
        const pin = root.querySelector('#wipeAdminPin').value.trim();
        const checkHash = await U.hashPin(pin, u.pinSalt || '');
        if (checkHash !== u.pinHash) return showToast('Mật khẩu Quản trị viên không đúng!', 'error');
        showConfirmDelete(`Xác nhận xoá toàn bộ dữ liệu của [${target === 'ALL' ? 'TẤT CẢ CÁC TAB' : target.toUpperCase()}]?`, async () => {
          if (target === 'ALL') {
            state.records = [];
            state.schedules = [];
            state.schedRows = [];
            state.qrHistory = [];
            state.certHistory = [];
            await DB.clearAllBlobs();
          } else if (target === 'tab5') {
            state.schedules = [];
            state.schedRows = [];
          } else if (target === 'tab6') {
            state.qrHistory = [];
          } else if (target === 'tab6_cert') {
            state.certHistory = [];
          } else {
            state.records = state.records.filter((r) => r.tabId !== target);
          }
          await persistAll(true);
          await recordAudit('delete', `Quản trị viên đã xoá toàn bộ dữ liệu mục: ${target}`);
          closeModal();
          renderActiveTab();
          showToast('Đã xoá sạch dữ liệu mục đã chọn!', 'success');
        });
      };
    }
    return () => {
      cleanups.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }

  // ==================== GLOBAL EVENTS & BOOT ====================
  function bindGlobalEvents() {
    document.getElementById('pinKeypad').addEventListener('click', (e) => {
      const btn = e.target.closest('.pin-key');
      if (!btn) return;
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 130);
      if (btn.dataset.digit !== undefined) {
        handlePinDigit(btn.dataset.digit);
      } else if (btn.dataset.action === 'back') {
        state.pinBuffer = state.pinBuffer.slice(0, -1);
        renderPinPadState('');
      } else if (btn.dataset.action === 'clear') {
        state.pinBuffer = '';
        renderPinPadState('');
      }
    });

    window.addEventListener('keydown', (e) => {
      if (document.getElementById('loginScreen').classList.contains('hidden')) return;
      if (!state.selectedLoginUserId) return;
      if (/^[0-9]$/.test(e.key)) handlePinDigit(e.key);
      else if (e.key === 'Backspace') {
        state.pinBuffer = state.pinBuffer.slice(0, -1);
        renderPinPadState('');
      }
    });

    document.getElementById('forgotPinBtn').onclick = async () => {
      const user = state.users.find((u) => u.id === state.selectedLoginUserId);
      if (!user) return;
      if (user.role === 'admin') {
        await triggerAdminForgotEmail(user);
      } else {
        await recordAudit('forgot_pin', `Thành viên "${user.displayName}" yêu cầu hỗ trợ quên mật khẩu từ màn hình đăng nhập.`, { targetUserId: user.id });
        showToast('Đã gửi thông báo quên mật khẩu đến Quản trị viên!', 'success', 3500);
      }
    };

    SYNC.subscribe(renderSyncPill);
    document.getElementById('syncPillBtn').onclick = async () => {
      const s = SYNC.getState();
      if (s.status === 'unlinked') {
        await SYNC.detectCloudflareProxy();
        if (SYNC.getActiveScriptEndpoint() && state.currentUser) {
          const r0 = await SYNC.syncDown(state.currentUser, mergeRemoteData);
          if (r0 && r0.ok) showToast('Đồng bộ dữ liệu từ máy chủ thành công! Đã mở khoá đồng bộ 2 chiều.', 'success');
          else if (r0 && r0.error) showToast(`Lỗi đồng bộ: ${r0.error}`, 'error', 4500);
          return;
        }
        if (isCurrentUserAdmin()) {
          state.settingsOpenSections.sync = true;
          openSettingsModal();
        } else {
          showToast('Hệ thống đồng bộ chưa được Quản trị viên kích hoạt trên Cloudflare.', 'error', 3500);
        }
        return;
      }
      if (!state.currentUser) return;
      if (s.status === 'needs_initial_pull' || !SYNC.isDeviceSyncedForUser(state.currentUser.id)) {
        const rPull = await SYNC.syncDown(state.currentUser, mergeRemoteData);
        if (rPull && rPull.ok) {
          showToast('Đồng bộ dữ liệu từ máy chủ thành công! Đã mở khoá đồng bộ 2 chiều.', 'success', 3200);
        } else if (rPull && rPull.error) {
          showToast(`Không thể đồng bộ xuống: ${rPull.error}`, 'error', 4800);
        }
      } else {
        const rUp = await SYNC.syncUp(state.currentUser, buildSyncPayload, {
          forceImmediate: true,
          onDataMerged: mergeRemoteData
        });
        if (rUp && rUp.ok) {
          showToast('Đã đồng bộ 2 chiều hoàn tất!', 'success', 2000);
        } else if (rUp && rUp.error && !rUp.busy) {
          showToast(`Lỗi đồng bộ lên: ${rUp.error}`, 'error', 4500);
        }
      }
    };

    document.getElementById('btnAccount').onclick = openAccountModal;
    document.getElementById('btnNotify').onclick = openNotifyModal;
    document.getElementById('btnSettings').onclick = openSettingsModal;
    document.getElementById('btnTheme').onclick = () => {
      const dark = document.body.classList.toggle('dark-mode');
      localStorage.setItem('qtdt_theme', dark ? 'dark' : 'light');
    };

    document.getElementById('sidebarCollapseBtn').onclick = () => {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      localStorage.setItem('qtdt_sidebar_collapsed', collapsed ? '1' : '0');
    };

    window.addEventListener('resize', syncHeaderHeightVar, { passive: true });

    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
      const bar = document.getElementById('mobileBottomBar');
      if (!bar) return;
      const curY = window.scrollY;
      if (curY > lastScrollY + 14 && curY > 60) {
        bar.classList.add('bar-hidden');
      } else if (curY < lastScrollY - 10 || curY < 30) {
        bar.classList.remove('bar-hidden');
      }
      lastScrollY = curY;
    }, { passive: true });

    document.getElementById('mobilePreviewFab').onclick = () => {
      if (state.activeTab === 'tab5') return;
      if (state.activeTab === 'tab6') {
        if (EXT && typeof EXT.openZoomedA4Preview === 'function') {
          EXT.openZoomedA4Preview(EXT.getActiveSubTab());
        }
        return;
      }
      openFullA4ViewerModal(state.activeTab);
    };

    document.addEventListener('click', (e) => {
      if (state.mobileExtOpen) {
        const pop = document.getElementById('mobileExtPopover');
        if (pop && !pop.contains(e.target) && !e.target.closest('[data-mob-tab="tab6"]')) {
          closeMobileExtPopover();
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        U.checkAndClearCacheOnUpdate((ver) => showToast(`Đang cập nhật giao diện mới V${ver}...`, 'info', 2500));
      }
    });
  }

  async function boot() {
    const reloading = await U.checkAndClearCacheOnUpdate((ver) => {
      showToast(`Đang cập nhật phiên bản mới V${ver}...`, 'info', 2500);
    });
    if (reloading) return;

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js?v=3.9.7').then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }

    if (state.versionTimer) clearInterval(state.versionTimer);
    state.versionTimer = setInterval(() => {
      U.checkAndClearCacheOnUpdate((ver) => showToast(`Đang cập nhật giao diện mới V${ver}...`, 'info', 2500));
    }, 5 * 60 * 1000);

    await loadLocalData();
    if (EXT && typeof EXT.init === 'function') {
      EXT.init({
        showToast,
        openModal,
        closeModal,
        openScaledA4Modal,
        bindSplitResizer,
        getSplitLeftPct: () => state.splitLeftPct,
        getCurrentUser: () => state.currentUser,
        getAdminLogo: () => {
          const adm = state.users.find((x) => x.role === 'admin');
          return (adm && adm.logo) || './assets/icon.svg';
        },
        playUploadAnimation: playUploadParticleAnimation,
        showConfirmDelete,
        getQrHistory: getUserVisibleQrHistory,
        saveQrHistoryItem,
        deleteQrHistoryItem,
        isAdmin: () => isCurrentUserAdmin(),
        getUsersBasic: () => (state.users || []).map((x) => ({ id: x.id, displayName: x.displayName, role: x.role })),
        getCertHistory: getVisibleCertHistory,
        saveCertHistoryItem,
        deleteCertHistoryItem,
        getCertAssets: () => state.certAssets || {},
        saveCertUnitAssets,
        getPositionsConfig: () => state.positionsConfig || {},
        openPositionsSettings: (unitKey) => {
          if (!isCurrentUserAdmin()) {
            showToast('Chỉ Quản trị viên mới có thể mở Cài đặt kho Chức vụ / Chữ ký / Con dấu.', 'info', 3000);
            return;
          }
          state.settingsOpenSections.positions = true;
          state.settingsPosTab = unitKey === 'AMSCT' ? 'AMSCT' : 'CDMS';
          openSettingsModal();
        }
      });
    }
    bindGlobalEvents();
    await SYNC.detectCloudflareProxy();

    try {
      const sess = JSON.parse(localStorage.getItem('qtdt_session') || 'null');
      if (sess && sess.userId && Date.now() < sess.expiresAt) {
        const user = state.users.find((u) => u.id === sess.userId);
        if (user) {
          await enterAppSession(user, true);
          return;
        }
      }
    } catch (_) {}

    renderLoginScreen();
    refreshUsersForLoginScreen();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
