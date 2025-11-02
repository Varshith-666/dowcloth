import { Router } from 'express';
import { io } from '../server.js';

// Simple in-memory job tracker for demo
const jobs = new Map();

const router = Router();

// Start a try-on job
router.post('/', async (req, res) => {
  try {
    const { imageBase64, garmentUrl } = req.body || {};
    if (!imageBase64 || !garmentUrl) {
      return res.status(400).json({ error: 'imageBase64 and garmentUrl required' });
    }
    const id = Date.now().toString();
    jobs.set(id, { progress: 0 });

    // Simulate processing and emit progress updates
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + 10);
      const payload = { id, progress: p };
      io.emit('tryon:progress', payload);
      if (p >= 100) {
        clearInterval(timer);
        // For demo, return the original image as output
        const result = { id, resultImage: imageBase64, garmentUrl };
        io.emit('tryon:done', result);
        jobs.set(id, { progress: 100, result });
      }
    }, 400);

    res.status(202).json({ id });
  } catch (e) {
    res.status(500).json({ error: 'failed to start try-on' });
  }
});

// Get job status
router.get('/:id', (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'not found' });
  res.json(job);
});

export default router;
