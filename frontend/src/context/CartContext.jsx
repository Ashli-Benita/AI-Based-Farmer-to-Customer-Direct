import { useEffect, useState } from 'react';
import { CartContext } from './cartStore';

const CART_STORAGE_KEY = 'farmlink_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = (product, qty = 1) => {
    const safeQty = Math.max(0.5, Number(qty) || 1);
    setItems((prev) => {
      const existing = prev.find((it) => it.productId === product.id);
      const maxStock = Number(product.quantity) || safeQty;
      if (existing) {
        return prev.map((it) =>
          it.productId === product.id
            ? { ...it, quantity: Math.min(maxStock, it.quantity + safeQty) }
            : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          nameEn: product.nameEn,
          nameTa: product.nameTa,
          unit: product.unit,
          unitPrice: Number(product.expectedPricePerUnit),
          maxAvailable: maxStock,
          farmerName: product.farmerName,
          district: product.locationDistrict,
          quantity: Math.min(maxStock, safeQty),
        },
      ];
    });
  };

  const updateQty = (productId, qty) => {
    const num = Number(qty);
    if (!Number.isFinite(num) || num <= 0) {
      setItems((prev) => prev.filter((it) => it.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.productId === productId
          ? { ...it, quantity: Math.min(it.maxAvailable || num, num) }
          : it
      )
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((it) => it.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const itemCount = items.length;
  const totalAmount = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalAmount,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
