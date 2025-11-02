import { Router } from 'express';
import Product from '../models/Product.js';

// Stub for CLIP-like search: matches on color/pattern keywords in title/description
const router = Router();

router.post('/image', async (req, res, next) => {
	try {
		const { hints } = req.body || {}; // e.g., extracted keywords
		if (!Array.isArray(hints) || hints.length === 0) {
			const items = await Product.find({}).sort({ createdAt: -1 }).limit(12).lean();
			return res.json(items);
		}
		const regex = hints.map(h => new RegExp(h, 'i'));
		const items = await Product.find({ $or: [ { name: { $in: regex } }, { description: { $in: regex } }, { tags: { $in: hints } } ] }).limit(20).lean();
		res.json(items);
	} catch (e) { next(e); }
});

export default router;
