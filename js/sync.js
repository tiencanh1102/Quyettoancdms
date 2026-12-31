window.SyncEngine = (() => {
  let state = {
    status: 'unlinked', // 'unlinked' | 'needs_initial_pull' | 'syncing_down' | 'syncing_up' | 'synced' | 'error'
    progress: 0,
    lastError: '',
    isBusy: false,
    dirty: false,
    cfProxyAvailable: false,
    cfProxyChecked: false,
    timerId: null,
    listeners: []
  };

  function subscribe(fn) {
    state.listeners.push(fn);
    fn({ ...state });
  }

  function emit(patch) {
    Object.assign(state, patch);
    state.listeners.forEach((fn) => {
      try { fn({ ...state }); } catch (_) {}
    });
  }

  function getSyncConfig() {
    try {
      const raw = localStorage.getItem('qtdt_sync_config');
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        scriptUrl: parsed.scriptUrl || '',
        useCloudflareProxy: parsed.useCloudflareProxy !== undefined ? !!parsed.useCloudflareProxy : true,
        r2Endpoint: parsed.r2Endpoint || '/api/r2',
        r2Token: parsed.r2Token || '',
        teraboxUrl: parsed.teraboxUrl || ''
      };
    } catch (_) {
      return { scriptUrl: '', useCloudflareProxy: true, r2Endpoint: '/api/r2', r2Token: '', teraboxUrl: '' };
    }
  }

  function saveSyncConfig(cfg) {
    localStorage.setItem('qtdt_sync_config', JSON.stringify(cfg));
  }

  async function detectCloudflareProxy() {
    if (!location.protocol.startsWith('http')) {
      state.cfProxyAvailable = false;
      state.cfProxyChecked = true;
      return false;
    }
    try {
      const res = await fetch('/api/sync?ping=1', { cache: 'no-store' });
      if (res.ok) {
        const j = await res.json();
        state.cfProxyAvailable = !!(j && j.ok && j.configured);
      } else {
        state.cfProxyAvailable = false;
      }
    } catch (_) {
      state.cfProxyAvailable = false;
    }
    state.cfProxyChecked = true;
    return state.cfProxyAvailable;
  }

  function getActiveScriptEndpoint() {
    const cfg = getSyncConfig();
    const customUrl = (cfg.scriptUrl || '').trim();
    if (customUrl && cfg.useCloudflareProxy === false) {
      return customUrl;
    }
    if (state.cfProxyAvailable) {
      return '/api/sync';
    }
    if (customUrl) {
      return customUrl;
    }
    return '';
  }

  function isDeviceSyncedForUser(userId) {
    return localStorage.getItem(`qtdt_device_synced_${userId}`) === '1';
  }

  function markDeviceSyncedForUser(userId, val = true) {
    if (val) localStorage.setItem(`qtdt_device_synced_${userId}`, '1');
    else localStorage.removeItem(`qtdt_device_synced_${userId}`);
  }

  function markDirty() {
    state.dirty = true;
  }

  function animateProgress(from, to, durationMs, direction) {
    if (typeof requestAnimationFrame === 'undefined') {
      emit({ status: direction, progress: to });
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / durationMs);
        const val = Math.round(from + (to - from) * t);
        emit({ status: direction, progress: val });
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  async function callBackend(payload) {
    if (!state.cfProxyChecked) {
      await detectCloudflareProxy();
    }
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) throw new Error('Chưa gắn link đồng bộ máy chủ (hoặc chưa cấu hình APPS_SCRIPT_URL trên Cloudflare).');

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (_) {
      if (!res.ok) throw new Error(`Lỗi máy chủ HTTP ${res.status}`);
      throw new Error('Phản hồi Google Apps Script không phải JSON (hãy kiểm tra lại quyền truy cập Web App: Bất kỳ ai / Anyone).');
    }
    if (!res.ok) {
      throw new Error((parsed && parsed.error) || `HTTP ${res.status}`);
    }
    return parsed;
  }

  async function fetchPublicUsers() {
    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) return null;
    try {
      const res = await callBackend({ action: 'getPublicUsers' });
      if (res && res.ok && Array.isArray(res.users) && res.users.length > 0) {
        return res.users;
      }
    } catch (_) {}
    return null;
  }

  async function updateUserAccountOnServer(params) {
    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      return { ok: true, localOnly: true };
    }
    let waitCount = 0;
    while (state.isBusy && waitCount < 35) {
      await new Promise((r) => setTimeout(r, 120));
      waitCount++;
    }
    state.isBusy = true;
    emit({ status: 'syncing_up', progress: 25, lastError: '' });
    try {
      const res = await callBackend({
        action: params.newPinHash ? 'changePassword' : 'updateMemberSelf',
        userId: params.userId,
        oldPinHash: params.oldPinHash,
        pinHash: params.oldPinHash,
        newPinSalt: params.newPinSalt,
        newPinHash: params.newPinHash,
        newPinLen: params.newPinLen,
        displayName: params.displayName,
        recoveryEmail: params.recoveryEmail,
        signature: params.signature,
        unitName: params.unitName,
        logo: params.logo,
        userSnapshot: params.userSnapshot
      });
      if (!res || !res.ok) {
        const errMsg = (res && res.error) || 'Máy chủ từ chối cập nhật tài khoản.';
        emit({ status: 'error', progress: 0, lastError: errMsg });
        return { ok: false, error: errMsg };
      }
      emit({ status: isDeviceSyncedForUser(params.userId) ? 'synced' : 'needs_initial_pull', progress: 100, lastError: '' });
      return { ok: true, synced: true, user: res.user };
    } catch (err) {
      const msg = err.message || 'Lỗi kết nối máy chủ.';
      emit({ status: 'error', progress: 0, lastError: msg });
      return { ok: false, error: msg };
    } finally {
      state.isBusy = false;
    }
  }

  // V3.2: Trả về { ok, error } chi tiết và mở khoá 2 chiều ngay lập tức khi máy chủ trả ok:true
  async function syncDown(currentUser, onDataMerged) {
    if (state.isBusy) return { ok: false, busy: true, error: 'Đang đồng bộ...' };
    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      emit({ status: 'unlinked', progress: 0, lastError: 'Chưa gắn link đồng bộ' });
      return { ok: false, error: 'Chưa gắn link đồng bộ máy chủ.' };
    }

    state.isBusy = true;
    emit({ status: 'syncing_down', progress: 8, lastError: '' });

    try {
      const progTask = animateProgress(8, 80, 320, 'syncing_down');
      const res = await callBackend({
        action: 'syncDown',
        userId: currentUser.id,
        role: currentUser.role,
        pinHash: currentUser.pinHash
      });
      await progTask;

      if (!res || !res.ok) {
        throw new Error((res && res.error) || 'Đồng bộ xuống thất bại');
      }

      // Chỉ đánh dấu isInitialPull khi thực sự là lần đầu đồng bộ của thiết bị — tránh ép vẽ lại toàn trang mỗi 10 giây!
      const wasFirstPull = !isDeviceSyncedForUser(currentUser.id);
      markDeviceSyncedForUser(currentUser.id, true);

      if (typeof onDataMerged === 'function') {
        await onDataMerged(res.data || {}, { isInitialPull: wasFirstPull });
      }

      await animateProgress(80, 100, 140, 'syncing_down');
      emit({ status: 'synced', progress: 100, lastError: '' });
      return { ok: true, data: res.data || {} };
    } catch (err) {
      const msg = (err && err.message) || 'Đồng bộ xuống thất bại';
      console.warn('SyncDown error:', msg);
      emit({
        status: isDeviceSyncedForUser(currentUser.id) ? 'error' : 'needs_initial_pull',
        progress: 0,
        lastError: msg
      });
      return { ok: false, error: msg };
    } finally {
      state.isBusy = false;
    }
  }

  // V3.2: Đồng bộ lên 2 chiều — trộn theo từng bản ghi trên máy chủ & nhận ngược dữ liệu mới từ thiết bị khác!
  async function syncUp(currentUser, payloadBuilder, options = {}) {
    const forceImmediate = typeof options === 'boolean' ? options : !!options.forceImmediate;
    const onDataMerged = typeof options === 'object' ? options.onDataMerged : null;

    if (state.isBusy && !forceImmediate) return { ok: false, busy: true };
    if (forceImmediate) {
      let waitCount = 0;
      while (state.isBusy && waitCount < 35) {
        await new Promise((r) => setTimeout(r, 120));
        waitCount++;
      }
    }

    // NGUYÊN TẮC CỐT LÕI: Thiết bị mới / tài khoản đăng nhập lần đầu chưa kéo xuống thì KHOÁ chiều đẩy lên!
    if (!isDeviceSyncedForUser(currentUser.id)) {
      emit({ status: 'needs_initial_pull', progress: 0 });
      return { ok: false, locked: true, error: 'Thiết bị mới cần đồng bộ xuống trước khi đẩy lên.' };
    }

    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      emit({ status: 'unlinked', progress: 0 });
      return { ok: false, error: 'Chưa gắn link đồng bộ.' };
    }

    state.isBusy = true;
    emit({ status: 'syncing_up', progress: 8, lastError: '' });

    try {
      const dataToPush = typeof payloadBuilder === 'function' ? await payloadBuilder() : payloadBuilder;
      const progTask = animateProgress(8, 82, 300, 'syncing_up');
      const res = await callBackend({
        action: 'syncUp',
        userId: currentUser.id,
        role: currentUser.role,
        pinHash: currentUser.pinHash,
        payload: dataToPush
      });
      await progTask;

      if (!res || !res.ok) {
        throw new Error((res && res.error) || 'Đồng bộ lên thất bại');
      }

      if (res.data && typeof onDataMerged === 'function') {
        await onDataMerged(res.data, { fromSyncUp: true });
      }

      await animateProgress(82, 100, 140, 'syncing_up');
      state.dirty = false;
      emit({ status: 'synced', progress: 100, lastError: '' });
      return { ok: true, data: res.data || null };
    } catch (err) {
      const msg = (err && err.message) || 'Đồng bộ lên thất bại';
      console.warn('SyncUp error:', msg);
      emit({ status: 'error', progress: 0, lastError: msg });
      return { ok: false, error: msg };
    } finally {
      state.isBusy = false;
    }
  }

  async function uploadAttachmentToR2(attachmentObj, userId) {
    const cfg = getSyncConfig();
    const r2Url = (cfg.r2Endpoint || '/api/r2').trim();
    if (!r2Url) return { uploaded: false, reason: 'no_endpoint' };
    if (attachmentObj.r2Key && attachmentObj.r2Url) {
      return { uploaded: true, r2Key: attachmentObj.r2Key, r2Url: attachmentObj.r2Url, reused: true };
    }

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.r2Token) headers['X-R2-Token'] = cfg.r2Token;

      const res = await fetch(r2Url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'upload',
          userId,
          fileId: attachmentObj.id,
          fileName: attachmentObj.name,
          mime: attachmentObj.mime || 'image/jpeg',
          dataUrl: attachmentObj.dataUrl
        })
      });
      if (!res.ok) throw new Error(`R2 HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.ok && json.url) {
        return { uploaded: true, r2Key: json.key, r2Url: json.url };
      }
      return { uploaded: false, reason: (json && json.error) || 'r2_error' };
    } catch (err) {
      console.warn('R2 upload fallback (local IndexedDB kept):', err.message);
      return { uploaded: false, reason: err.message };
    }
  }

  // V3.2: Xoá trực tiếp tệp đã đồng bộ trên Cloudflare R2 khi người dùng xoá tệp hoặc xoá lịch sử!
  async function deleteAttachmentFromR2(r2KeyOrUrl) {
    if (!r2KeyOrUrl) return { deleted: false, reason: 'no_key' };
    const cfg = getSyncConfig();
    const r2Url = (cfg.r2Endpoint || '/api/r2').trim();
    if (!r2Url) return { deleted: false, reason: 'no_endpoint' };

    let key = String(r2KeyOrUrl).trim();
    if (key.includes('key=')) {
      try {
        const u = new URL(key, window.location.origin);
        key = u.searchParams.get('key') || key;
      } catch (_) {}
    }

    try {
      const headers = {};
      if (cfg.r2Token) headers['X-R2-Token'] = cfg.r2Token;
      const res = await fetch(`${r2Url}?key=${encodeURIComponent(key)}`, {
        method: 'DELETE',
        headers
      });
      if (!res.ok) throw new Error(`R2 DELETE HTTP ${res.status}`);
      const json = await res.json();
      return { deleted: !!(json && json.ok), key };
    } catch (err) {
      console.warn('R2 delete warning:', err.message);
      return { deleted: false, reason: err.message };
    }
  }

  async function fetchAttachmentFromR2(r2KeyOrUrl) {
    const cfg = getSyncConfig();
    const r2Url = (cfg.r2Endpoint || '/api/r2').trim();
    if (!r2KeyOrUrl) return null;
    try {
      const url = r2KeyOrUrl.startsWith('http') || r2KeyOrUrl.startsWith('/')
        ? r2KeyOrUrl
        : `${r2Url}?key=${encodeURIComponent(r2KeyOrUrl)}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const blob = await res.blob();
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch (_) {
      return null;
    }
  }

  async function sendAdminResetEmail(adminUser) {
    return callBackend({
      action: 'adminForgotPassword',
      email: adminUser.recoveryEmail,
      adminName: adminUser.displayName
    });
  }

  async function adminInspectAll(adminUser) {
    return callBackend({
      action: 'adminInspect',
      userId: adminUser.id,
      pinHash: adminUser.pinHash
    });
  }

  async function logAuditEvent(eventObj) {
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) return false;
    try {
      const res = await callBackend({
        action: 'appendAudit',
        event: eventObj
      });
      return !!(res && res.ok);
    } catch (_) {
      return false;
    }
  }

  function startAutoLoop(getUser, onMerge, buildPayload) {
    stopAutoLoop();
    state.timerId = setInterval(async () => {
      const user = getUser();
      if (!user || state.isBusy) return;
      const endpoint = getActiveScriptEndpoint();
      if (!endpoint) {
        emit({ status: 'unlinked', progress: 0 });
        return;
      }
      if (!isDeviceSyncedForUser(user.id)) {
        emit({ status: 'needs_initial_pull', progress: 0 });
        return;
      }
      if (state.dirty) {
        await syncUp(user, buildPayload, { onDataMerged: onMerge });
      } else {
        await syncDown(user, onMerge);
      }
    }, window.APP_CONFIG.SYNC_INTERVAL_MS);
  }

  function stopAutoLoop() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function evaluateInitialStatus(user) {
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      emit({ status: 'unlinked', progress: 0 });
      return 'unlinked';
    }
    if (!isDeviceSyncedForUser(user.id)) {
      emit({ status: 'needs_initial_pull', progress: 0 });
      return 'needs_initial_pull';
    }
    emit({ status: 'synced', progress: 100 });
    return 'synced';
  }

  return {
    subscribe,
    getSyncConfig,
    saveSyncConfig,
    detectCloudflareProxy,
    getActiveScriptEndpoint,
    isDeviceSyncedForUser,
    markDeviceSyncedForUser,
    markDirty,
    fetchPublicUsers,
    updateUserAccountOnServer,
    changePasswordOnServer: updateUserAccountOnServer,
    syncDown,
    syncUp,
    uploadAttachmentToR2,
    deleteAttachmentFromR2,
    fetchAttachmentFromR2,
    sendAdminResetEmail,
    adminInspectAll,
    logAuditEvent,
    startAutoLoop,
    stopAutoLoop,
    evaluateInitialStatus,
    getState: () => ({ ...state })
  };
})();
