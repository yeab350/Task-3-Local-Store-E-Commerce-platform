const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');

// User routes
router.post('/', auth, createOrder);
router.get('/mine', auth, getMyOrders);
router.get('/:id', auth, getOrder);

// Admin routes
router.get('/', auth, requireAdmin, getAllOrders);
router.put('/:id/status', auth, requireAdmin, updateOrderStatus);

module.exports = router;
