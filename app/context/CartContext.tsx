import React, { createContext, useContext, useState } from "react";

export type Product = {
  id: string;
  nombre: string;
  precio: number;
  imagen: string;
  stock: number;
  categoria: string;
};

type CartItem = Product & { cantidad: number };

type CartContextType = {
  carrito: CartItem[];
  addToCart: (product: Product) => void;
  decreaseFromCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [carrito, setCarrito] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCarrito((prev) => {
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx].cantidad += 1;
        return updated;
      }
      return [...prev, { ...product, cantidad: 1 }];
    });
  };

  const decreaseFromCart = (id: string) => {
    setCarrito((prev) =>
      prev
        .map((p) =>
          p.id === id ? { ...p, cantidad: p.cantidad - 1 } : p
        )
        .filter((p) => p.cantidad > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCarrito((prev) => prev.filter((p) => p.id !== id));
  };

  const clearCart = () => setCarrito([]);

  return (
    <CartContext.Provider
      value={{ carrito, addToCart, decreaseFromCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
};
