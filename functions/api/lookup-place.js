// Cloudflare Pages Function: /api/lookup-place?q=...
// Tra cứu địa chỉ thực tế của Công ty / Cơ quan tại Việt Nam qua OpenStreetMap Nominatim (miễn phí, không cần API Key).

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim();
  if (!q || q.length < 3) {
    return new Response(JSON.stringify({ ok: false, found: false }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() }
    });
  }

  try {
    const endpoint = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=vn&limit=3&accept-language=vi&q=${encodeURIComponent(q)}`;
    const res = await fetch(endpoint, {
      headers: {
        'User-Agent': 'QuyetToanDaoTaoWeb/3.1 (CloudflarePages)',
        'Accept-Language': 'vi,en;q=0.8'
      }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const arr = await res.json();
    if (!Array.isArray(arr) || arr.length === 0) {
      return new Response(JSON.stringify({ ok: true, found: false }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...corsHeaders() }
      });
    }
    const top = arr[0];
    const addr = top.address || {};
    const province = addr.city || addr.state || addr.province || '';
    const district = addr.city_district || addr.suburb || addr.county || addr.town || addr.quarter || '';
    return new Response(JSON.stringify({
      ok: true,
      found: true,
      displayName: top.display_name || '',
      province,
      district
    }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
        ...corsHeaders()
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, found: false, error: String(err.message || err) }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders() }
    });
  }
}
