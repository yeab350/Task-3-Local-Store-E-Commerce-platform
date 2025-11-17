const Order = require('../models/Order');
const Product = require('../models/Product');

// Create order from cart items
exports.createOrder = async (req, res) => {
  try {
    const { items } = req.body; // [{product,id, qty}]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'No items provided' });
    }

    // Build order items with current product data and calculate total
    const productIds = items.map((i) => i.product);
    const products = await Product.find({ _id: { $in: productIds } });
    const map = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    let total = 0;
    for (const i of items) {
      const p = map.get(String(i.product));
      if (!p) return res.status(400).json({ message: 'Invalid product in cart' });
      const qty = Math.max(1, Number(i.qty || 1));
      orderItems.push({ product: p._id, name: p.name, price: p.price, image: p.image, qty });
      total += p.price * qty;
    }

    const order = await Order.create({ user: req.user.id, items: orderItems, total });
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get my orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get one order
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (String(order.user) !== req.user.id) return res.status(403).json({ message: 'Not authorized' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: list all orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 }).populate('user', 'name email');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: update status
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
