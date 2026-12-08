const { put, list } = require('@vercel/blob');
// Set ADMIN_KEY as a Vercel environment variable (recommended). Fallback below is for quick start only.
const KEY = process.env.ADMIN_KEY || 'Wd4kT9xQ2mZp7Lh3';

module.exports = async (req, res) => {
  try {
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const a = b.a || {};
      if (!a.rating) return res.status(400).json({ error: 'rating required' });
      const c = {};
      Object.keys(a).slice(0, 20).forEach(k => { c[k] = String(a[k]).slice(0, 400); });
      await put('feedback/r.json', JSON.stringify({ a: c, at: Date.now() }),
        { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') {
      if (req.headers['x-admin-key'] !== KEY) return res.status(401).json({ error: 'unauthorized' });
      const { blobs } = await list({ prefix: 'feedback/' });
      const rows = await Promise.all(blobs.map(x => fetch(x.url).then(r => r.json())));
      return res.status(200).json({ rows });
    }
    return res.status(405).end();
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
