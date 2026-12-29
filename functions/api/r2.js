// Cloudflare Pages Function: /api/r2
// Yêu cầu binding R2 trên Cloudflare Pages có tên biến là: R2_BUCKET
// Tùy chọn biến môi trường bảo mật: R2_UPLOAD_TOKEN (nếu cài thì client cần nhập khớp trong Cài đặt)

function corsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-R2-Token'
  };
}

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() }
  });
}

function isValidR2Key(key) {
  const k = String(key || '').trim();
  return k.startsWith('attachments/') && !k.includes('..') && k.length <= 260;
}

function escapeHtmlAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function onRequestGet({ request, env }) {
  if (!env.R2_BUCKET) {
    return jsonResp({ ok: false, error: 'Chưa gắn R2 Bucket binding tên R2_BUCKET trên Cloudflare Pages.' }, 500);
  }
  const url = new URL(request.url);
  const key = url.searchParams.get('key');
  if (url.searchParams.get('ping') === '1') {
    return jsonResp({ ok: true, message: 'Kết nối Cloudflare R2 thành công!' });
  }
  if (!isValidR2Key(key)) {
    return jsonResp({ ok: false, error: 'Tham số key không hợp lệ' }, 400);
  }
  try {
    if (url.searchParams.get('view') === '1') {
      const headObj = await env.R2_BUCKET.head(key);
      if (!headObj) {
        return jsonResp({ ok: false, error: 'Không tìm thấy tệp trên R2' }, 404);
      }
      const rawTitle = (url.searchParams.get('title') || (headObj.customMetadata && headObj.customMetadata.originalName) || 'Hình ảnh').slice(0, 160);
      const safeTitle = escapeHtmlAttr(rawTitle);
      const rawImgUrl = `/api/r2?key=${encodeURIComponent(key)}`;
      const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${safeTitle}</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#0f172a;display:flex;flex-direction:column;align-items:center;padding:18px 12px 32px}.card{width:100%;max-width:960px;background:#fff;border-radius:18px;padding:18px;box-shadow:0 12px 34px rgba(15,23,42,.1);text-align:center}h1{margin:0 0 14px;font-size:20px;line-height:1.35;color:#0f172a}img{max-width:100%;height:auto;border-radius:10px;border:1px solid #e2e8f0;display:block;margin:0 auto}.btn{display:inline-block;margin-top:14px;padding:10px 20px;border-radius:12px;background:#2563eb;color:#fff;font-weight:700;text-decoration:none;font-size:14px}</style></head><body><div class="card"><h1>${safeTitle}</h1><img src="${rawImgUrl}" alt="${safeTitle}"/><a class="btn" href="${rawImgUrl}" download>📥 Tải ảnh chất lượng gốc</a></div></body></html>`;
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=3600'
        }
      });
    }
    const obj = await env.R2_BUCKET.get(key);
    if (!obj) {
      return jsonResp({ ok: false, error: 'Không tìm thấy tệp trên R2' }, 404);
    }
    const headers = new Headers(corsHeaders());
    obj.writeHttpMetadata(headers);
    headers.set('etag', obj.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return new Response(obj.body, { headers });
  } catch (err) {
    return jsonResp({ ok: false, error: 'Lỗi đọc tệp R2: ' + String(err && err.message ? err.message : err) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.R2_BUCKET) {
    return jsonResp({ ok: false, error: 'Chưa gắn R2 Bucket binding tên R2_BUCKET trên Cloudflare Pages.' }, 500);
  }
  if (env.R2_UPLOAD_TOKEN) {
    const token = request.headers.get('X-R2-Token') || '';
    if (token !== env.R2_UPLOAD_TOKEN) {
      return jsonResp({ ok: false, error: 'Sai mã xác thực R2_UPLOAD_TOKEN' }, 401);
    }
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResp({ ok: false, error: 'Dữ liệu JSON không hợp lệ' }, 400);
  }

  const { userId = 'unknown', fileId, fileName = 'attachment.jpg', mime = 'image/jpeg', dataUrl } = body;
  if (!dataUrl || !dataUrl.includes(',')) {
    return jsonResp({ ok: false, error: 'Thiếu nội dung dataUrl' }, 400);
  }

  try {
    const base64 = dataUrl.split(',')[1];
    const binStr = atob(base64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const safeUser = String(userId).replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeFileId = String(fileId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '_');
    const ext = mime.includes('png') ? 'png' : (mime.includes('webp') ? 'webp' : 'jpg');
    const key = `attachments/${safeUser}/${ym}/${safeFileId}.${ext}`;

    await env.R2_BUCKET.put(key, bytes, {
      httpMetadata: { contentType: mime },
      customMetadata: { originalName: String(fileName).slice(0, 120), userId: safeUser }
    });

    const publicUrl = env.R2_PUBLIC_BASE_URL
      ? `${env.R2_PUBLIC_BASE_URL.replace(/\/+$/, '')}/${key}`
      : `/api/r2?key=${encodeURIComponent(key)}`;

    return jsonResp({ ok: true, key, url: publicUrl, size: bytes.byteLength });
  } catch (err) {
    return jsonResp({ ok: false, error: 'Lỗi tải tệp lên R2: ' + String(err && err.message ? err.message : err) }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!env.R2_BUCKET) return jsonResp({ ok: false, error: 'Chưa gắn R2_BUCKET' }, 500);
  if (env.R2_UPLOAD_TOKEN) {
    const token = request.headers.get('X-R2-Token') || '';
    if (token !== env.R2_UPLOAD_TOKEN) return jsonResp({ ok: false, error: 'Unauthorized' }, 401);
  }
  const url = new URL(request.url);
  const key = url.searchParams.get('key');
  if (!isValidR2Key(key)) return jsonResp({ ok: false, error: 'Key không hợp lệ' }, 400);
  try {
    await env.R2_BUCKET.delete(key);
    return jsonResp({ ok: true });
  } catch (err) {
    return jsonResp({ ok: false, error: 'Lỗi xoá tệp R2: ' + String(err && err.message ? err.message : err) }, 500);
  }
}
