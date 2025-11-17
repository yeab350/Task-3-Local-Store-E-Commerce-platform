import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartIcon() {
  const { totals } = useCart();
  return (
    <Link to="/cart" className="cart-icon">
      🛒
      {totals.count > 0 && <span className="cart-badge">{totals.count}</span>}
    </Link>
  );
}

export default CartIcon;
