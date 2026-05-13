import { getStore } from '@netlify/blobs';

// GET /api/state — returns the saved dashboard state as JSON.
// Returns { initiatives: null, kpis: null } if nothing has been saved yet,
// so the frontend can fall back to its defaults.
export default async (req, context) => {
  try {
    const store = getStore('cogs-dashboard');
    const data = await store.get('state', { type: 'json' });

    if (!data) {
      return new Response(JSON.stringify({ state: null }), {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'cache-control': 'no-store'
        }
      });
    }

    return new Response(JSON.stringify({ state: data }), {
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
  path: '/api/state-get'
};
