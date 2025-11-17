const Product = require('../models/Product');
const Review = require('../models/Review');
const User = require('../models/User');

exports.listProductReviews = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).select('rating numReviews');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const reviews = await Review.find({ product: product._id })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = reviews.map((review) => ({
      _id: review._id,
      rating: review.rating,
      comment: review.comment,
      name: review.name,
      user: review.user,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
    }));

    res.json({
      reviews: formatted,
      rating: product.rating,
      numReviews: product.numReviews,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.upsertProductReview = async (req, res) => {
  try {
    const productId = req.params.id;
    const { rating, comment } = req.body;

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment is required' });
    }

    const [product, user] = await Promise.all([
      Product.findById(productId),
      User.findById(req.user.id),
    ]);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let review = await Review.findOne({ product: productId, user: user._id });
    const creating = !review;

    if (!review) {
      review = await Review.create({
        product: product._id,
        user: user._id,
        name: user.name,
        rating: numericRating,
        comment: comment.trim(),
      });
    } else {
      review.rating = numericRating;
      review.comment = comment.trim();
      review.name = user.name;
      await review.save();
    }

    const stats = await Review.aggregate([
      { $match: { product: product._id } },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length) {
      product.rating = Number(stats[0].avgRating.toFixed(2));
      product.numReviews = stats[0].count;
    } else {
      product.rating = 0;
      product.numReviews = 0;
    }

    await product.save();

    res.status(creating ? 201 : 200).json({
      message: creating ? 'Review submitted' : 'Review updated',
      review: {
        _id: review._id,
        rating: review.rating,
        comment: review.comment,
        name: review.name,
        user: review.user,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt,
      },
      product: {
        id: product._id,
        rating: product.rating,
        numReviews: product.numReviews,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
