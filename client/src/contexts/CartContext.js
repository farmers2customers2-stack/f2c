import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

const initialState = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
  isLoading: false,
  isOpen: false,
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_CART':
      return {
        ...state,
        items: action.payload.items || [],
        totalItems: action.payload.totalItems || 0,
        totalAmount: action.payload.totalAmount || 0,
        isLoading: false,
      };
    case 'ADD_ITEM':
      const existingItemIndex = state.items.findIndex(
        item => (item.product.id || item.product._id) === (action.payload.product.id || action.payload.product._id)
      );
      
      if (existingItemIndex >= 0) {
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex].quantity += action.payload.quantity;
        return {
          ...state,
          items: updatedItems,
        };
      } else {
        return {
          ...state,
          items: [...state.items, action.payload],
        };
      }
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          (item.product.id || item.product._id) === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        ).filter(item => item.quantity > 0),
      };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => (item.product.id || item.product._id) !== action.payload),
      };
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        totalItems: 0,
        totalAmount: 0,
      };
    case 'TOGGLE_CART':
      return {
        ...state,
        isOpen: !state.isOpen,
      };
    case 'CLOSE_CART':
      return {
        ...state,
        isOpen: false,
      };
    case 'OPEN_CART':
      return {
        ...state,
        isOpen: true,
      };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  // Load cart when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadCart();
    } else {
      dispatch({ type: 'CLEAR_CART' });
    }
  }, [isAuthenticated, user]);

  const loadCart = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await cartAPI.getCart();
      
      if (response.success) {
        dispatch({
          type: 'SET_CART',
          payload: response.data.cart,
        });
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return { success: false };
    }

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await cartAPI.addToCart(product.id || product._id, quantity);
      
      if (response.success) {
        dispatch({
          type: 'SET_CART',
          payload: response.data.cart,
        });
        toast.success(`${product.name} added to cart`);
        return { success: true };
      } else {
        toast.error(response.message || 'Failed to add item to cart');
        return { success: false, message: response.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add item to cart';
      toast.error(message);
      return { success: false, message };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!isAuthenticated) return;

    try {
      console.log('CartContext: Updating quantity', { productId, quantity });
      const response = await cartAPI.updateQuantity(productId, quantity);
      console.log('CartContext: Update response', response);
      
      if (response.success) {
        dispatch({
          type: 'SET_CART',
          payload: response.data.cart,
        });
        
        if (quantity === 0) {
          toast.success('Item removed from cart');
        } else {
          toast.success('Quantity updated');
        }
      } else {
        console.error('CartContext: Update failed', response);
        toast.error(response.message || 'Failed to update cart');
      }
    } catch (error) {
      console.error('CartContext: Update error', error);
      const message = error.response?.data?.message || 'Failed to update cart';
      toast.error(message);
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) return;

    try {
      const response = await cartAPI.removeFromCart(productId);
      
      if (response.success) {
        dispatch({
          type: 'SET_CART',
          payload: response.data.cart,
        });
        toast.success('Item removed from cart');
      } else {
        toast.error(response.message || 'Failed to remove item');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove item';
      toast.error(message);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) return;

    try {
      const response = await cartAPI.clearCart();
      
      if (response.success) {
        dispatch({ type: 'CLEAR_CART' });
        toast.success('Cart cleared');
      } else {
        toast.error(response.message || 'Failed to clear cart');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to clear cart';
      toast.error(message);
    }
  };

  const toggleCart = () => {
    dispatch({ type: 'TOGGLE_CART' });
  };

  const openCart = () => {
    // Check if device is mobile (screen width < 768px)
    const isMobile = window.innerWidth < 768;
    
    if (isMobile) {
      // On mobile, navigate to cart page instead of opening slide menu
      window.location.href = '/cart';
    } else {
      // On desktop, open cart slide menu
      dispatch({ type: 'OPEN_CART' });
    }
  };

  const closeCart = () => {
    dispatch({ type: 'CLOSE_CART' });
  };

  const getItemQuantity = (productId) => {
    const item = state.items.find(item => (item.product.id || item.product._id) === productId);
    return item ? item.quantity : 0;
  };

  const isInCart = (productId) => {
    return state.items.some(item => (item.product.id || item.product._id) === productId);
  };

  const value = {
    ...state,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleCart,
    openCart,
    closeCart,
    getItemQuantity,
    isInCart,
    loadCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
