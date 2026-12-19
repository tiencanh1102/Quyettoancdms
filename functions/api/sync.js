// Cloudflare Pages Function: /api/sync
// Khi web chạy ổn định và bạn muốn ẩn link Google Apps Script:
// Vào Cloudflare Pages -> Settings -> Variables and Secrets -> thêm Secret tên: APPS_SCRIPT_URL
// Sau đó bật công tắc "Sử dụng Cloudflare Proxy (/api/sync)" trong Cài đặt web.

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

export async function onRequestPost({ request, env }) {
  const targetUrl = env.APPS_SCRIPT_URL;
  if (!targetUrl) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Chưa cấu hình Secret APPS_SCRIPT_URL trên Cloudflare Pages.' }),
      { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
    );
  }

  const rawBody = await request.text();
  const upstream = await fetch(targetUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: rawBody,
    redirect: 'follow'
  });

  const text = await upstream.text();
  return new Response(text, {
    status: upstream.status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    }
  });
}
