import express from 'express';
import {

  getProducts,
  getProductById,
  createProduct,
  addProductReview, 
} from '../controllers/productControllers.js';

import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// router.get('/category/:category', getProductsByCategory);  
router.get('/', getProducts);
router.get('/:id', getProductById); 
router.post('/', protect, admin, createProduct);
router.post('/:id/review', protect, addProductReview);

export default router;

