import express from 'express';

import {
  search
} from '../controllers/productController.js';

import {
  protect
} from '../middleware/auth.js';

const router = express.Router();

// PRODUCT SEARCH
router.get(
  '/search',
  protect,
  search
);

export default router;