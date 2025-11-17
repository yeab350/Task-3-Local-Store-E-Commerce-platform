import React, { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { withImageBase } from '../utils/image';

function Products() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('new');

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsRefreshing, setReviewsRefreshing] = useState(false);
  const [reviewState, setReviewState] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [user, setUser] = useState(null);
  const token = localStorage.getItem('token');
  const { add } = useCart();

  const fallbackSvg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">` +
        `<defs>`+
        `<linearGradient id="g" x1="0" x2="1">`+
        `<stop offset="0%" stop-color="#eef2ff"/>`+
        `<stop offset="100%" stop-color="#f8f9fa"/>`+
        `</linearGradient>`+
        `</defs>`+
        `<rect width="600" height="400" fill="url(#g)"/>`+
        `<g fill="#667eea" font-family="Segoe UI, Arial" font-size="20" text-anchor="middle">`+
        `<text x="300" y="200">Image unavailable</text>`+
        `</g>`+
      `</svg>`
    );

  const resolveImage = (url) => (url ? withImageBase(url) : fallbackSvg);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/products', { params: { q, category, sort } });
      const data = Array.isArray(res.data?.items) ? res.data.items : [];
      setItems(data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load products');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [q, category, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    let isMounted = true;
    const loadUser = async () => {
      try {
        const res = await API.get('/auth/me');
        if (!isMounted) return;
        const userData = res.data.user || {};
        setUser({ ...userData, id: userData.id || userData._id });
      } catch (err) {
        if (isMounted) setUser(null);
      }
    };

    loadUser();
    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    if (!modalOpen || !selectedProduct?._id) {
      return;
    }

    let isMounted = true;
    const loadDetails = async () => {
      setModalLoading(true);
      setReviewError('');
      try {
        const [productRes, reviewsRes] = await Promise.all([
          API.get(`/products/${selectedProduct._id}`),
          API.get(`/products/${selectedProduct._id}/reviews`),
        ]);

        if (!isMounted) return;

        const productData = productRes.data;
        const reviewPayload = reviewsRes.data || {};

        setSelectedProduct(productData);
        setItems((prev) =>
          prev.map((item) => (item._id === productData._id ? productData : item))
        );
        setReviews(reviewPayload.reviews || []);
      } catch (err) {
        if (!isMounted) return;
        setReviewError(err.response?.data?.message || 'Failed to load product details');
      } finally {
        if (isMounted) setModalLoading(false);
      }
    };

    loadDetails();
    return () => {
      isMounted = false;
    };
  }, [modalOpen, selectedProduct?._id]);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    if (!user) {
      setReviewState({ rating: 5, comment: '' });
      return;
    }

    const mine = reviews.find((review) => review.user === user.id);
    if (mine) {
      setReviewState({ rating: mine.rating, comment: mine.comment });
    } else {
      setReviewState({ rating: 5, comment: '' });
    }
  }, [reviews, user, modalOpen]);

  const categories = useMemo(() => {
    const set = new Set(items.map((p) => p.category));
    return Array.from(set).sort();
  }, [items]);

  const resetFilters = () => {
    setQ('');
    setCategory('');
    setSort('new');
  };

  const handleView = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
    setReviews([]);
    setReviewsRefreshing(false);
    setReviewError('');
    setReviewSuccess('');
    setReviewState({ rating: 5, comment: '' });
  };

  const handleReviewChange = (field, value) => {
    setReviewState((prev) => ({ ...prev, [field]: value }));
    setReviewSuccess('');
    if (reviewError) {
      setReviewError('');
    }
  };

  const refreshReviews = async () => {
    if (!selectedProduct) return;
    setReviewsRefreshing(true);
    try {
      const [productRes, reviewsRes] = await Promise.all([
        API.get(`/products/${selectedProduct._id}`),
        API.get(`/products/${selectedProduct._id}/reviews`),
      ]);

      const productData = productRes.data;
      const reviewPayload = reviewsRes.data || {};

      setSelectedProduct(productData);
      setItems((prev) =>
        prev.map((item) => (item._id === productData._id ? productData : item))
      );
      setReviews(reviewPayload.reviews || []);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to refresh reviews');
    } finally {
      setReviewsRefreshing(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!selectedProduct) return;

    setReviewSubmitting(true);
    setReviewSuccess('');
    setReviewError('');
    try {
      await API.post(`/products/${selectedProduct._id}/reviews`, {
        rating: Number(reviewState.rating),
        comment: reviewState.comment,
      });
      setReviewSuccess('Review saved');
      await refreshReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const ratingSummary = (product) => {
    const value = Number(product?.rating);
    const total = Number(product?.numReviews || 0);
    if (!Number.isFinite(value) || total === 0) {
      return 'No reviews yet';
    }
    return `${value.toFixed(1)} / 5 (${total} review${total !== 1 ? 's' : ''})`;
  };

  return (
    <div className="store-container">
      <div className="store-toolbar">
        <input
          placeholder="Search products..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
        <button className="btn secondary" type="button" onClick={resetFilters}>
          Reset
        </button>
      </div>

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading products...</p>
        </div>
      )}
      {error && (
        <div className="error-container">
          <h3>Error</h3>
          <p>{error}</p>
          <button className="btn outline" type="button" onClick={fetchProducts}>Retry</button>
        </div>
      )}

      {!loading && !error && (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p._id} product={p} onView={handleView} />
          ))}
          {items.length === 0 && (
            <div className="empty-products">
              <p>No products match your filters.</p>
              <button className="btn outline" type="button" onClick={resetFilters}>Clear filters</button>
            </div>
          )}
        </div>
      )}

      {modalOpen && selectedProduct && (
        <div className="product-modal-backdrop" onClick={closeModal}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <button className="product-modal-close" onClick={closeModal} aria-label="Close">
              &times;
            </button>

            {modalLoading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading product...</p>
              </div>
            ) : (
              <div className="product-modal-content">
                <div className="product-modal-details">
                  <img
                    src={resolveImage(selectedProduct.image)}
                    alt={selectedProduct.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallback !== '1') {
                        e.currentTarget.dataset.fallback = '1';
                        e.currentTarget.src = fallbackSvg;
                      }
                    }}
                  />
                  <div className="product-modal-meta">
                    <h3>{selectedProduct.name}</h3>
                    <p className="product-modal-price">${selectedProduct.price.toFixed(2)}</p>
                    <p className="muted-text">{ratingSummary(selectedProduct)}</p>
                    <p>{selectedProduct.description}</p>
                    <div className="product-modal-actions">
                      <button className="btn" onClick={() => add(selectedProduct, 1)}>
                        Add to Cart
                      </button>
                      <span className="product-stock">In stock: {selectedProduct.stock}</span>
                    </div>
                  </div>
                </div>

                <div className="product-reviews">
                  <div className="reviews-header">
                    <h4>Customer Reviews</h4>
                    {reviewsRefreshing && <span className="muted-text">Updating...</span>}
                  </div>
                  {reviewError && <p className="form-message error">{reviewError}</p>}
                  {reviewSuccess && <p className="form-message success">{reviewSuccess}</p>}

                  <div className="reviews-list">
                    {reviews.length === 0 && <p className="muted-text">No reviews yet.</p>}
                    {reviews.map((review) => (
                      <div className="review-item" key={review._id}>
                        <div className="review-meta">
                          <strong>{review.name}</strong>
                          <span>{Number(review.rating).toFixed(1)} / 5</span>
                        </div>
                        <p className="review-comment">{review.comment}</p>
                        <span className="review-date">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {token ? (
                    <form className="review-form" onSubmit={handleReviewSubmit}>
                      <label>
                        Rating
                        <select
                          value={reviewState.rating}
                          onChange={(e) => handleReviewChange('rating', Number(e.target.value))}
                          disabled={reviewSubmitting}
                        >
                          {[5, 4, 3, 2, 1].map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Comment
                        <textarea
                          value={reviewState.comment}
                          onChange={(e) => handleReviewChange('comment', e.target.value)}
                          placeholder="What did you think about this product?"
                          rows={4}
                          disabled={reviewSubmitting}
                        />
                      </label>
                      <button className="btn" type="submit" disabled={reviewSubmitting}>
                        {reviewSubmitting ? 'Saving...' : 'Submit Review'}
                      </button>
                    </form>
                  ) : (
                    <p className="muted-text">Log in to share your experience.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
