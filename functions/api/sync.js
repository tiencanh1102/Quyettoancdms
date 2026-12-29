// Cloudflare Pages Function: /api/sync
// Tự động nhận diện Secret APPS_SCRIPT_URL trên Cloudflare Pages cho cả Quản trị viên & Thành viên trên mọi thiết bị mới.

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
}

function getTargetUrl(env) {
  if (!env) return '';
  const candidates = [
    env.APPS_SCRIPT_URL,
    env.SCRIPT_URL,
    env.GOOGLE_SCRIPT_URL,
    env.GAS_URL,
    env.SYNC_URL,
    env.LINK_SCRIPT,
    env.LINK_DONG_BO
  ];
  for (const val of candidates) {
    if (val && String(val).trim().startsWith('http')) {
      return String(val).trim();
    }
  }
  // Fallback: tự tìm biến môi trường bất kỳ có giá trị chứa script.google.com/macros/
  for (const k of Object.keys(env)) {
    const v = env[k];
    if (typeof v === 'string' && v.includes('script.google.com/macros/')) {
      return v.trim();
    }
  }
  return '';
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function onRequestGet({ env }) {
  const configured = !!getTargetUrl(env);
  return new Response(
    JSON.stringify({ ok: true, configured, version: '3.9.0' }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...corsHeaders()
      }
    }
  );
}

export async function onRequestPost({ request, env }) {
  const targetUrl = getTargetUrl(env);
  if (!targetUrl) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Chưa cấu hình Secret APPS_SCRIPT_URL trên Cloudflare Pages (hoặc chưa Retry deployment sau khi thêm Secret).' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() }
      }
    );
  }

  try {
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
        'Cache-Control': 'no-store',
        ...corsHeaders()
      }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Lỗi kết nối tới Google Apps Script: ' + String(err && err.message ? err.message : err) }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          ...corsHeaders()
        }
      }
    );
  }
}
