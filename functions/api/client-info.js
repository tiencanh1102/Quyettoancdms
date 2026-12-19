// Cloudflare Pages Function: /api/client-info
export async function onRequestGet({ request }) {
  const ip = request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Forwarded-For')
    || 'Không xác định';
  const country = request.headers.get('CF-IPCountry') || '';
  return new Response(JSON.stringify({ ok: true, ip, country }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
