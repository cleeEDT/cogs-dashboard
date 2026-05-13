import { getStore } from '@netlify/blobs';

// POST /api/state-set — saves the dashboard state.
// Body: { state: { initiatives, kpis, lastSaved } }
export default async (req, context) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'method not allowed' }), {
      status: 405,
      headers: { 'content-type': 'application/json' }
    });
  }

  try {
    const body = await req.json();
    if (!body || !body.state || !Array.isArray(body.state.initiatives)) {
      return new Response(JSON.stringify({ error: 'invalid body' }), {
        status: 400,
        headers: { 'content-type': 'application/json' }
      });
    }

    const store = getStore('cogs-dashboard');
    await store.setJSON('state', body.state);

    return new Response(JSON.stringify({ ok: true, savedAt: new Date().toISOString() }), {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store'
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err.message || err) }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    });
  }
};

export const config = {
  path: '/api/state-set'
};
