import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (e) { next(e); }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId }).lean();
    if (!order) return res.status(404).json({ error: 'Not found' });
    res.json(order);
  } catch (e) { next(e); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { items } = req.body; // [{ productId, size, color, quantity }]
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Items required' });
    const productIds = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const priceMap = new Map(products.map(p => [p._id.toString(), p.price]));
    const total = items.reduce((sum, i) => sum + (priceMap.get(i.productId) || 0) * i.quantity, 0);
    const order = await Order.create({
      user: req.userId,
      items: items.map(i => ({ product: i.productId, size: i.size, color: i.color, quantity: i.quantity })),
      total,
    });
    res.status(201).json({ id: order._id, total: order.total, status: order.status });
  } catch (e) { next(e); }
});

export default router;


