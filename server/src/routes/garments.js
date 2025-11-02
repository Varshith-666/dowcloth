import { Router } from 'express';

const router = Router();

// GET /api/garments?owner=<owner>&repo=<repo>&path=<path>
// If omitted, falls back to env defaults GARMENTS_OWNER, GARMENTS_REPO, GARMENTS_PATH
router.get('/', async (req, res) => {
  try {
    const owner = (req.query.owner || process.env.GARMENTS_OWNER || '').toString();
    const repo = (req.query.repo || process.env.GARMENTS_REPO || '').toString();
    const path = (req.query.path || process.env.GARMENTS_PATH || '').toString();
    if (!owner || !repo) return res.status(400).json({ error: 'owner and repo required' });

    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(path)}`;
    const r = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github+json',
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
    });
    if (!r.ok) {
      return res.status(r.status).json({ error: 'github_error', status: r.status });
    }
    const data = await r.json();
    // Map to a light structure
    const items = Array.isArray(data)
      ? data.filter(x => x.type === 'file').map(x => ({
          name: x.name,
          path: x.path,
          download_url: x.download_url,
        }))
      : [];
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: 'failed_to_fetch_github' });
  }
});

export default router;
