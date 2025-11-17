import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import AdminPanel from "../components/AdminPanel";
import { useCart } from "../context/CartContext";
import { withImageBase } from "../utils/image";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [topProducts, setTopProducts] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [recentOrder, setRecentOrder] = useState(null);
  const [supportStats, setSupportStats] = useState(null);
  const [supportError, setSupportError] = useState("");
  const navigate = useNavigate();
  const { totals, add } = useCart();
  const fallbackThumbSvg =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
        '<rect width="160" height="160" fill="#f2f4f8" rx="16" />' +
        '<path d="M48 104h64L96 80l-16 20-10-12-22 16z" fill="#cfd8e3" />' +
        '<circle cx="64" cy="60" r="12" fill="#d9e2ef" />' +
      '</svg>'
    );

  const resolveThumb = (url) => (url ? withImageBase(url) : fallbackThumbSvg);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [meRes, productsRes] = await Promise.all([
          API.get("/auth/me"),
          API.get("/products", { params: { limit: 4, sort: "rating" } }),
        ]);

        if (!isMounted) return;
        const currentUser = meRes.data.user || null;
        const normalizedUser = currentUser
          ? { ...currentUser, id: currentUser.id || currentUser._id }
          : null;
        setUser(normalizedUser);
        setTopProducts(productsRes.data.items || []);
        setSupportStats(null);
        setSupportError("");

        if (normalizedUser?.role === "admin") {
          try {
            const supportRes = await API.get("/support");
            if (!isMounted) return;
            const tickets = supportRes.data.tickets || [];
            const statusCounts = tickets.reduce((acc, ticket) => {
              acc[ticket.status] = (acc[ticket.status] || 0) + 1;
              return acc;
            }, {});
            setSupportStats({
              total: tickets.length,
              open: statusCounts.open || 0,
              inProgress: statusCounts.in_progress || 0,
              resolved: statusCounts.resolved || 0,
              closed: statusCounts.closed || 0,
            });
          } catch (supportErr) {
            if (!isMounted) return;
            setSupportError(supportErr.response?.data?.message || "Failed to load support status");
          }
        }

        try {
          const ordersRes = await API.get("/orders/mine");
          if (!isMounted) return;
          const orders = ordersRes.data || [];
          setOrderCount(orders.length);
          setRecentOrder(orders[0] || null);
        } catch (orderError) {
          if (orderError.response?.status === 401 && isMounted) {
            navigate("/login");
          }
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        navigate("/login");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const formatCurrency = (value) => `$${value.toFixed(2)}`;
  const categoryTags = Array.from(new Set(topProducts.map((p) => p.category))).slice(0, 4);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const summaryCards = [
    {
      key: "cart-items",
      label: "Items in cart",
      value: totals.count,
      helper: totals.count > 0 ? "Ready to check out" : "Cart is empty",
    },
    {
      key: "cart-total",
      label: "Cart total",
      value: formatCurrency(totals.total),
      helper: totals.count > 0 ? "Includes current selections" : "Add products to begin",
    },
    {
      key: "orders",
      label: "Orders placed",
      value: orderCount,
      helper: orderCount > 0 ? "Track your deliveries" : "No orders yet",
    },
  ];

  if (user?.role === "admin") {
    const supportValue = supportError ? "--" : supportStats ? supportStats.open : "...";
    const supportHelper = supportError
      ? supportError
      : supportStats
      ? `${supportStats.total} total tickets`
      : "Loading queue";
    summaryCards.push({
      key: "support",
      label: "Open tickets",
      value: supportValue,
      helper: supportHelper,
    });
  }

  return (
    <div className="dashboard-container store-dashboard">
      <main className="dashboard-main">
        <div className="welcome-section market-hero">
          <div className="market-hero-content">
            <h2>Welcome back{user ? `, ${user.name}` : ""}!</h2>
            <p>
              Stock up on fresh produce, essentials, and local favourites. Your neighbourhood market
              is just a click away.
            </p>
            <div className="hero-actions">
              <button className="btn" onClick={() => navigate("/products")}>
                Browse products
              </button>
              <button className="btn outline" onClick={() => navigate("/cart")}>
                View cart
              </button>
            </div>
          </div>
        </div>

        <div className="summary-grid">
          {summaryCards.map((card) => (
            <div key={card.key} className="summary-card">
              <span className="summary-label">{card.label}</span>
              <span className="summary-value">{card.value}</span>
              <span className="summary-helper">{card.helper}</span>
            </div>
          ))}
        </div>

        <div className="user-info-card">
          <h3>Account Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Name:</label>
              <span>{user?.name}</span>
            </div>
            <div className="info-item">
              <label>Email:</label>
              <span>{user?.email}</span>
            </div>
            <div className="info-item">
              <label>User ID:</label>
              <span className="user-id">{user?.id}</span>
            </div>
            <div className="info-item">
              <label>Role:</label>
              <span className={`role-badge ${user?.role || 'user'}`}>
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'}
              </span>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="quick-card">
            <h3>Your Basket</h3>
            <p>
              {totals.count > 0
                ? `You have ${totals.count} item${totals.count > 1 ? "s" : ""} ready to check out.`
                : "Your basket is empty. Add groceries to get started."}
            </p>
            <button
              className="btn secondary"
              onClick={() => navigate(totals.count > 0 ? "/cart" : "/products")}
            >
              {totals.count > 0 ? "Review cart" : "Shop groceries"}
            </button>
          </div>
          <div className="quick-card">
            <h3>Latest Order</h3>
            {recentOrder ? (
              <>
                <p>
                  {recentOrder.items.length} item{recentOrder.items.length > 1 ? "s" : ""} on the way.
                </p>
                <p className="quick-card-total">Total {formatCurrency(recentOrder.total)}</p>
                <button className="btn secondary" onClick={() => navigate("/orders")}>
                  Track orders
                </button>
              </>
            ) : (
              <>
                <p>Place your first order and we'll keep updates right here.</p>
                <button className="btn secondary" onClick={() => navigate("/products")}>Explore catalogue</button>
              </>
            )}
          </div>
          <div className="quick-card">
            <h3>Popular Categories</h3>
            {categoryTags.length ? (
              <div className="category-tags">
                {categoryTags.map((cat) => (
                  <span key={cat}>{cat}</span>
                ))}
              </div>
            ) : (
              <p>Fresh produce, dairy favourites, pantry staples and more.</p>
            )}
          </div>
          {user?.role === "admin" && (
            <div className="quick-card support-card">
              <h3>Support Inbox</h3>
              {supportError ? (
                <p className="form-message error">{supportError}</p>
              ) : supportStats ? (
                <>
                  <p>
                    {supportStats.open} open · {supportStats.inProgress} in progress · {supportStats.resolved} resolved
                  </p>
                  <p className="quick-card-total">{supportStats.total} total tickets</p>
                </>
              ) : (
                <p className="muted-text">Checking for new support tickets...</p>
              )}
              <button className="btn secondary" onClick={() => navigate("/support")}>
                Review requests
              </button>
            </div>
          )}
        </div>

        {topProducts.length > 0 && (
          <div className="top-products">
            <div className="top-products-header">
              <div>
                <h3>Top-rated picks</h3>
                <p>Customers love these weekly essentials.</p>
              </div>
              <button className="btn outline" onClick={() => navigate("/products")}>
                Browse more
              </button>
            </div>
            <div className="top-product-grid">
              {topProducts.map((product) => (
                <div key={product._id} className="mini-product-card">
                  <img
                    src={resolveThumb(product.image)}
                    alt={product.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallback !== '1') {
                        e.currentTarget.dataset.fallback = '1';
                        e.currentTarget.src = fallbackThumbSvg;
                      }
                    }}
                  />
                  <div>
                    <h4>{product.name}</h4>
                    <p>{formatCurrency(product.price)}</p>
                    <p className="mini-product-category">{product.category}</p>
                  </div>
                  <button className="btn small" onClick={() => add(product, 1)}>
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Admin Panel - Only show for admin users */}
        {user?.role === "admin" && <AdminPanel />}
      </main>
    </div>
  );
}

export default Dashboard;
