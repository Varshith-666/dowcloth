import { Router } from 'express';
import Product from '../models/Product.js';
import { io } from '../server.js';
import { requireAdmin } from '../middleware/admin.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { q, category, min, max, size } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (size) filter.sizes = size;
    if (q) filter.$text = { $search: q };
    const price = {};
    if (min) price.$gte = Number(min);
    if (max) price.$lte = Number(max);
    if (Object.keys(price).length) filter.price = price;
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const prod = await Product.findById(req.params.id).lean();
    if (!prod) return res.status(404).json({ error: 'Not found' });
    res.json(prod);
  } catch (e) { next(e); }
});

// Demo update endpoint to trigger realtime changes
router.patch('/:id', async (req, res, next) => {
  try {
    const { price, stock } = req.body;
    const prod = await Product.findByIdAndUpdate(req.params.id, { $set: { ...(price !== undefined && { price }), ...(stock !== undefined && { stock }) } }, { new: true }).lean();
    if (!prod) return res.status(404).json({ error: 'Not found' });
    res.json(prod);
  } catch (e) { next(e); }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const created = await Product.create(req.body);
    res.status(201).json(created);
  } catch (e) { next(e); }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;

// Realtime change stream (server-side) - optional; requires MongoDB replica set
if (process.env.ENABLE_CHANGE_STREAMS === 'true') {
  try {
    const cs = Product.watch();
    cs.on('change', async (change) => {
      try {
        if (change.operationType === 'update' || change.operationType === 'replace') {
          const id = change.documentKey._id.toString();
          const doc = await Product.findById(id).lean();
          io.emit('product:update', { id, doc });
        }
        if (change.operationType === 'insert') {
          const id = change.documentKey._id.toString();
          const doc = await Product.findById(id).lean();
          io.emit('product:insert', { id, doc });
        }
        if (change.operationType === 'delete') {
          const id = change.documentKey._id.toString();
          io.emit('product:delete', { id });
        }
      } catch {}
    });
    cs.on('error', () => { /* swallow when not replica set */ });
  } catch {}
}


