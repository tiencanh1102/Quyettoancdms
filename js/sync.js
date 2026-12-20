window.SyncEngine = (() => {
  let state = {
    status: 'unlinked', // 'unlinked' | 'needs_initial_pull' | 'syncing_down' | 'syncing_up' | 'synced' | 'error'
    progress: 0,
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
        // Mặc định ưu tiên Cloudflare Proxy (/api/sync) nếu đã cấu hình Secret bên Cloudflare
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

  // Tự động kiểm tra xem Cloudflare Pages đã gắn Secret APPS_SCRIPT_URL tại /api/sync chưa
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
    // Nếu quản trị viên tắt proxy và điền link trực tiếp
    if (customUrl && cfg.useCloudflareProxy === false) {
      return customUrl;
    }
    // Nếu Cloudflare Secrets Proxy (/api/sync) hoạt động -> luôn dùng cho cả Admin & mọi thiết bị mới của Thành viên!
    if (state.cfProxyAvailable) {
      return '/api/sync';
    }
    // Fallback nếu chưa gắn Secret Cloudflare nhưng có điền link trực tiếp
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
    if (!endpoint) throw new Error('Chưa gắn link đồng bộ máy chủ');

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch (_) {
      throw new Error('Phản hồi máy chủ không đúng định dạng JSON');
    }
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

  // V3: Cập nhật tên hiển thị / chữ ký / mật khẩu trực tiếp lên bảng Users ngay lập tức (dùng cho cả Admin & Thành viên)
  async function updateUserAccountOnServer(params) {
    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      return { ok: true, localOnly: true };
    }
    let waitCount = 0;
    while (state.isBusy && waitCount < 30) {
      await new Promise((r) => setTimeout(r, 120));
      waitCount++;
    }
    state.isBusy = true;
    emit({ status: 'syncing_up', progress: 25 });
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
        emit({ status: 'error', progress: 0 });
        return { ok: false, error: (res && res.error) || 'Máy chủ từ chối cập nhật tài khoản.' };
      }
      // Lưu ý: KHÔNG tự mở khoá thiết bị mới nếu người dùng chưa đồng bộ xuống lần đầu
      emit({ status: isDeviceSyncedForUser(params.userId) ? 'synced' : 'needs_initial_pull', progress: 100 });
      return { ok: true, synced: true, user: res.user };
    } catch (err) {
      emit({ status: 'error', progress: 0 });
      return { ok: false, error: err.message || 'Lỗi kết nối máy chủ.' };
    } finally {
      state.isBusy = false;
    }
  }

  async function syncDown(currentUser, onDataMerged) {
    if (state.isBusy) return false;
    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      emit({ status: 'unlinked', progress: 0 });
      return false;
    }

    state.isBusy = true;
    emit({ status: 'syncing_down', progress: 5 });

    try {
      const progTask = animateProgress(5, 82, 380, 'syncing_down');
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

      if (typeof onDataMerged === 'function') {
        await onDataMerged(res.data || {});
      }

      await animateProgress(82, 100, 160, 'syncing_down');
      // Mở khoá đồng bộ 2 chiều liên tục sau khi đã đồng bộ xuống hoàn tất trên thiết bị mới!
      markDeviceSyncedForUser(currentUser.id, true);
      state.dirty = false;
      emit({ status: 'synced', progress: 100 });
      return true;
    } catch (err) {
      console.warn('SyncDown error:', err);
      emit({ status: isDeviceSyncedForUser(currentUser.id) ? 'error' : 'needs_initial_pull', progress: 0 });
      return false;
    } finally {
      state.isBusy = false;
    }
  }

  async function syncUp(currentUser, payloadBuilder, forceImmediate = false) {
    if (state.isBusy && !forceImmediate) return false;
    if (forceImmediate) {
      let waitCount = 0;
      while (state.isBusy && waitCount < 30) {
        await new Promise((r) => setTimeout(r, 120));
        waitCount++;
      }
    }
    // NGUYÊN TẮC CỐT LÕI: Thiết bị mới / tài khoản đăng nhập lần đầu KHOÁ chặt chiều đồng bộ lên!
    if (!isDeviceSyncedForUser(currentUser.id)) {
      emit({ status: 'needs_initial_pull', progress: 0 });
      return false;
    }
    if (!state.cfProxyChecked) await detectCloudflareProxy();
    const endpoint = getActiveScriptEndpoint();
    if (!endpoint) {
      emit({ status: 'unlinked', progress: 0 });
      return false;
    }

    state.isBusy = true;
    emit({ status: 'syncing_up', progress: 5 });

    try {
      const dataToPush = typeof payloadBuilder === 'function' ? await payloadBuilder() : payloadBuilder;
      const progTask = animateProgress(5, 84, 340, 'syncing_up');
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

      await animateProgress(84, 100, 150, 'syncing_up');
      state.dirty = false;
      emit({ status: 'synced', progress: 100 });
      return true;
    } catch (err) {
      console.warn('SyncUp error:', err);
      emit({ status: 'error', progress: 0 });
      return false;
    } finally {
      state.isBusy = false;
    }
  }

  async function uploadAttachmentToR2(attachmentObj, userId) {
    const cfg = getSyncConfig();
    const r2Url = (cfg.r2Endpoint || '/api/r2').trim();
    if (!r2Url) return { uploaded: false, reason: 'no_endpoint' };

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
    if (!endpoint) return;
    try {
      await callBackend({
        action: 'appendAudit',
        event: eventObj
      });
    } catch (_) {}
  }

  function startAutoLoop(getUser, onMerge, buildPayload) {
    stopAutoLoop();
    let tick = 0;
    state.timerId = setInterval(async () => {
      const user = getUser();
      if (!user) return;
      const endpoint = getActiveScriptEndpoint();
      if (!endpoint) {
        emit({ status: 'unlinked', progress: 0 });
        return;
      }
      if (!isDeviceSyncedForUser(user.id)) {
        emit({ status: 'needs_initial_pull', progress: 0 });
        return;
      }
      tick++;
      if (state.dirty) {
        await syncUp(user, buildPayload);
      } else if (tick % 3 === 0) {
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
