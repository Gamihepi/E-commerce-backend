// controllers/orderControllers.js
import Order from '../models/Order.js';

import asyncHandler from 'express-async-handler'; // for error handling

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = asyncHandler(async (req, res) => {
  const {
    products,
    shippingAddress,
    paymentMethod,
    totalAmount
  } = req.body;

  if (!products || products.length === 0) {
    res.status(400);
    throw new Error('No products in order');
  }

  const order = new Order({
    user: req.user._id, // from auth middleware
    products,
    shippingAddress,
    paymentMethod,
    totalAmount
  });

  const createdOrder = await order.save();
  res.status(201).json(createdOrder);
});

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
// export const getOrderById = asyncHandler(async (req, res) => {
//   const order = await Order.findById(req.params.id)
//     .populate('user', 'name email') // populate user info
//     .populate('products.product', 'name price'); // populate product info

//   if (order) {
//     res.json(order);
//   } else {
//     res.status(404);
//     throw new Error('Order not found');
//   }
// });


export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('products.product', 'name price');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // User can see only their own order, admin can see all
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    !req.user.isAdmin
  ) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json(order);
});


// @desc    Get logged-in user's orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('products.product', 'name price');
  res.json(orders);
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Admin
export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .populate('products.product', 'name price');
  res.json(orders);
});

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Admin
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // Processing, Shipped, Delivered, Cancelled
  const order = await Order.findById(req.params.id);

  if (order) {
    order.orderStatus = status;

    // If delivered, set deliveredAt
    if (status === 'Delivered') {
      order.deliveredAt = Date.now();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

