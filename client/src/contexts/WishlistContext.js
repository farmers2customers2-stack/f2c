import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { wishlistAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

const initialState = {
  items: [],
  isLoading: false,
};

const wishlistReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_WISHLIST':
      return {
        ...state,
        items: action.payload || [],
        isLoading: false,
      };
    case 'ADD_ITEM':
      const exists = state.items.find(item => 
        (item.id || item._id) === (action.payload.id || action.payload._id)
      );
      if (exists) {
        return state;
      }
      return {
        ...state,
        items: [...state.items, action.payload],
      };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => 
          (item.id || item._id) !== action.payload
        ),
      };
    case 'CLEAR_WISHLIST':
      return {
        ...state,
        items: [],
      };
    default:
      return state;
  }
};

export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  // Load wishlist when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      loadWishlist();
    } else {
      dispatch({ type: 'CLEAR_WISHLIST' });
    }
  }, [isAuthenticated, user]);

  const loadWishlist = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await wishlistAPI.getWishlist();
      
      if (response.success) {
        dispatch({
          type: 'SET_WISHLIST',
          payload: response.data.wishlist.items || [],
        });
      }
    } catch (error) {
      console.error('Failed to load wishlist:', error);
      
      // More specific error handling
      if (error.response?.status === 401) {
        console.log('User not authenticated for wishlist access');
        dispatch({ type: 'CLEAR_WISHLIST' });
      } else if (error.response?.status === 404) {
        console.log('Wishlist endpoint not found - server may not be running properly');
        toast.error('Wishlist service unavailable');
      } else if (error.code === 'ECONNREFUSED') {
        console.log('Cannot connect to server');
        toast.error('Cannot connect to server. Please check if the server is running.');
      } else {
        console.log('Unknown wishlist error:', error.message);
      }
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addToWishlist = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      return { success: false };
    }

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await wishlistAPI.addToWishlist(product.id || product._id);
      
      if (response.success) {
        dispatch({
          type: 'SET_WISHLIST',
          payload: response.data.wishlist.items || [],
        });
        toast.success(`${product.name} added to wishlist`);
        return { success: true };
      } else {
        toast.error(response.message || 'Failed to add item to wishlist');
        return { success: false, message: response.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add item to wishlist';
      toast.error(message);
      return { success: false, message };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const removeFromWishlist = async (productId) => {
    if (!isAuthenticated) return;

    try {
      const response = await wishlistAPI.removeFromWishlist(productId);
      
      if (response.success) {
        dispatch({
          type: 'SET_WISHLIST',
          payload: response.data.wishlist.items || [],
        });
        toast.success('Removed from wishlist');
      } else {
        toast.error(response.message || 'Failed to remove item');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove item';
      toast.error(message);
    }
  };

  const isInWishlist = (productId) => {
    return state.items.some(item => 
      (item.product?.id || item.product?._id || item.productId) === productId
    );
  };

  const clearWishlist = async () => {
    if (!isAuthenticated) return;

    try {
      const response = await wishlistAPI.clearWishlist();
      
      if (response.success) {
        dispatch({ type: 'CLEAR_WISHLIST' });
        toast.success('Wishlist cleared');
      } else {
        toast.error(response.message || 'Failed to clear wishlist');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to clear wishlist';
      toast.error(message);
    }
  };

  const value = {
    items: state.items,
    isLoading: state.isLoading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    clearWishlist,
    totalItems: state.items.length,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

export default WishlistContext;
