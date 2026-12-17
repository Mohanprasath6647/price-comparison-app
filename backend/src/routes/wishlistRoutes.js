import express from 'express';
import { addWishlist, checkPriceDrops, deleteWishlist, getWishlist } from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
const router = express.Router();
router.get('/', protect, getWishlist);
router.get('/price-alerts', protect, checkPriceDrops);
router.post('/', protect, addWishlist);
router.delete('/:id', protect, deleteWishlist);
export default router;
