import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// For demo: keep cart ephemeral on client; backend placeholder endpoints
router.get('/', requireAuth, async (req, res) => {
  res.json({ items: [] });
});

export default router;


