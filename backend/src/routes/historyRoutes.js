import express from 'express';

import {
  addHistory,
  getHistory,
  clearHistory,
  deleteHistoryItem
} from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getHistory);
router.post('/', protect, addHistory);
router.delete('/', protect, clearHistory);
router.delete('/:id', protect, deleteHistoryItem);

export default router;