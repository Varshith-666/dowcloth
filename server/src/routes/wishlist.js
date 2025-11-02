import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate('wishlist').lean();
    res.json(user?.wishlist || []);
  } catch (e) { next(e); }
});

router.post('/:productId', requireAuth, async (req, res, next) => {
  try {
    const { productId } = req.params;
    await User.updateOne({ _id: req.userId }, { $addToSet: { wishlist: productId } });
    res.status(204).end();
  } catch (e) { next(e); }
});

router.delete('/:productId', requireAuth, async (req, res, next) => {
  try {
    const { productId } = req.params;
    await User.updateOne({ _id: req.userId }, { $pull: { wishlist: productId } });
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;


