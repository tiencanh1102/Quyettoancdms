// Cloudflare Pages Function: /api/sync
// Tự động nhận diện Secret APPS_SCRIPT_URL trên Cloudflare Pages cho cả Quản trị viên & Thành viên trên mọi thiết bị mới.
// Cài đặt tại: Cloudflare Pages -> Settings -> Variables and Secrets -> thêm Secret tên: APPS_SCRIPT_URL

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
}

function getTargetUrl(env) {
  if (!env) return '';
  const raw = env.APPS_SCRIPT_URL || env.SCRIPT_URL || env.GOOGLE_SCRIPT_URL || '';
  return String(raw).trim();
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function onRequestGet({ env }) {
  const configured = !!getTargetUrl(env);
  return new Response(
    JSON.stringify({ ok: true, configured, version: '3.0.0' }),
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
      JSON.stringify({ ok: false, error: 'Chưa cấu hình Secret APPS_SCRIPT_URL trên Cloudflare Pages.' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() }
      }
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
      'Cache-Control': 'no-store',
      ...corsHeaders()
    }
  });
}
