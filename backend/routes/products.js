const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const {
  listProductReviews,
  upsertProductReview,
} = require('../controllers/reviewController');

// Public routes
router.get('/', getProducts);
router.get('/:id/reviews', listProductReviews);
router.get('/:id', getProduct);

// Admin routes
router.post('/', auth, requireAdmin, createProduct);
router.put('/:id', auth, requireAdmin, updateProduct);
router.delete('/:id', auth, requireAdmin, deleteProduct);
router.post('/:id/reviews', auth, upsertProductReview);

module.exports = router;
