import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import API from '../api';
import { useNavigate } from 'react-router-dom';

function Checkout() {
  const { items, totals, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const placeOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/orders', { items });
      clear();
      navigate(`/orders?new=${res.data._id}`);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) return (
    <div className="cart-container">
      <h2 className="page-heading">Checkout</h2>
      <p>Your cart is empty.</p>
    </div>
  );

  return (
    <div className="checkout-container">
      <h2 className="page-heading">Checkout</h2>
      <div className="checkout-summary">
        <p>Items: {items.length}</p>
        <p className="total">Total: ${totals.total.toFixed(2)}</p>
        {error && <div className="message error">{error}</div>}
        <button className="btn" disabled={loading} onClick={placeOrder}>
          {loading ? 'Placing order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
}

export default Checkout;
