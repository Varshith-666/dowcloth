export function requireAdmin(req, res, next) {
  const key = req.headers['x-admin-key'] || req.query.adminKey;
  if (!key || key !== (process.env.ADMIN_KEY || 'devadmin')) return res.status(403).json({ error: 'Forbidden' });
  next();
}


