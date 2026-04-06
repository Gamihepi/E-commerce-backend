// routes/orderRoutes.js
import express from 'express';
import {
  createOrder,
  getOrderById,
  getMyOrders,
  getOrders,
  updateOrderStatus
} from '../controllers/orderControllers.js';
import { protect, admin } from '../middleware/authMiddleware.js';
const router = express.Router();

// Create new order
// POST /api/orders
router.post('/', protect, createOrder);

// Get logged-in user's orders
// GET /api/orders/myorders
router.get('/myorders', protect, getMyOrders);

// Get single order by ID
// GET /api/orders/:id
router.get('/:id', protect, getOrderById);

// Get all orders (admin only)
// GET /api/orders
router.get('/', protect, admin, getOrders);

// Update order status (admin only)
// PATCH /api/orders/:id/status
router.patch('/:id/status', protect, admin, updateOrderStatus);

export default router;
