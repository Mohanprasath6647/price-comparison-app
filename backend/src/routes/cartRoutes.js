import express from 'express';
import {
  getCart,
  addCart,
  updateCartQty,
  deleteCart
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getCart);
router.post('/', protect, addCart);
router.put('/:id', protect, updateCartQty);
router.delete('/:id', protect, deleteCart);

export default router;