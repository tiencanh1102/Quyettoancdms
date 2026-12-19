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
  if (!key) {
    return jsonResp({ ok: false, error: 'Thiếu tham số key' }, 400);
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

  const base64 = dataUrl.split(',')[1];
  const binStr = atob(base64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const safeUser = String(userId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const ext = mime.includes('png') ? 'png' : 'jpg';
  const key = `attachments/${safeUser}/${ym}/${fileId || Date.now()}.${ext}`;

  await env.R2_BUCKET.put(key, bytes, {
    httpMetadata: { contentType: mime },
    customMetadata: { originalName: String(fileName).slice(0, 120), userId: safeUser }
  });

  const publicUrl = env.R2_PUBLIC_BASE_URL
    ? `${env.R2_PUBLIC_BASE_URL.replace(/\/+$/, '')}/${key}`
    : `/api/r2?key=${encodeURIComponent(key)}`;

  return jsonResp({ ok: true, key, url: publicUrl, size: bytes.byteLength });
}

export async function onRequestDelete({ request, env }) {
  if (!env.R2_BUCKET) return jsonResp({ ok: false, error: 'Chưa gắn R2_BUCKET' }, 500);
  if (env.R2_UPLOAD_TOKEN) {
    const token = request.headers.get('X-R2-Token') || '';
    if (token !== env.R2_UPLOAD_TOKEN) return jsonResp({ ok: false, error: 'Unauthorized' }, 401);
  }
  const url = new URL(request.url);
  const key = url.searchParams.get('key');
  if (!key) return jsonResp({ ok: false, error: 'Thiếu key' }, 400);
  await env.R2_BUCKET.delete(key);
  return jsonResp({ ok: true });
}
