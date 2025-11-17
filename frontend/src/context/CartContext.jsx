import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const add = (product, qty = 1) => {
    setItems((prev) => {
      const exists = prev.find((p) => p.product === product._id);
      if (exists) {
        return prev.map((p) => (p.product === product._id ? { ...p, qty: p.qty + qty } : p));
      }
      return [
        ...prev,
        { product: product._id, name: product.name, price: product.price, image: product.image, qty },
      ];
    });
  };

  const remove = (productId) => setItems((prev) => prev.filter((p) => p.product !== productId));
  const setQty = (productId, qty) => setItems((prev) => prev.map((p) => (p.product === productId ? { ...p, qty: Math.max(1, qty) } : p)));
  const clear = () => setItems([]);

  const totals = useMemo(() => {
    const count = items.reduce((acc, i) => acc + i.qty, 0);
    const total = items.reduce((acc, i) => acc + i.price * i.qty, 0);
    return { count, total };
  }, [items]);

  return (
    <CartContext.Provider value={{ items, add, remove, setQty, clear, totals }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
