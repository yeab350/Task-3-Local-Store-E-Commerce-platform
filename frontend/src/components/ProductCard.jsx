import React from 'react';
import { useCart } from '../context/CartContext';
import { withImageBase } from '../utils/image';

function ProductCard({ product, onView }) {
  const { add } = useCart();
  const ratingValue = Number(product.rating);
  const hasReviews = Number(product.numReviews || 0) > 0 && Number.isFinite(ratingValue);
  const ratingSummary = hasReviews
    ? `${ratingValue.toFixed(1)} / 5 (${product.numReviews} review${product.numReviews !== 1 ? 's' : ''})`
    : 'No reviews yet';
  const safeDescription = product.description || 'No description provided yet.';
  const descriptionPreview = safeDescription.length > 80
    ? `${safeDescription.slice(0, 80)}...`
    : safeDescription;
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

  return (
    <div className="product-card">
      <div className="product-image" onClick={() => onView?.(product)}>
        <img
          src={product.image ? withImageBase(product.image) : fallbackSvg}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.dataset.fallback !== '1') {
              e.currentTarget.dataset.fallback = '1';
              e.currentTarget.src = fallbackSvg;
            }
          }}
        />
      </div>
      <div className="product-info">
        <h4 title={product.name}>{product.name}</h4>
        <p className="product-price">${product.price.toFixed(2)}</p>
        <p className="product-rating">{ratingSummary}</p>
        <p className="product-desc">{descriptionPreview}</p>
        <div className="product-actions">
          <button className="btn" onClick={() => add(product, 1)}>Add to Cart</button>
          {onView && (
            <button className="btn secondary" onClick={() => onView(product)}>View</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
