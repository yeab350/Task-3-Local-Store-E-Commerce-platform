import React from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { withImageBase } from '../utils/image';

function Cart() {
  const { items, totals, setQty, remove } = useCart();
  const navigate = useNavigate();
  const fallbackSvg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100" viewBox="0 0 160 100">` +
        `<rect width="160" height="100" rx="12" fill="#f2f4f8"/>` +
        `<path d="M32 72h96L104 48 88 64 74 46 32 72z" fill="#cfd8e3"/>` +
        `<circle cx="60" cy="34" r="10" fill="#d9e2ef"/>` +
      `</svg>`
    );
  const resolveImage = (url) => (url ? withImageBase(url) : fallbackSvg);

  return (
    <div className="cart-container">
      <h2 className="page-heading">Shopping Cart</h2>
      {items.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link to="/products" className="btn">Browse products</Link>
        </div>
      ) : (
        <div className="cart-grid">
          <div className="cart-items">
            {items.map((it) => (
              <div key={it.product} className="cart-item">
                <img
                  src={resolveImage(it.image)}
                  alt={it.name}
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.dataset.fallback !== '1') {
                      e.currentTarget.dataset.fallback = '1';
                      e.currentTarget.src = fallbackSvg;
                    }
                  }}
                />
                <div className="cart-item-info">
                  <h4>{it.name}</h4>
                  <p>${it.price.toFixed(2)}</p>
                  <div className="qty-row">
                    <label>Qty</label>
                    <input type="number" min="1" value={it.qty} onChange={(e) => setQty(it.product, Number(e.target.value))} />
                    <button className="link" onClick={() => remove(it.product)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <p>Items: {totals.count}</p>
            <p className="total">Total: ${totals.total.toFixed(2)}</p>
            <button className="btn" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;
