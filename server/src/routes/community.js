import { Router } from 'express';
import { io } from '../server.js';
import { requireAdmin } from '../middleware/admin.js';

const router = Router();
let POSTS = [
  { id: '1', user: 'Aarav', caption: 'Weekend fit 🌞', image: 'https://images.unsplash.com/photo-1520975892165-5f0b9f3a1a1f?q=80&w=800&auto=format&fit=crop', likes: 12 },
  { id: '2', user: 'Diya', caption: 'Office-ready', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800&auto=format&fit=crop', likes: 8 },
];

router.get('/', (req, res) => {
  res.json(POSTS);
});

router.post('/:id/like', (req, res) => {
  const p = POSTS.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  p.likes += 1;
  io.emit('like:post', { id: p.id, likes: p.likes });
  res.status(204).end();
});

// Admin create a post
router.post('/', requireAdmin, (req, res) => {
  const { user = 'Admin', caption, image } = req.body || {};
  if (!caption || !image) return res.status(400).json({ error: 'caption and image required' });
  const post = { id: Date.now().toString(), user, caption, image, likes: 0 };
  POSTS.unshift(post);
  io.emit('community:new', post);
  res.status(201).json(post);
});

// Admin delete a post
router.delete('/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const before = POSTS.length;
  POSTS = POSTS.filter(p => p.id !== id);
  if (POSTS.length === before) return res.status(404).json({ error: 'Not found' });
  io.emit('community:delete', { id });
  res.status(204).end();
});

export default router;


