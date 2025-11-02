import { Router } from 'express';
import { io } from '../server.js';

const router = Router();
const MESSAGES = [];

router.get('/', (req, res) => {
  res.json(MESSAGES.slice(-100));
});

router.post('/', (req, res) => {
  const { user = 'Guest', text } = req.body || {};
  if (!text || typeof text !== 'string') return res.status(400).json({ error: 'text required' });
  const msg = { id: Date.now().toString(), user, text, at: new Date().toISOString() };
  MESSAGES.push(msg);
  io.emit('chat:message', msg);
  res.status(201).json(msg);
});

export default router;


