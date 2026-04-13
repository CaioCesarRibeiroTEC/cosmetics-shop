import { createContext, useContext, useState, type ReactNode, useEffect } from "react";
import { useAuth } from "./AuthContext";

// Interface Product sincronizada com as propriedades usadas na Home e Catálogo
interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  description?: string; 
  brand?: string;
  category?: string;
  cod?: string;        
  modalImageUrl?: string; 
}

export interface CartItem extends Product {
  quantity: number;
}

interface CartContextData {
  cart: CartItem[];
  addToCart: (product: Product, quantityToAdd?: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  total: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext<CartContextData>({} as CartContextData);

export function CartProvider({ children }: { children: ReactNode }) {
  
  // BLINDAGEM: Garante que o cart será SEMPRE um Array, não importa a sujidade do localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem("@Charmelle:cart");
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        // Se o que estava guardado for um Array, usa. Se for null/undefined/objeto, devolve [] vazio.
        return Array.isArray(parsed) ? parsed : []; 
      } catch {
        return [];
      }
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const { userData } = useAuth(); 

  useEffect(() => {
    localStorage.setItem("@Charmelle:cart", JSON.stringify(cart));
  }, [cart]);

  function addToCart(product: Product, quantityToAdd?: number) {
    const defaultQty = userData?.role === 'retailer' ? 3 : 1;     
    const finalQuantity = quantityToAdd || defaultQty;

    setCart(currentCart => {
      const productExists = currentCart.find(item => item.id === product.id);

      if (productExists) {
        return currentCart.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + finalQuantity }
            : item
        );
      } else {
        return [...currentCart, { ...product, quantity: finalQuantity }];
      }
    });
    setIsCartOpen(true); 
  }

  function removeFromCart(productId: string) {
    setCart(prev => prev.filter(item => item.id !== productId));
  }

  function clearCart() {
    setCart([]);
    localStorage.removeItem("@Charmelle:cart");
  }

  function openCart() { setIsCartOpen(true); }
  function closeCart() { setIsCartOpen(false); }

  // Como o cart agora é sempre um Array garantido, o reduce nunca mais vai quebrar o site
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ 
      cart, addToCart, removeFromCart, clearCart, total, 
      isCartOpen, openCart, closeCart 
    }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context || Object.keys(context).length === 0) {
    throw new Error("useCart deve ser usado dentro de um CartProvider");
  }
  return context;
};