(() => {
  const U = window.AppUtils;
  const DB = window.AppDB;
  const CFG = window.APP_CONFIG;
  const TPL = window.DocTemplates;
  const EXP = window.DocExporter;
  const SYNC = window.SyncEngine;
  const SCHED = window.ScheduleManager;

  // ==================== APP STATE ====================
  const state = {
    users: [],
    currentUser: null,
    selectedLoginUserId: null,
    pinBuffer: '',
    activeTab: 'tab1',
    records: [],
    schedules: [],
    lecturerTable: {
      columns: [...CFG.DEFAULT_LECTURER_COLUMNS],
      rows: []
    },
    positionsConfig: JSON.parse(JSON.stringify(CFG.DEFAULT_POSITIONS)),
    audits: [],
    pendingAudits: [],
    presets: {
      names: [],
      defaultName: '',
      destinations: [],
      reasons: [],
      currencies: [],
      signers: { director: [], accountant: [], treasurer: [], proposer: [] },
      personalPositions: null
    },
    editors: {},
    historySearch: { tab1: '', tab2: '', tab3: '', tab4: '' },
    historyCollapsed: {},
    schedMonth: new Date().getMonth() + 1,
    schedYear: new Date().getFullYear(),
    schedRows: [],
    schedEditingHistoryId: null,
    schedCollapsed: {},
    deviceInfo: { deviceName: 'Trình duyệt Web', ip: '', summary: 'Đang xác định...' },
    sessionTimer: null,
    versionTimer: null,
    unreadAudits: 0,
    lastSeenAuditTs: Number(localStorage.getItem('qtdt_last_audit_ts') || 0),
    settingsOpenSections: { members: false, positions: false, sync: false },
    settingsPosTab: 'CDMS',
    editingRecordId: { tab1: null, tab2: null, tab3: null, tab4: null },
    splitLeftPct: Math.max(30, Math.min(72, Number(localStorage.getItem('qtdt_split_left_pct') || 52))),
    previewResizeObserver: null
  };

  // ==================== SVG ICONS ====================
  const TAB_ICONS = {
    receipt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
    // Tab 2: Người đàn ông đeo kính, cầm sổ
    lecturer: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="6.8" r="3.4"/><rect x="6.5" y="5.8" width="2.4" height="1.8" rx="0.6"/><rect x="10.1" y="5.8" width="2.4" height="1.8" rx="0.6"/><path d="M8.9 6.6h1.2"/><path d="M3.5 20.5v-1.2a4.6 4.6 0 0 1 4.6-4.6h2.8a4.2 4.2 0 0 1 2.5.8"/><rect x="14.2" y="10.2" width="6.8" height="9.4" rx="1.2"/><path d="M16.2 10.2v9.4"/><path d="M17.8 13.4h1.6"/><path d="M17.8 16h1.6"/></svg>',
    // Tab 3: Người ngồi trên ô tô
    car: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.2" cy="8.2" r="1.5"/><path d="M7.2 12.2c.4-1.2 1.2-1.7 2-1.7s1.6.5 2 1.7"/><path d="M4.5 12.5 6.4 7.8A2 2 0 0 1 8.3 6.5h6.6a2 2 0 0 1 1.8 1.2l1.8 4.8"/><path d="M2.5 13.8a1.5 1.5 0 0 1 1.5-1.3h16a1.5 1.5 0 0 1 1.5 1.5v3a1 1 0 0 1-1 1h-1.5"/><path d="M2.5 13.8V17a1 1 0 0 0 1 1H5"/><path d="M9 18h6"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    calendar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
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

  function showConfirmDelete(message, onConfirm) {
    openModal({
      title: 'Xác nhận xoá dữ liệu',
      size: 'modal-sm',
      bodyHtml: `<p style="margin:0;font-size:14.5px;line-height:1.5;">${U.escapeHtml(message || 'Bạn có chắc chắn muốn xoá dữ liệu này không? Thao tác này không thể hoàn tác.')}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-glass" data-close-modal>Huỷ thao tác</button>
        <button type="button" class="btn btn-danger" id="confirmDeleteOkBtn">Xác nhận</button>
      `,
      onMount: (root) => {
        root.querySelector('#confirmDeleteOkBtn').onclick = async () => {
          closeModal();
          await onConfirm();
        };
      }
    });
  }

  function openModal({ title, bodyHtml, footerHtml = '', headerExtraHtml = '', size = '', bodyClass = '', backdropClass = '', onMount }) {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop ${backdropClass}" id="activeModalBackdrop">
        <div class="modal-box ${size}" id="activeModalBox">
          <div class="modal-header">
            <h3 class="modal-title">${U.escapeHtml(title)}</h3>
            <div class="modal-header-actions">
              ${headerExtraHtml}
              <button type="button" class="modal-close" data-close-modal>&times;</button>
            </div>
          </div>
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

  function closeModal() {
    const root = document.getElementById('modalRoot');
    if (root) root.innerHTML = '';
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
    // Thành viên luôn dùng chức vụ & tên người ký cố định do Quản trị viên cấu hình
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
      reason: '',
      courseName: '',
      lecturerName: '',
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

    state.records = await DB.get('records', []);
    state.schedules = await DB.get('schedules', []);
    state.audits = await DB.get('audits', []);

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
      currencies: [],
      signers: { director: [], accountant: [], treasurer: [], proposer: [] },
      personalPositions: null
    };
    if (!state.presets.signers) {
      state.presets.signers = { director: [], accountant: [], treasurer: [], proposer: [] };
    }
  }

  async function persistAll(markSyncDirty = true) {
    await DB.set('users', state.users);
    await DB.set('records', state.records);
    await DB.set('schedules', state.schedules);
    await DB.set('lecturerTable', state.lecturerTable);
    await DB.set('positionsConfig', state.positionsConfig);
    await DB.set('audits', state.audits);
    if (state.currentUser) {
      await DB.set(`presets_${state.currentUser.id}`, state.presets);
    }
    if (markSyncDirty) SYNC.markDirty();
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
    state.pendingAudits.push(ev);
    await DB.set('audits', state.audits);
    updateNotifyBadge();
    SYNC.logAuditEvent(ev);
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
  async function mergeRemoteData(data) {
    if (!data) return;
    if (Array.isArray(data.users) && data.users.length > 0) {
      const localMap = new Map(state.users.map((u) => [u.id, u]));
      state.users = data.users.map((ru) => {
        const lu = localMap.get(ru.id);
        if (lu && (lu.updatedAt || 0) > (ru.updatedAt || 0)) {
          return lu;
        }
        return ru;
      });
      if (state.currentUser) {
        const refreshed = state.users.find((u) => u.id === state.currentUser.id);
        if (refreshed) state.currentUser = refreshed;
      }
    }
    if (Array.isArray(data.records)) {
      const mapLocal = new Map(state.records.map((r) => [r.id, r]));
      state.records = data.records.map((r) => {
        const old = mapLocal.get(r.id);
        if (old && old.attachments && r.attachments) {
          r.attachments = r.attachments.map((att) => {
            const oldAtt = old.attachments.find((x) => x.id === att.id);
            return oldAtt && oldAtt.dataUrl ? { ...att, dataUrl: oldAtt.dataUrl } : att;
          });
        }
        return r;
      });
    }
    if (Array.isArray(data.schedules)) {
      state.schedules = data.schedules;
    }
    // Bảng Giảng viên phí dùng chung cho cả nhóm
    if (data.lecturerTable && Array.isArray(data.lecturerTable.columns)) {
      state.lecturerTable = data.lecturerTable;
    }
    // Mục Chức vụ CDMS/AMSCT cố định từ Quản trị viên
    if (data.positionsConfig && (data.positionsConfig.CDMS || data.positionsConfig.AMSCT)) {
      state.positionsConfig = {
        CDMS: { ...CFG.DEFAULT_POSITIONS.CDMS, ...(data.positionsConfig.CDMS || {}) },
        AMSCT: { ...CFG.DEFAULT_POSITIONS.AMSCT, ...(data.positionsConfig.AMSCT || {}) }
      };
    }
    if (data.presets && state.currentUser) {
      state.presets = { ...state.presets, ...data.presets };
    }
    if (Array.isArray(data.audits) && isCurrentUserAdmin()) {
      const byId = new Map();
      [...data.audits, ...state.audits].forEach((a) => { if (a && a.id) byId.set(a.id, a); });
      state.audits = Array.from(byId.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).slice(0, 400);
    }

    await persistAll(false);
    renderHeaderIdentity();
    updateNotifyBadge();
    if (state.currentUser) renderActiveTab();
  }

  async function buildSyncPayload() {
    const lightRecords = state.records.map((r) => ({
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
      schedules: state.schedules,
      lecturerTable: state.lecturerTable,
      positionsConfig: isCurrentUserAdmin() ? state.positionsConfig : undefined,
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

    logoImg.src = admin.logo || './assets/icon.svg';
    nameEl.textContent = (admin.displayName || '').trim();
    nameEl.classList.toggle('hidden', !nameEl.textContent);
    unitEl.textContent = (admin.unitName || '').trim();
    unitEl.classList.toggle('hidden', !unitEl.textContent);

    const listEl = document.getElementById('accountPillList');
    listEl.innerHTML = state.users.map((u) => `
      <button type="button" class="account-pill ${state.selectedLoginUserId === u.id ? 'selected' : ''}" data-uid="${U.escapeHtml(u.id)}">
        <span class="account-pill-name">${U.escapeHtml(u.displayName || u.id)}</span>
        <span class="account-pill-badge ${u.role === 'admin' ? 'admin' : ''}">${u.role === 'admin' ? 'Quản trị' : 'Thành viên'}</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.account-pill').forEach((btn) => {
      btn.onclick = () => {
        state.selectedLoginUserId = btn.dataset.uid;
        state.pinBuffer = '';
        renderLoginScreen();
        renderPinPadState();
      };
    });

    if (!state.selectedLoginUserId && state.users.length === 1) {
      state.selectedLoginUserId = state.users[0].id;
      listEl.querySelector('.account-pill')?.classList.add('selected');
    }
    renderPinPadState();
  }

  function renderPinPadState(errorMsg = '') {
    const pinSec = document.getElementById('pinSection');
    const dotsEl = document.getElementById('pinDots');
    const errEl = document.getElementById('pinErrorLine');
    const user = state.users.find((u) => u.id === state.selectedLoginUserId);

    if (!user) {
      pinSec.classList.add('hidden');
      return;
    }
    pinSec.classList.remove('hidden');

    const targetLen = Math.max(6, Math.min(12, Number(user.pinLen) || 6));
    dotsEl.innerHTML = Array.from({ length: targetLen }, (_, i) =>
      `<span class="pin-dot ${i < state.pinBuffer.length ? 'filled' : ''}"></span>`
    ).join('');

    if (user.lockUntil && user.lockUntil > Date.now()) {
      const mins = Math.ceil((user.lockUntil - Date.now()) / 60000);
      errEl.textContent = `Tài khoản bị khoá sau 5 lần nhập sai. Thử lại sau ${mins} phút.`;
    } else {
      errEl.textContent = errorMsg;
    }
  }

  async function handlePinDigit(digit) {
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
      const candidateHash = await U.hashPin(state.pinBuffer, user.pinSalt || '');
      if (candidateHash === user.pinHash) {
        user.failedAttempts = 0;
        user.lockUntil = 0;
        await DB.set('users', state.users);
        await enterAppSession(user);
      } else {
        user.failedAttempts = (user.failedAttempts || 0) + 1;
        state.pinBuffer = '';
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

    // Đảm bảo đã phát hiện Cloudflare Proxy (/api/sync) trước khi đánh giá trạng thái đồng bộ
    await SYNC.detectCloudflareProxy();
    const syncStatus = SYNC.evaluateInitialStatus(user);
    if (syncStatus === 'synced') {
      // Thiết bị đã từng đồng bộ -> tự động kéo dữ liệu về (Bảng GV phí chung + hồ sơ riêng của tài khoản)
      SYNC.syncDown(user, mergeRemoteData);
    }
    // Nếu thiết bị mới (needs_initial_pull): khoá đồng bộ chiều lên, nhấp nháy nút "Bấm để đồng bộ" cho đến khi kéo về xong!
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

  function syncHeaderHeightVar() {
    requestAnimationFrame(() => {
      const hdr = document.getElementById('appHeader');
      if (hdr && hdr.offsetHeight > 0) {
        document.documentElement.style.setProperty('--header-h', `${hdr.offsetHeight}px`);
      }
    });
  }

  function renderHeaderIdentity() {
    if (!state.currentUser) return;
    const u = state.currentUser;
    const logo = document.getElementById('headerLogo');
    const l1 = document.getElementById('headerLine1');
    const l2 = document.getElementById('headerLine2');

    logo.src = (u.role === 'admin' ? u.logo : (u.logo || (state.users.find((x) => x.role === 'admin') || {}).logo)) || './assets/icon.svg';
    l1.textContent = (u.displayName || '').trim();
    l1.classList.toggle('hidden', !l1.textContent);

    const unitToShow = u.role === 'admin' ? (u.unitName || '') : (u.unitName || getAdminFixedUnitName());
    const formattedUnit = formatUnitNameForHeader(unitToShow);
    l2.innerHTML = formattedUnit;
    l2.classList.toggle('hidden', !formattedUnit);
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

  function renderNavigation() {
    const sideContainer = document.getElementById('sidebarTabs');
    const mobContainer = document.getElementById('mobileBottomBar');

    sideContainer.innerHTML = CFG.TABS.map((t) => `
      <button type="button" class="side-tab-btn ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" data-color="${t.color}" title="${t.name}">
        <span class="side-tab-icon">${TAB_ICONS[t.icon]}</span>
        <span class="side-tab-label">${U.escapeHtml(t.name)}</span>
      </button>
    `).join('');

    mobContainer.innerHTML = CFG.TABS.map((t) => `
      <button type="button" class="mob-tab-btn ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" data-color="${t.color}">
        <span>${TAB_ICONS[t.icon]}</span>
        <span>${U.escapeHtml(t.shortName)}</span>
      </button>
    `).join('');

    [sideContainer, mobContainer].forEach((el) => {
      el.querySelectorAll('[data-tab]').forEach((b) => {
        b.onclick = () => {
          state.activeTab = b.dataset.tab;
          renderNavigation();
          renderActiveTab();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };
      });
    });
  }

  // ==================== DIRECT TOUCH SIGNATURE POPUP (BLUE FOUNTAIN INK 0.5MM + PORTRAIT/LANDSCAPE) ====================
  function openDirectSignModal(tabId, formIdx, slotKey, slotLabel, onAfterSign) {
    const ed = ensureEditor(tabId);
    const form = ed.forms[formIdx];
    if (!form) return;
    if (!form.signatures) form.signatures = { director: '', accountant: '', treasurer: '', proposer: '' };

    const defaultProposerSig = state.currentUser ? state.currentUser.signature : '';
    const existingSig = TPL.resolveSlotSignature(form, slotKey, defaultProposerSig);
    let isLandscape = false; // Mặc định màn hình dọc
    let strokes = [];

    function renderSignModal() {
      const rotateBtnHtml = `
        <button type="button" class="btn btn-xs btn-glass" id="toggleSignOrientationBtn" title="Chuyển chế độ Dọc / Xoay ngang">
          ${isLandscape ? '📱 Xoay dọc' : '🔄 Xoay ngang'}
        </button>
      `;

      openModal({
        title: `✍️ Ký trực tiếp: ${slotLabel}`,
        size: isLandscape ? 'modal-sign-landscape' : 'modal-sign-portrait',
        backdropClass: isLandscape ? 'sign-landscape-mode' : '',
        headerExtraHtml: rotateBtnHtml,
        bodyHtml: `
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <span>Bút mực nước xanh • Độ mảnh <strong>0,5mm</strong></span>
            ${existingSig ? `<span style="color:#059669;font-weight:700;">✓ Vị trí này đang có chữ ký</span>` : ''}
          </div>
          <div class="sig-pad-wrap ${isLandscape ? 'is-landscape' : 'is-portrait'}" id="directSigWrap">
            <span class="sig-pad-badge">Mực xanh 0,5mm</span>
            <canvas id="directSigCanvas" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
            <div class="sig-pad-guide"></div>
          </div>
          ${slotKey === 'proposer' ? `
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;margin-top:9px;cursor:pointer;">
              <input type="checkbox" id="saveAsDefaultSigCb" /> Lưu làm chữ ký mặc định cho các phiếu sau
            </label>` : ''}
        `,
        footerHtml: `
          <button type="button" class="btn btn-sm btn-glass" id="sigUndoBtn">↶ Hoàn tác</button>
          <button type="button" class="btn btn-sm btn-glass" id="sigClearBtn">🧹 Xoá nét</button>
          ${existingSig ? `<button type="button" class="btn btn-sm btn-danger" id="sigRemoveBtn">🗑 Gỡ chữ ký</button>` : ''}
          <button type="button" class="btn btn-sm btn-primary" id="sigApplyBtn">✔ Áp dụng chữ ký</button>
        `,
        onMount: (root) => {
          const wrap = root.querySelector('#directSigWrap');
          const canvas = root.querySelector('#directSigCanvas');
          const ctx = canvas.getContext('2d');
          const DPR = Math.max(2.5, Math.min(3.5, window.devicePixelRatio || 2.5));

          function setupCanvasSize() {
            const w = wrap.clientWidth || (isLandscape ? 640 : 380);
            const h = wrap.clientHeight || 260;
            canvas.width = Math.round(w * DPR);
            canvas.height = Math.round(h * DPR);
            ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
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

          function getNormalizedPoint(e) {
            const rect = canvas.getBoundingClientRect();
            const pt = e.touches && e.touches.length ? e.touches[0] : e;
            const rotatedMobile = isLandscape && window.innerWidth <= 720;
            let nx, ny;
            if (rotatedMobile) {
              nx = (pt.clientY - rect.top) / (rect.height || 1);
              ny = 1 - (pt.clientX - rect.left) / (rect.width || 1);
            } else {
              nx = (pt.clientX - rect.left) / (rect.width || 1);
              ny = (pt.clientY - rect.top) / (rect.height || 1);
            }
            return {
              nx: Math.max(0, Math.min(1, nx)),
              ny: Math.max(0, Math.min(1, ny)),
              t: performance.now()
            };
          }

          let isDrawing = false;
          let activeStroke = null;

          function onDown(e) {
            e.preventDefault();
            isDrawing = true;
            activeStroke = [getNormalizedPoint(e)];
            strokes.push(activeStroke);
            redrawAllStrokes();
          }
          function onMove(e) {
            if (!isDrawing || !activeStroke) return;
            e.preventDefault();
            activeStroke.push(getNormalizedPoint(e));
            redrawAllStrokes();
          }
          function onUp() {
            isDrawing = false;
            activeStroke = null;
          }

          canvas.addEventListener('pointerdown', onDown, { passive: false });
          canvas.addEventListener('pointermove', onMove, { passive: false });
          window.addEventListener('pointerup', onUp);
          canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

          requestAnimationFrame(setupCanvasSize);

          root.querySelector('#toggleSignOrientationBtn').onclick = () => {
            isLandscape = !isLandscape;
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

  // ==================== V3: FULLSCREEN FLOATING A4 VIEWER MODAL (ZOOM + DIRECT CLICK/TOUCH TO SIGN) ====================
  function openFullA4ViewerModal(tabId) {
    let viewerZoom = window.innerWidth <= 820 ? Math.max(0.42, (window.innerWidth - 36) / 794) : 1.0;

    function renderViewer() {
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
      const pctText = `${Math.round(viewerZoom * 100)}%`;

      openModal({
        title: '🔍 Xem phóng to khổ giấy A4 — Bấm ô ký để ký tay',
        size: 'modal-a4-viewer',
        bodyClass: 'a4-viewer-body',
        headerExtraHtml: `
          <div class="viewer-zoom-bar">
            <button type="button" class="btn btn-xs btn-glass" id="viewerZoomOutBtn" title="Thu nhỏ">−</button>
            <span class="viewer-zoom-label" id="viewerZoomLabel">${pctText}</span>
            <button type="button" class="btn btn-xs btn-glass" id="viewerZoomInBtn" title="Phóng to">+</button>
            <button type="button" class="btn btn-xs btn-glass" id="viewerZoomResetBtn" title="Tỷ lệ 100%">100%</button>
          </div>
          <button type="button" class="btn btn-xs btn-primary" id="viewerQuickExportBtn">📤 Xuất</button>
        `,
        bodyHtml: html,
        onMount: (root) => {
          const bodyEl = root.querySelector('.a4-viewer-body');
          bodyEl.style.setProperty('--viewer-zoom', String(viewerZoom));

          const updateZoom = (next) => {
            viewerZoom = Math.max(0.35, Math.min(1.6, Number(next.toFixed(2))));
            bodyEl.style.setProperty('--viewer-zoom', String(viewerZoom));
            const lbl = root.querySelector('#viewerZoomLabel');
            if (lbl) lbl.textContent = `${Math.round(viewerZoom * 100)}%`;
          };

          root.querySelector('#viewerZoomOutBtn').onclick = () => updateZoom(viewerZoom - 0.12);
          root.querySelector('#viewerZoomInBtn').onclick = () => updateZoom(viewerZoom + 0.12);
          root.querySelector('#viewerZoomResetBtn').onclick = () => updateZoom(1.0);
          root.querySelector('#viewerQuickExportBtn').onclick = () => {
            closeModal();
            openExportPopup(tabId);
          };

          // Bấm chuột hoặc chạm tay trực tiếp vào bất kỳ vị trí ký nào trong bản phóng to để ký ngay!
          bindPreviewSignatureClicks(bodyEl, tabId, () => {
            renderFormTabWorkspace(tabId);
            renderViewer();
          });
        }
      });
    }

    renderViewer();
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
    } else {
      document.body.classList.add('split-locked-view');
      fab.classList.remove('hidden');
      renderFormTabWorkspace(state.activeTab);
    }
  }

  // ==================== TABS 1–4 WORKSPACE (V3: INDEPENDENT FIXED PREVIEW + MIDDLE RESIZER + VIEW ICON) ====================
  function renderFormTabWorkspace(tabId) {
    const ws = document.getElementById('mainWorkspace');
    const ed = ensureEditor(tabId);
    const form = ed.forms[ed.activeFormIdx] || ed.forms[0];
    const tabMeta = CFG.TABS.find((t) => t.id === tabId);
    const isAdmin = isCurrentUserAdmin();

    // Thành viên luôn khoá cố định tên người ký (Giám đốc/Phó Giám đốc, Kế toán, Thủ quỹ) theo cấu hình Quản trị viên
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

    // Preserve left-pane scroll position across re-renders
    const prevLeftPane = document.getElementById('splitLeftPane');
    const prevScrollTop = prevLeftPane ? prevLeftPane.scrollTop : 0;

    ws.innerHTML = `
      <div class="tab-split-container" id="tabSplitContainer" style="--split-left-pct:${state.splitLeftPct}%;">
        <!-- LEFT PANE (INDEPENDENT SCROLL: FORM + HISTORY) -->
        <div class="split-left-pane" id="splitLeftPane">
          <div class="glass-panel workspace-card">
            <div class="card-header-bar">
              <h2 class="card-title">${TAB_ICONS[tabMeta.icon]} ${U.escapeHtml(tabMeta.name)}</h2>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                <div class="seg-control" id="layoutModeSeg">
                  <button type="button" class="seg-btn ${ed.layoutMode === 'one' ? 'active' : ''}" data-layout="one">1 biểu mẫu/trang</button>
                  <button type="button" class="seg-btn ${ed.layoutMode === 'two' ? 'active' : ''}" data-layout="two">2 biểu mẫu/trang</button>
                </div>
                ${tabId === 'tab2' ? `<button type="button" class="btn btn-sm btn-warning" id="openLecturerPopupBtn">📋 Giảng viên phí (Nhóm)</button>` : ''}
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

            <!-- Batch Forms Strip -->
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

            <!-- 2. Họ và tên + Lưu + Mặc định -->
            <div class="field-group">
              <label class="field-label"><span>2. ${nameLabel}</span><span class="field-hint">Tích ô vuông để đặt làm tên mặc định</span></label>
              <div class="input-with-btn">
                <input class="input-ctl" id="f_fullName" placeholder="Nhập họ và tên..." value="${U.escapeHtml(form.fullName)}" />
                <button type="button" class="btn btn-sm btn-glass" id="saveNamePresetBtn">💾 Lưu tên</button>
              </div>
              ${(state.presets.names || []).length ? `
                <div class="preset-chips" id="namePresetChips">
                  ${state.presets.names.map((nm) => `
                    <span class="preset-chip" data-pick-name="${U.escapeHtml(nm)}">
                      <input type="checkbox" class="default-name-cb" data-def-name="${U.escapeHtml(nm)}" ${state.presets.defaultName === nm ? 'checked' : ''} title="Đặt làm mặc định" />
                      <span>${U.escapeHtml(nm)}</span>
                      <span class="del-x" data-del-name="${U.escapeHtml(nm)}" title="Xoá khỏi danh sách">&times;</span>
                    </span>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Chức vụ / Chức danh (Tabs 1, 2, 3) -->
            ${tabId !== 'tab4' ? `
            <div class="field-group">
              <label class="field-label">${tabId === 'tab3' ? '3. Chức danh' : 'Chức vụ'}</label>
              <div class="form-row-2">
                <select class="select-ctl" id="f_positionSelect">
                  ${CFG.ROLES_LIST.map((r) => `<option value="${U.escapeHtml(r)}" ${(CFG.ROLES_LIST.includes(form.position) ? form.position : 'Khác') === r ? 'selected' : ''}>${U.escapeHtml(r)}</option>`).join('')}
                </select>
                <input class="input-ctl ${CFG.ROLES_LIST.includes(form.position) && form.position !== 'Khác' ? 'hidden' : ''}" id="f_customPosition" placeholder="Nhập chức vụ/chức danh..." value="${U.escapeHtml(CFG.ROLES_LIST.includes(form.position) ? form.customPosition : form.position)}" />
              </div>
            </div>` : ''}

            <!-- Tab 2: Tên giảng viên -->
            ${tabId === 'tab2' ? `
            <div class="field-group">
              <label class="field-label"><span>Tên giảng viên (trích sang Lịch công tác)</span><span class="field-hint">Tự điền khi chọn từ bảng Giảng viên phí</span></label>
              <input class="input-ctl" id="f_lecturerName" placeholder="VD: TS. Nguyễn Văn A..." value="${U.escapeHtml(form.lecturerName || '')}" />
            </div>` : ''}

            <!-- Tab 3: Nơi đến -->
            ${tabId === 'tab3' ? `
            <div class="field-group">
              <label class="field-label">4. Nơi đến</label>
              <div class="input-with-btn">
                <input class="input-ctl" id="f_destination" placeholder="VD: Hà Nội / Long Biên / Đà Nẵng / Bắc Ninh..." value="${U.escapeHtml(form.destination || '')}" />
                <button type="button" class="btn btn-sm btn-glass" id="saveDestBtn">💾 Lưu</button>
              </div>
              ${(state.presets.destinations || []).length ? `
                <div class="preset-chips">
                  ${state.presets.destinations.map((d) => `
                    <span class="preset-chip" data-pick-dest="${U.escapeHtml(d)}">
                      <span>${U.escapeHtml(d)}</span>
                      <span class="del-x" data-del-dest="${U.escapeHtml(d)}">&times;</span>
                    </span>
                  `).join('')}
                </div>` : ''}
            </div>` : ''}

            <!-- Lý do + Course Name Quick Confirm Chip -->
            <div class="field-group">
              <label class="field-label">
                <span>${tabId === 'tab3' ? '5. ' : '3. '}${reasonLabel}</span>
                ${tabId === 'tab3' ? `<button type="button" class="btn btn-xs btn-glass" id="saveReasonBtn">💾 Lưu lý do</button>` : ''}
              </label>
              <textarea class="textarea-ctl" id="f_reason" placeholder="Nhập ${reasonLabel.toLowerCase()}...">${U.escapeHtml(form.reason || '')}</textarea>
              ${tabId === 'tab3' && (state.presets.reasons || []).length ? `
                <div class="preset-chips">
                  ${state.presets.reasons.map((r) => `
                    <span class="preset-chip" data-pick-reason="${U.escapeHtml(r)}">
                      <span>${U.escapeHtml(r.length > 36 ? r.slice(0, 36) + '...' : r)}</span>
                      <span class="del-x" data-del-reason="${U.escapeHtml(r)}">&times;</span>
                    </span>
                  `).join('')}
                </div>` : ''}
              ${tabId !== 'tab4' ? `
                <div class="course-chip-box">
                  <label>🎓 Tên khóa (Tab 5):</label>
                  <input id="f_courseName" placeholder="Tự trích xuất từ lý do (có thể sửa nhanh)..." value="${U.escapeHtml(form.courseName || U.extractCourseName(form.reason))}" />
                </div>` : ''}
            </div>

            <!-- Tab 3: Thời gian công tác -->
            ${tabId === 'tab3' ? `
            <div class="field-group">
              <label class="field-label">6. Thời gian công tác</label>
              <div class="${form.tripMode === 'multi' ? 'form-row-2' : ''}">
                <div style="display:flex;gap:6px;align-items:center;">
                  <span style="font-size:12.5px;font-weight:700;white-space:nowrap;">${form.tripMode === 'multi' ? 'Từ ngày:' : 'Ngày:'}</span>
                  <button type="button" class="btn btn-sm btn-glass" id="pickFromDayBtn">📅 ${U.escapeHtml(form.fromDay)}</button>
                  <input class="input-ctl" style="width:68px;text-align:center;" id="f_fromMonth" value="${U.escapeHtml(form.fromMonth)}" title="Tháng" />
                  <input class="input-ctl" style="width:82px;text-align:center;" id="f_fromYear" value="${U.escapeHtml(form.fromYear)}" title="Năm" />
                </div>
                ${form.tripMode === 'multi' ? `
                <div style="display:flex;gap:6px;align-items:center;">
                  <span style="font-size:12.5px;font-weight:700;white-space:nowrap;">Đến ngày:</span>
                  <button type="button" class="btn btn-sm btn-glass" id="pickToDayBtn">📅 ${U.escapeHtml(form.toDay)}</button>
                  <input class="input-ctl" style="width:68px;text-align:center;" id="f_toMonth" value="${U.escapeHtml(form.toMonth)}" title="Tháng" />
                  <input class="input-ctl" style="width:82px;text-align:center;" id="f_toYear" value="${U.escapeHtml(form.toYear)}" title="Năm" />
                </div>` : ''}
              </div>
            </div>` : ''}

            <!-- Số tiền & Đơn vị tiền tệ -->
            <div class="field-group">
              <label class="field-label">4. Số tiền (Bằng số)</label>
              <div class="input-with-btn">
                <input class="input-ctl" id="f_amount" inputmode="numeric" placeholder="VD: 12.570.000" value="${U.escapeHtml(U.formatNumberVN(form.amount))}" />
                <select class="select-ctl" id="f_currency" style="max-width:130px;">
                  ${currencies.map((c) => `<option value="${U.escapeHtml(c)}" ${form.currency === c ? 'selected' : ''}>${U.escapeHtml(c)}</option>`).join('')}
                  <option value="__OTHER__">+ Khác...</option>
                </select>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label">Bằng chữ (Tự động theo quy tắc kế toán VN)</label>
              <div class="words-box" id="f_amountWords">${U.escapeHtml(amountWords || 'Nhập số tiền để tự động chuyển sang chữ...')}</div>
            </div>

            <!-- Ngày tháng năm ký -->
            <div class="field-group">
              <label class="field-label">5. Ngày tháng năm lập phiếu</label>
              <div class="form-row-3">
                <input class="input-ctl" id="f_dateDay" placeholder="Ngày" value="${U.escapeHtml(form.dateDay)}" />
                <input class="input-ctl" id="f_dateMonth" placeholder="Tháng" value="${U.escapeHtml(form.dateMonth)}" />
                <input class="input-ctl" id="f_dateYear" placeholder="Năm" value="${U.escapeHtml(form.dateYear)}" />
              </div>
            </div>

            <!-- 6. Chức vụ & Tên người ký -->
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
                  ${tabId !== 'tab4' ? `<input class="input-ctl" id="f_signerDirector" placeholder="Tên ${form.directorRole}" value="${U.escapeHtml(form.signerDirector || '')}" list="dl_dir" ${!isAdmin ? 'readonly title="Cố định theo Quản trị viên"' : ''} />` : ''}
                  <input class="input-ctl" id="f_signerAccountant" placeholder="Tên Kế toán" value="${U.escapeHtml(form.signerAccountant || '')}" list="dl_acc" ${!isAdmin ? 'readonly title="Cố định theo Quản trị viên"' : ''} />
                  <input class="input-ctl" id="f_signerTreasurer" placeholder="Tên Thủ quỹ" value="${U.escapeHtml(form.signerTreasurer || '')}" list="dl_tre" ${!isAdmin ? 'readonly title="Cố định theo Quản trị viên"' : ''} />
                  <input class="input-ctl" id="f_signerProposer" placeholder="Tên Người đề nghị" value="${U.escapeHtml(form.signerProposer || form.fullName || '')}" list="dl_pro" />
                </div>
                <datalist id="dl_dir">${(state.presets.signers.director || []).map((x) => `<option value="${U.escapeHtml(x)}">`).join('')}</datalist>
                <datalist id="dl_acc">${(state.presets.signers.accountant || []).map((x) => `<option value="${U.escapeHtml(x)}">`).join('')}</datalist>
                <datalist id="dl_tre">${(state.presets.signers.treasurer || []).map((x) => `<option value="${U.escapeHtml(x)}">`).join('')}</datalist>
                <datalist id="dl_pro">${(state.presets.signers.proposer || []).map((x) => `<option value="${U.escapeHtml(x)}">`).join('')}</datalist>
                ${isAdmin ? `
                <div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-xs btn-glass" id="fillFromPosCfgBtn">⚡ Nạp từ Cài đặt Chức vụ (${U.escapeHtml(form.unitKey === 'AMSCT' ? 'AMSCT' : 'CDMS')})</button>
                  <button type="button" class="btn btn-xs btn-glass" id="saveSignersBtn">💾 Lưu tên người ký</button>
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
          </div>

          <!-- HISTORY PANEL INSIDE LEFT SCROLLABLE PANE (NEVER SCROLLS THE RIGHT A4 PREVIEW!) -->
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
            <span class="field-hint">${ed.forms.length} mẫu • ${ed.attachments.length} chứng từ</span>
          </div>
          <div class="preview-scroll-box" id="liveA4PreviewBox"></div>
        </div>
      </div>
    `;

    // Restore left pane scroll smoothly
    const newLeftPane = document.getElementById('splitLeftPane');
    if (newLeftPane && prevScrollTop > 0) newLeftPane.scrollTop = prevScrollTop;

    bindFormTabEvents(tabId);
    bindSplitResizer();
    refreshLiveA4Preview(tabId);
    attachA4ResizeObserver();
    renderHistoryPanel(tabId);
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

  function refreshLiveA4Preview(tabId) {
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
      box.innerHTML = html;
      bindPreviewSignatureClicks(box, tabId);
    }
    return html;
  }

  function bindFormTabEvents(tabId) {
    const ed = ensureEditor(tabId);
    const form = ed.forms[ed.activeFormIdx];

    const viewBtn = document.getElementById('openA4ViewerBtn');
    if (viewBtn) viewBtn.onclick = () => openFullA4ViewerModal(tabId);

    document.querySelectorAll('#layoutModeSeg .seg-btn').forEach((b) => {
      b.onclick = () => { ed.layoutMode = b.dataset.layout; renderFormTabWorkspace(tabId); };
    });

    document.querySelectorAll('#tripModeSeg .seg-btn').forEach((b) => {
      b.onclick = () => { form.tripMode = b.dataset.trip; renderFormTabWorkspace(tabId); };
    });

    const lecBtn = document.getElementById('openLecturerPopupBtn');
    if (lecBtn) lecBtn.onclick = () => openLecturerFeeModal(tabId);

    document.querySelectorAll('[data-form-idx]').forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest('[data-del-form-idx]')) return;
        ed.activeFormIdx = Number(el.dataset.formIdx);
        renderFormTabWorkspace(tabId);
      };
    });
    document.querySelectorAll('[data-del-form-idx]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const idx = Number(el.dataset.delFormIdx);
        ed.forms.splice(idx, 1);
        ed.activeFormIdx = Math.max(0, Math.min(ed.activeFormIdx, ed.forms.length - 1));
        renderFormTabWorkspace(tabId);
      };
    });
    document.getElementById('addBatchFormBtn').onclick = () => {
      ed.forms.push(createEmptyForm(tabId));
      ed.activeFormIdx = ed.forms.length - 1;
      renderFormTabWorkspace(tabId);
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

    document.getElementById('f_unitKey').onchange = (e) => {
      form.unitKey = e.target.value;
      if (form.unitKey === 'CDMS' || form.unitKey === 'AMSCT') {
        applyPositionNamesToForm(form, true);
      }
      renderFormTabWorkspace(tabId);
    };
    ['customUnit1', 'customUnit2', 'customUnit3'].forEach((k) => {
      const inp = document.getElementById(`f_${k}`);
      if (inp) inp.oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });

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
      const val = (form.fullName || '').trim();
      if (!val) return showToast('Vui lòng nhập họ tên trước khi lưu', 'error');
      if (!state.presets.names.includes(val)) state.presets.names.unshift(val);
      await persistAll(true);
      renderFormTabWorkspace(tabId);
      showToast('Đã lưu họ tên vào danh sách chọn nhanh', 'success');
    };
    document.querySelectorAll('[data-pick-name]').forEach((chip) => {
      chip.onclick = (e) => {
        if (e.target.classList.contains('default-name-cb') || e.target.classList.contains('del-x')) return;
        form.fullName = chip.dataset.pickName;
        form.signerProposer = form.fullName;
        renderFormTabWorkspace(tabId);
      };
    });
    document.querySelectorAll('.default-name-cb').forEach((cb) => {
      cb.onchange = async (e) => {
        const nm = cb.dataset.defName;
        state.presets.defaultName = e.target.checked ? nm : '';
        if (e.target.checked) { form.fullName = nm; form.signerProposer = nm; }
        await persistAll(true);
        renderFormTabWorkspace(tabId);
      };
    });
    document.querySelectorAll('[data-del-name]').forEach((x) => {
      x.onclick = async (e) => {
        e.stopPropagation();
        const nm = x.dataset.delName;
        state.presets.names = state.presets.names.filter((i) => i !== nm);
        if (state.presets.defaultName === nm) state.presets.defaultName = '';
        await persistAll(true);
        renderFormTabWorkspace(tabId);
      };
    });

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

    const lecInp = document.getElementById('f_lecturerName');
    if (lecInp) lecInp.oninput = (e) => { form.lecturerName = e.target.value; };

    const destInp = document.getElementById('f_destination');
    if (destInp) destInp.oninput = (e) => { form.destination = e.target.value; refreshLiveA4Preview(tabId); };
    const saveDestBtn = document.getElementById('saveDestBtn');
    if (saveDestBtn) {
      saveDestBtn.onclick = async () => {
        const val = (form.destination || '').trim();
        if (!val) return;
        if (!state.presets.destinations.includes(val)) state.presets.destinations.unshift(val);
        await persistAll(true);
        renderFormTabWorkspace(tabId);
        showToast('Đã lưu nơi đến', 'success');
      };
    }
    document.querySelectorAll('[data-pick-dest]').forEach((el) => {
      el.onclick = (e) => { if (e.target.classList.contains('del-x')) return; form.destination = el.dataset.pickDest; renderFormTabWorkspace(tabId); };
    });
    document.querySelectorAll('[data-del-dest]').forEach((x) => {
      x.onclick = async (e) => {
        e.stopPropagation();
        state.presets.destinations = state.presets.destinations.filter((i) => i !== x.dataset.delDest);
        await persistAll(true);
        renderFormTabWorkspace(tabId);
      };
    });

    document.getElementById('f_reason').oninput = (e) => {
      form.reason = e.target.value;
      const cnInp = document.getElementById('f_courseName');
      if (cnInp) {
        const auto = U.extractCourseName(form.reason);
        form.courseName = auto;
        cnInp.value = auto;
      }
      refreshLiveA4Preview(tabId);
    };
    const courseInp = document.getElementById('f_courseName');
    if (courseInp) courseInp.oninput = (e) => { form.courseName = e.target.value; };

    const saveReasonBtn = document.getElementById('saveReasonBtn');
    if (saveReasonBtn) {
      saveReasonBtn.onclick = async () => {
        const val = (form.reason || '').trim();
        if (!val) return;
        if (!state.presets.reasons.includes(val)) state.presets.reasons.unshift(val);
        await persistAll(true);
        renderFormTabWorkspace(tabId);
        showToast('Đã lưu lý do công tác', 'success');
      };
    }
    document.querySelectorAll('[data-pick-reason]').forEach((el) => {
      el.onclick = (e) => {
        if (e.target.classList.contains('del-x')) return;
        form.reason = el.dataset.pickReason;
        form.courseName = U.extractCourseName(form.reason);
        renderFormTabWorkspace(tabId);
      };
    });
    document.querySelectorAll('[data-del-reason]').forEach((x) => {
      x.onclick = async (e) => {
        e.stopPropagation();
        state.presets.reasons = state.presets.reasons.filter((i) => i !== x.dataset.delReason);
        await persistAll(true);
        renderFormTabWorkspace(tabId);
      };
    });

    const pickFrom = document.getElementById('pickFromDayBtn');
    if (pickFrom) pickFrom.onclick = () => openDayPickerPopup(form.fromMonth, form.fromYear, form.fromDay, (d) => { form.fromDay = d; renderFormTabWorkspace(tabId); });
    const pickTo = document.getElementById('pickToDayBtn');
    if (pickTo) pickTo.onclick = () => openDayPickerPopup(form.toMonth, form.toYear, form.toDay, (d) => { form.toDay = d; renderFormTabWorkspace(tabId); });
    ['fromMonth', 'fromYear', 'toMonth', 'toYear'].forEach((k) => {
      const inp = document.getElementById(`f_${k}`);
      if (inp) inp.oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });

    const amtInp = document.getElementById('f_amount');
    amtInp.oninput = (e) => {
      const digits = e.target.value.replace(/[^\d]/g, '');
      form.amount = digits;
      e.target.value = U.formatNumberVN(digits);
      document.getElementById('f_amountWords').textContent = U.numberToVietnameseWords(digits, form.currency) || 'Nhập số tiền để tự động chuyển sang chữ...';
      refreshLiveA4Preview(tabId);
    };
    document.getElementById('f_currency').onchange = async (e) => {
      if (e.target.value === '__OTHER__') {
        const custom = prompt('Nhập đơn vị tiền tệ khác (VD: USD, EUR, JPY):');
        if (custom && custom.trim()) {
          const val = custom.trim();
          form.currency = val;
          if (val !== 'VNĐ' && !state.presets.currencies.includes(val)) {
            state.presets.currencies.push(val);
            await persistAll(true);
          }
        }
        renderFormTabWorkspace(tabId);
      } else {
        form.currency = e.target.value;
        document.getElementById('f_amountWords').textContent = U.numberToVietnameseWords(form.amount, form.currency) || '';
        refreshLiveA4Preview(tabId);
      }
    };

    ['dateDay', 'dateMonth', 'dateYear'].forEach((k) => {
      document.getElementById(`f_${k}`).oninput = (e) => { form[k] = e.target.value; refreshLiveA4Preview(tabId); };
    });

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
    const saveSignersBtn = document.getElementById('saveSignersBtn');
    if (saveSignersBtn) {
      saveSignersBtn.onclick = async () => {
        const addUniq = (arr, v) => { if (v && v.trim() && !arr.includes(v.trim())) arr.unshift(v.trim()); };
        addUniq(state.presets.signers.director, form.signerDirector);
        addUniq(state.presets.signers.accountant, form.signerAccountant);
        addUniq(state.presets.signers.treasurer, form.signerTreasurer);
        addUniq(state.presets.signers.proposer, form.signerProposer);
        await persistAll(true);
        showToast('Đã lưu danh sách tên người ký', 'success');
      };
    }

    document.querySelectorAll('[data-quick-sign]').forEach((btn) => {
      btn.onclick = () => {
        openDirectSignModal(tabId, ed.activeFormIdx, btn.dataset.quickSign, btn.dataset.quickLabel);
      };
    });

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
        showToast(`Đang xử lý ${files.length} tệp chứng từ...`, 'info', 2000);
        let r2Count = 0;
        for (const file of files) {
          try {
            if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
              const pdfPages = await U.convertPdfToImages(file);
              for (const pg of pdfPages) {
                const attObj = { id: U.generateId('att'), ...pg, r2Key: '', r2Url: '' };
                await DB.saveBlob(attObj.id, attObj.dataUrl, { name: attObj.name, mime: attObj.mime });
                const up = await SYNC.uploadAttachmentToR2(attObj, state.currentUser.id);
                if (up.uploaded) { attObj.r2Key = up.r2Key; attObj.r2Url = up.r2Url; r2Count++; }
                ed.attachments.push(attObj);
              }
            } else if (file.type.startsWith('image/')) {
              const comp = await U.compressImageFile(file);
              const attObj = { id: U.generateId('att'), name: file.name, ...comp, r2Key: '', r2Url: '' };
              await DB.saveBlob(attObj.id, attObj.dataUrl, { name: attObj.name, mime: attObj.mime });
              const up = await SYNC.uploadAttachmentToR2(attObj, state.currentUser.id);
              if (up.uploaded) { attObj.r2Key = up.r2Key; attObj.r2Url = up.r2Url; r2Count++; }
              ed.attachments.push(attObj);
            }
          } catch (err) {
            showToast(`Lỗi tệp ${file.name}: ${err.message}`, 'error');
          }
        }
        attachInput.value = '';
        renderFormTabWorkspace(tabId);
        showToast(r2Count > 0 ? `Đã đính kèm và đồng bộ ${r2Count} tệp lên Cloudflare R2!` : 'Đã đính kèm chứng từ thành công!', 'success');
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
        showConfirmDelete('Xoá tệp chứng từ này khỏi biểu mẫu?', async () => {
          const [removed] = ed.attachments.splice(idx, 1);
          if (removed) await DB.deleteBlob(removed.id);
          renderFormTabWorkspace(tabId);
        });
      };
    });

    document.getElementById('saveDraftHistoryBtn').onclick = async () => {
      await saveCurrentEditorToHistory(tabId, 'Lưu hồ sơ');
      showToast('Đã lưu vào lịch sử!', 'success');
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

  async function saveCurrentEditorToHistory(tabId, actionLabel = 'Xuất báo cáo') {
    const ed = ensureEditor(tabId);
    const first = ed.forms[0] || createEmptyForm(tabId);
    const m = String(first.dateMonth || (new Date().getMonth() + 1)).padStart(2, '0');
    const y = String(first.dateYear || new Date().getFullYear());
    const monthKey = `${m}/${y}`;
    const unitShort = TPL.getUnitShortName(first);
    const totalAmount = ed.forms.reduce((s, f) => s + U.parseNumberVN(f.amount), 0);

    const existingId = state.editingRecordId[tabId];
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
      attachments: ed.hasAttachments ? ed.attachments.map((a) => ({ ...a })) : [],
      totalAmount,
      currency: first.currency || 'VNĐ',
      updatedAt: Date.now()
    };

    const idx = state.records.findIndex((r) => r.id === rec.id);
    if (idx >= 0) state.records[idx] = rec;
    else state.records.unshift(rec);

    await persistAll(true);
    const tabName = (CFG.TABS.find((t) => t.id === tabId) || {}).name || tabId;
    await recordAudit(existingId ? 'edit' : 'export', `${actionLabel} [${tabName}] - ${unitShort} - ${U.formatNumberVN(totalAmount)} ${rec.currency} (${first.reason || 'Không ghi chú'})`, { recordId: rec.id, tabId });
    renderHistoryPanel(tabId);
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
              const rec = existingRecord || await saveCurrentEditorToHistory(tabId, `Xuất ${fmt.toUpperCase()}`);
              const sig = state.currentUser ? state.currentUser.signature : '';
              const atts = await hydrateAttachments(rec.attachments || []);
              const baseName = `${tabId}_${rec.unitShort}_${rec.monthKey.replace('/', '-')}`;
              showToast(`Đang tạo tệp .${fmt}...`, 'info', 2000);
              if (fmt === 'docx') await EXP.exportFormsToDocx(tabId, rec.forms, rec.layoutMode, sig, atts, rec.singleAttHalf, baseName);
              else if (fmt === 'pdf') await EXP.exportFormsToPdf(tabId, rec.forms, rec.layoutMode, sig, atts, rec.singleAttHalf, baseName);
              else if (fmt === 'xlsx') await EXP.exportFormsToXlsx(tabId, rec.forms, rec.layoutMode, sig, atts, baseName);
              showToast(`Xuất file .${fmt} thành công!`, 'success');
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
    const items = getUserVisibleRecords(tabId).filter((r) => {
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
                  return `
                    <div class="history-item-card">
                      <div class="history-item-meta">
                        <div class="history-item-title">${U.escapeHtml(f0.reason || '(Chưa ghi lý do)')}</div>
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
        openModal({
          title: 'Xem lại hồ sơ A4',
          size: 'modal-a4-viewer',
          bodyClass: 'a4-viewer-body',
          bodyHtml: html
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
        renderFormTabWorkspace(tabId);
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
        renderFormTabWorkspace(tabId);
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
        showConfirmDelete('Bạn có chắc chắn muốn xoá hồ sơ quyết toán này khỏi lịch sử?', async () => {
          const rec = state.records.find((r) => r.id === id);
          state.records = state.records.filter((r) => r.id !== id);
          if (state.editingRecordId[tabId] === id) state.editingRecordId[tabId] = null;
          await persistAll(true);
          await recordAudit('delete', `Xoá hồ sơ lịch sử [${tabId}] (${rec?.forms?.[0]?.reason || id})`);
          renderHistoryPanel(tabId);
          showToast('Đã xoá hồ sơ', 'success');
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
      title: '📋 Bảng Giảng viên phí (Dùng chung cho cả nhóm)',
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
            inp.oninput = () => { tbl.rows[Number(inp.dataset.lecR)][Number(inp.dataset.lecC)] = inp.value; };
          });
          wrap.querySelector('#lecAddRowBtn').onclick = () => {
            const today = U.getTodayParts();
            const newRow = tbl.columns.map((_, i) => (i === 4 ? `${today.day}/${today.month}/${today.year}` : ''));
            tbl.rows.push(newRow);
            wrap.innerHTML = renderTableHtml();
            bindInner();
          };
          wrap.querySelector('#lecAddColBtn').onclick = () => {
            const colName = prompt('Nhập tên cột mới:');
            if (!colName || !colName.trim()) return;
            tbl.columns.push(colName.trim());
            tbl.rows.forEach((r) => r.push(''));
            wrap.innerHTML = renderTableHtml();
            bindInner();
          };
          wrap.querySelector('#lecDelColBtn').onclick = () => {
            if (tbl.columns.length <= 5) return showToast('Không thể xoá 5 cột mặc định', 'error');
            tbl.columns.pop();
            tbl.rows.forEach((r) => r.pop());
            wrap.innerHTML = renderTableHtml();
            bindInner();
          };
          wrap.querySelectorAll('[data-lec-del]').forEach((btn) => {
            btn.onclick = () => {
              tbl.rows.splice(Number(btn.dataset.lecDel), 1);
              wrap.innerHTML = renderTableHtml();
              bindInner();
            };
          });
          wrap.querySelectorAll('[data-lec-use]').forEach((btn) => {
            btn.onclick = () => {
              const row = tbl.rows[Number(btn.dataset.lecUse)];
              const ed = ensureEditor(tabId);
              const f = ed.forms[ed.activeFormIdx];
              if (row[1]) f.lecturerName = row[1];
              if (row[2]) f.amount = String(row[2]).replace(/[^\d]/g, '');
              if (row[3]) {
                f.reason = `Thanh toán giảng viên phí chuyên đề: ${row[3]}${row[1] ? ` (GV: ${row[1]})` : ''}`;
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
          await persistAll(true);
          await recordAudit('edit', `Cập nhật bảng Giảng viên phí dùng chung (${tbl.rows.length} dòng)`);
          closeModal();
          showToast('Đã lưu bảng Giảng viên phí dùng chung!', 'success');
        };
      }
    });
  }

  // ==================== TAB 5: LỊCH CÔNG TÁC (GIỮ NGUYÊN BỐ CỤC TOÀN CHIỀU RỘNG) ====================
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
      state.schedRows = SCHED.buildRowsFromRecords(getUserVisibleRecords(), month, year);
    }
  }

  async function saveScheduleDraft() {
    const key = getScheduleKey(state.schedMonth, state.schedYear);
    if (state.schedEditingHistoryId) {
      const hist = state.schedules.find((s) => s.id === state.schedEditingHistoryId);
      if (hist) {
        hist.rows = JSON.parse(JSON.stringify(state.schedRows));
        hist.updatedAt = Date.now();
        await persistAll(true);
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
    await persistAll(true);
    return draft;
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
    return hist;
  }

  async function checkClientAutoArchiveSchedule() {
    if (!state.currentUser) return;
    const archivedKeys = new Set(getUserVisibleSchedules().filter((s) => s.isHistory).map((s) => s.monthKey));
    const check = SCHED.shouldAutoArchiveNow(archivedKeys);
    if (check) {
      const rows = SCHED.buildRowsFromRecords(getUserVisibleRecords(), check.month, check.year);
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
                      <strong>Tháng ${String(item.month).padStart(2, '0')}/${yr} — ${(item.rows || []).length} dòng (${U.formatNumberVN(sum)} VNĐ) ${item.autoArchived ? '<span class="account-pill-badge">Tự động 23h</span>' : ''}</strong>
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
    document.getElementById('reExtractSchedBtn').onclick = async () => {
      loadOrBuildScheduleDraft(state.schedMonth, state.schedYear, true);
      await saveScheduleDraft();
      renderTab5Workspace();
      showToast(`Đã trích xuất ${state.schedRows.length} dòng từ Tab 1–3!`, 'success');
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
      inp.oninput = async () => {
        const idx = Number(inp.dataset.sr);
        const field = inp.dataset.sf;
        state.schedRows[idx][field] = inp.value;
        if (field === 'day') {
          const wd = U.getVietnameseWeekday(state.schedYear, state.schedMonth, inp.value);
          state.schedRows[idx].weekday = wd;
          const wdInp = ws.querySelector(`[data-sr="${idx}"][data-sf="weekday"]`);
          if (wdInp) wdInp.value = wd;
        }
        if (field === 'unit') {
          const fee = U.computeAllowanceByLocation(inp.value);
          state.schedRows[idx].allowance = fee;
          const feeInp = ws.querySelector(`[data-sr="${idx}"][data-sf="allowance"]`);
          if (feeInp) feeInp.value = fee;
        }
        await saveScheduleDraft();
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

    document.getElementById('exportSchedFileBtn').onclick = () => openScheduleExportPopup(state.schedMonth, state.schedYear, state.schedRows);
    document.getElementById('pushSchedHistoryBtn').onclick = async () => {
      await archiveScheduleToHistory(state.schedMonth, state.schedYear, state.schedRows, false);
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
        if (item) openScheduleExportPopup(item.month, item.year, item.rows || []);
      };
    });
    ws.querySelectorAll('[data-sh-del]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.shDel;
        showConfirmDelete('Xoá bản lịch sử Lịch công tác này?', async () => {
          state.schedules = state.schedules.filter((s) => s.id !== id);
          if (state.schedEditingHistoryId === id) state.schedEditingHistoryId = null;
          await persistAll(true);
          renderTab5Workspace();
          showToast('Đã xoá lịch sử công tác', 'success');
        });
      };
    });
  }

  function openScheduleExportPopup(month, year, rows) {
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
              const base = `Lich_cong_tac_T${String(month).padStart(2, '0')}_${year}`;
              showToast(`Đang xuất file .${fmt}...`, 'info', 1800);
              if (fmt === 'docx') await EXP.exportScheduleToDocx(month, year, rows, base);
              else if (fmt === 'xlsx') await EXP.exportScheduleToXlsx(month, year, rows, base);
              else if (fmt === 'pdf') await EXP.exportScheduleToPdf(month, year, rows, base);
              showToast(`Xuất file .${fmt} thành công!`, 'success');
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
    let remoteData = { users: state.users, records: state.records, schedules: state.schedules, audits: state.audits };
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
              <h4 class="settings-block-title" style="margin-bottom:8px;">🗓 Lịch công tác (${schs.length})</h4>
              <div style="max-height:24vh;overflow-y:auto;display:grid;gap:6px;">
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

  // ==================== SETTINGS MODAL (V3: STRICT MEMBER VS ADMIN VIEW) ====================
  function openSettingsModal() {
    const u = state.currentUser;
    const isAdmin = isCurrentUserAdmin();
    const syncCfg = SYNC.getSyncConfig();
    const members = state.users.filter((x) => x.role !== 'admin');
    const activePosUnit = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
    const curPos = getEffectivePositionsForUnit(activePosUnit);
    const fixedUnitForMember = u.unitName || getAdminFixedUnitName();

    if (isAdmin) {
      // Kéo ngầm danh sách thành viên mới nhất để thấy ngay nếu thành viên vừa tự đổi tên/mật khẩu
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
        if (changed) {
          DB.set('users', state.users);
          const listWrap = document.getElementById('membersSecBody');
          if (listWrap && document.getElementById('activeModalBackdrop')) {
            openSettingsModal();
          }
        }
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

      <!-- 2. QUẢN LÝ TÀI KHOẢN THÀNH VIÊN (IOS TOGGLE) -->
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

      <!-- 4. MỤC CHỨC VỤ (CDMS & AMSCT) -->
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
            <div class="field-group"><label class="field-label">Giám đốc (${activePosUnit})</label><input class="input-ctl" id="pos_director" placeholder="Họ tên Giám đốc..." value="${U.escapeHtml(curPos.director)}" /></div>
            <div class="field-group"><label class="field-label">Phó Giám đốc (${activePosUnit})</label><input class="input-ctl" id="pos_deputyDirector" placeholder="Họ tên Phó Giám đốc..." value="${U.escapeHtml(curPos.deputyDirector)}" /></div>
            <div class="field-group"><label class="field-label">Kế toán (${activePosUnit})</label><input class="input-ctl" id="pos_accountant" placeholder="Họ tên Kế toán..." value="${U.escapeHtml(curPos.accountant)}" /></div>
            <div class="field-group"><label class="field-label">Thủ quỹ (${activePosUnit})</label><input class="input-ctl" id="pos_treasurer" placeholder="Họ tên Thủ quỹ..." value="${U.escapeHtml(curPos.treasurer)}" /></div>
          </div>
          <div class="field-group"><label class="field-label">Chuyên viên (${activePosUnit})</label><input class="input-ctl" id="pos_specialist" placeholder="Họ tên Chuyên viên đề nghị / nhận..." value="${U.escapeHtml(curPos.specialist)}" /></div>
          <button type="button" class="btn btn-sm btn-primary" id="savePositionsBtn">💾 Lưu chức vụ (${activePosUnit})</button>
        </div>
      </div>

      <!-- 5. ĐỒNG BỘ DỮ LIỆU -->
      <div class="settings-block">
        <div class="settings-block-head">
          <h4 class="settings-block-title">5. Đồng bộ dữ liệu (Google Sheets &amp; Cloudflare R2)</h4>
          <label class="ios-switch"><input type="checkbox" id="toggleSyncSec" ${state.settingsOpenSections.sync ? 'checked' : ''} /><span class="ios-slider"></span></label>
        </div>
        <div id="syncSecBody" class="${state.settingsOpenSections.sync ? '' : 'hidden'}">
          <div style="margin:6px 0 10px;font-size:12.5px;font-weight:700;color:${SYNC.getState().cfProxyAvailable ? '#059669' : '#b45309'};">
            ${SYNC.getState().cfProxyAvailable ? '✅ Đã kết nối tự động Cloudflare Secrets Proxy (/api/sync) cho toàn bộ thiết bị!' : 'ℹ️ Chưa phát hiện Secret APPS_SCRIPT_URL trên Cloudflare — bạn có thể điền link trực tiếp bên dưới.'}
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
            <button type="button" class="btn btn-sm btn-glass" id="testR2Btn">☁ Kiểm tra kết nối R2</button>
            <button type="button" class="btn btn-sm btn-glass" id="forceClearCacheBtn">🔄 Xoá cache &amp; Cập nhật bản mới</button>
          </div>
        </div>
      </div>

      <!-- 6. XOÁ DỮ LIỆU THEO TAB -->
      <div class="settings-block" style="border-color:rgba(239,68,68,0.45);">
        <div class="settings-block-head"><h4 class="settings-block-title" style="color:#dc2626;">6. Xoá dữ liệu theo Tab (Yêu cầu mã Quản trị viên)</h4></div>
        <div class="form-row-2">
          <select class="select-ctl" id="wipeTabTarget">
            <option value="tab1">Tab 1: Chi phí đi lớp</option>
            <option value="tab2">Tab 2: Giảng viên phí</option>
            <option value="tab3">Tab 3: Công tác phí</option>
            <option value="tab4">Tab 4: Đề nghị tạm ứng</option>
            <option value="tab5">Tab 5: Lịch công tác</option>
            <option value="ALL">⚠️ TẤT CẢ DỮ LIỆU CÁC TAB</option>
          </select>
          <input type="password" inputmode="numeric" class="input-ctl" id="wipeAdminPin" placeholder="Nhập mật khẩu Quản trị viên..." />
        </div>
        <button type="button" class="btn btn-sm btn-danger" id="wipeTabDataBtn" style="margin-top:8px;">🗑 Xoá sạch dữ liệu mục đã chọn</button>
      </div>
    `;

    // V3: GIAO DIỆN CÀI ĐẶT DÀNH RIÊNG CHO THÀNH VIÊN (Ẩn hoàn toàn mục Đồng bộ & Xoá dữ liệu Tab; khoá cố định Đơn vị & Chức vụ)
    const memberBodyHtml = `
      <!-- 1. TÀI KHOẢN THÀNH VIÊN -->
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

      <!-- 2. THÔNG TIN NGƯỜI DÙNG & CHỮ KÝ CÁ NHÂN (CHỈ ĐỔI TÊN HIỂN THỊ & CHỮ KÝ; KHOÁ CỐ ĐỊNH ĐƠN VỊ & CHỨC VỤ) -->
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

        <!-- Mục chức vụ & tên người ký cố định (Chỉ xem) -->
        <div style="padding:10px 12px;border-radius:12px;background:rgba(148,163,184,0.1);border:1px solid var(--input-border);margin-bottom:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <strong style="font-size:13px;">🔒 Chức vụ &amp; Tên người ký (Cố định theo Quản trị viên)</strong>
            <div class="seg-control" id="posUnitSeg">
              <button type="button" class="seg-btn ${activePosUnit === 'CDMS' ? 'active' : ''}" data-pos-unit="CDMS">CDMS</button>
              <button type="button" class="seg-btn ${activePosUnit === 'AMSCT' ? 'active' : ''}" data-pos-unit="AMSCT">AMSCT</button>
            </div>
          </div>
          <div class="form-row-2" style="gap:8px;">
            <div><span class="field-hint">Giám đốc:</span><input class="input-ctl" value="${U.escapeHtml(curPos.director || 'Chưa thiết lập')}" readonly disabled /></div>
            <div><span class="field-hint">Phó Giám đốc:</span><input class="input-ctl" value="${U.escapeHtml(curPos.deputyDirector || 'Chưa thiết lập')}" readonly disabled /></div>
            <div><span class="field-hint">Kế toán:</span><input class="input-ctl" value="${U.escapeHtml(curPos.accountant || 'Chưa thiết lập')}" readonly disabled /></div>
            <div><span class="field-hint">Thủ quỹ:</span><input class="input-ctl" value="${U.escapeHtml(curPos.treasurer || 'Chưa thiết lập')}" readonly disabled /></div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-sm btn-primary" id="saveProfileBtn">💾 Lưu tên &amp; Chữ ký cá nhân</button>
          <button type="button" class="btn btn-xs btn-glass" id="forceClearCacheBtn">🔄 Kiểm tra cập nhật bản mới (Xoá cache)</button>
        </div>
      </div>
    `;

    openModal({
      title: isAdmin ? `⚙️ Cài đặt Quản trị viên (V${CFG.APP_VERSION})` : `⚙️ Cài đặt Thành viên (V${CFG.APP_VERSION})`,
      size: 'modal-lg',
      bodyHtml: isAdmin ? adminBodyHtml : memberBodyHtml,
      onMount: (root) => bindSettingsModalEvents(root, isAdmin)
    });
  }

  function bindSettingsModalEvents(root, isAdmin) {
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

    // MEMBER: Save Member Account (Display Name + Optional Password -> syncs immediately to Users sheet & Admin view!)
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
      b.onclick = async () => {
        const m = state.users.find((x) => x.id === b.dataset.memRename);
        if (!m) return;
        const nv = prompt('Nhập tên hiển thị mới:', m.displayName);
        if (nv && nv.trim()) {
          m.displayName = nv.trim();
          m.updatedAt = Date.now();
          await persistAll(true);
          if (SYNC.getActiveScriptEndpoint() && SYNC.isDeviceSyncedForUser(u.id)) await SYNC.syncUp(u, buildSyncPayload, true);
          openSettingsModal();
        }
      };
    });
    root.querySelectorAll('[data-mem-pin]').forEach((b) => {
      b.onclick = async () => {
        const m = state.users.find((x) => x.id === b.dataset.memPin);
        if (!m) return;
        const np = prompt(`Nhập mật khẩu mới (6–12 số) cho ${m.displayName}:`);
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

    // Logo upload (Admin only)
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

    // Personal Signature upload + drawing (Both Admin & Member!)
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
        if (state.activeTab !== 'tab5') refreshLiveA4Preview(state.activeTab);
        showToast('Đã lưu thông tin & chữ ký cá nhân!', 'success');
      };
    }

    // Positions Unit Switcher (CDMS / AMSCT)
    root.querySelectorAll('#posUnitSeg [data-pos-unit]').forEach((btn) => {
      btn.onclick = () => {
        state.settingsPosTab = btn.dataset.posUnit;
        openSettingsModal();
      };
    });

    // Save Positions (Admin only)
    const savePosBtn = root.querySelector('#savePositionsBtn');
    if (savePosBtn && isAdmin) {
      savePosBtn.onclick = async () => {
        const unitKey = state.settingsPosTab === 'AMSCT' ? 'AMSCT' : 'CDMS';
        state.positionsConfig[unitKey] = {
          director: root.querySelector('#pos_director').value.trim(),
          deputyDirector: root.querySelector('#pos_deputyDirector').value.trim(),
          accountant: root.querySelector('#pos_accountant').value.trim(),
          treasurer: root.querySelector('#pos_treasurer').value.trim(),
          specialist: root.querySelector('#pos_specialist').value.trim()
        };
        ['tab1', 'tab2', 'tab3', 'tab4'].forEach((tid) => {
          const ed = state.editors[tid];
          if (!ed) return;
          ed.forms.forEach((f) => {
            if (f.unitKey === unitKey) applyPositionNamesToForm(f, true);
          });
        });
        await persistAll(true);
        if (state.activeTab !== 'tab5') renderFormTabWorkspace(state.activeTab);
        showToast(`Đã lưu Mục chức vụ cho đơn vị ${unitKey}!`, 'success');
      };
    }

    // Admin Sync Config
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

    // Manual Force Clear Cache (Available for both Admin & Member)
    const forceCacheBtn = root.querySelector('#forceClearCacheBtn');
    if (forceCacheBtn) {
      forceCacheBtn.onclick = async () => {
        showToast('Đang xoá cache trình duyệt & cập nhật giao diện mới nhất...', 'info', 2000);
        await U.clearBrowserCachesAndReload();
      };
    }

    // Admin Wipe Data by Tab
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
            await DB.clearAllBlobs();
          } else if (target === 'tab5') {
            state.schedules = [];
            state.schedRows = [];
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
        if (isCurrentUserAdmin()) {
          state.settingsOpenSections.sync = true;
          openSettingsModal();
        } else {
          showToast('Hệ thống đồng bộ chưa được Quản trị viên kích hoạt trên Cloudflare.', 'error', 3500);
        }
        return;
      }
      if (!state.currentUser) return;
      if (s.status === 'needs_initial_pull') {
        const ok = await SYNC.syncDown(state.currentUser, mergeRemoteData);
        if (ok) showToast('Đồng bộ dữ liệu từ máy chủ thành công! Đã mở khoá đồng bộ 2 chiều.', 'success');
      } else {
        const okUp = await SYNC.syncUp(state.currentUser, buildSyncPayload);
        if (okUp) await SYNC.syncDown(state.currentUser, mergeRemoteData);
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

    // Mobile FAB -> opens the exact same Fullscreen A4 Viewer with zoom & direct click/tap to sign!
    document.getElementById('mobilePreviewFab').onclick = () => {
      if (state.activeTab === 'tab5') return;
      openFullA4ViewerModal(state.activeTab);
    };

    // Tự động kiểm tra bản cập nhật mới khi người dùng quay lại tab web (điện thoại & máy tính)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        U.checkAndClearCacheOnUpdate((ver) => showToast(`Đang cập nhật giao diện mới V${ver}...`, 'info', 2500));
      }
    });
  }

  async function boot() {
    // 1. Kiểm tra version.json & tự xoá cache ngay lập tức nếu có phiên bản mới trên GitHub/Cloudflare
    const reloading = await U.checkAndClearCacheOnUpdate((ver) => {
      showToast(`Đang cập nhật phiên bản mới V${ver}...`, 'info', 2500);
    });
    if (reloading) return;

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js?v=3.0.0').then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }

    // Kiểm tra ngầm mỗi 5 phút xem có bản cập nhật code mới không
    if (state.versionTimer) clearInterval(state.versionTimer);
    state.versionTimer = setInterval(() => {
      U.checkAndClearCacheOnUpdate((ver) => showToast(`Đang cập nhật giao diện mới V${ver}...`, 'info', 2500));
    }, 5 * 60 * 1000);

    // 2. Nạp dữ liệu cục bộ & tự nhận diện Cloudflare Sync Proxy (/api/sync)
    await loadLocalData();
    bindGlobalEvents();
    await SYNC.detectCloudflareProxy();

    // 3. Khôi phục phiên 8 giờ nếu còn hạn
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
