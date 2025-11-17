import React, { useEffect, useState } from 'react';
import API from '../api';
import { withImageBase } from '../utils/image';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => {
    const load = async () => {
      try {
        const res = await API.get('/orders/mine');
        setOrders(res.data);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="loading-container"><div className="loading-spinner"></div><p>Loading orders...</p></div>;
  if (error) return <div className="error-container"><h3>Error</h3><p>{error}</p></div>;

  return (
    <div className="orders-container">
      <h2 className="page-heading">My Orders</h2>
      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <div className="orders-list">
          {orders.map((o) => (
            <div key={o._id} className="order-card">
              <div className="order-header">
                <span>Order #{o._id.slice(-6)}</span>
                <span className={`status ${o.status}`}>{o.status}</span>
              </div>
              <div className="order-items">
                {o.items.map((it, idx) => (
                  <div key={idx} className="order-item">
                    <img
                      src={resolveImage(it.image)}
                      alt={it.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        if (e.currentTarget.dataset.fallback !== '1') {
                          e.currentTarget.dataset.fallback = '1';
                          e.currentTarget.src = fallbackSvg;
                        }
                      }}
                    />
                    <div>
                      <p>{it.name}</p>
                      <small>{it.qty} × ${it.price.toFixed(2)}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="order-footer">Total: ${o.total.toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
