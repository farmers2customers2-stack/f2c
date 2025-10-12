import React from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

const CartDrawer = () => {
  const {
    isOpen,
    closeCart,
    items,
    totalAmount,
    totalItems,
    updateQuantity,
    removeFromCart,
    isLoading
  } = useCart();

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 0) return;
    updateQuantity(productId, newQuantity);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black bg-opacity-50 z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-eco-gradient text-white">
              <h2 className="text-lg font-semibold">
                Shopping Cart ({totalItems} items)
              </h2>
              <button
                onClick={closeCart}
                className="p-2 hover:bg-green-700 rounded-full"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <ShoppingBag className="h-16 w-16 mb-4" />
                  <p className="text-lg font-medium mb-2">Your cart is empty</p>
                  <p className="text-sm text-center">
                    Add some fresh products to get started!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.product._id} className="flex items-center space-x-3 bg-white border border-gray-100 p-3 rounded-lg card-hover">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <img
                          src={item.product.images?.[0]?.url || '/placeholder-product.jpg'}
                          alt={item.product.name}
                          className="h-16 w-16 object-cover rounded-lg"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {formatPrice(item.price)} per {item.product.unit}
                        </p>
                        
                        {/* Farm info */}
                        {item.product.farm && (
                          <p className="text-xs text-green-600">
                            🚜 {item.product.farm.name}
                          </p>
                        )}

                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2 mt-2">
                          <button
                            onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                            className="p-1 hover:bg-gray-200 rounded"
                            aria-label="Decrease quantity"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                            className="p-1 hover:bg-gray-200 rounded"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Price and Remove */}
                      <div className="flex flex-col items-end space-y-2">
                        <p className="text-sm font-semibold">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                        <button
                          onClick={() => removeFromCart(item.product._id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t p-4 space-y-4">
                {/* Delivery Info */}
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span>Subtotal:</span>
                    <span className="font-medium">{formatPrice(totalAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span>Delivery:</span>
                    <span className="text-green-600">
                      {totalAmount >= 500 ? 'FREE' : formatPrice(50)}
                    </span>
                  </div>
                  {totalAmount < 500 && (
                    <p className="text-xs text-gray-600 mt-2">
                      Add {formatPrice(500 - totalAmount)} more for free delivery
                    </p>
                  )}
                </div>

                {/* Total */}
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>{formatPrice(totalAmount + (totalAmount >= 500 ? 0 : 50))}</span>
                </div>

                {/* Checkout Button */}
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="w-full btn-eco py-3 rounded-sm font-medium transition-colors flex items-center justify-center"
                >
                  Proceed to Checkout
                </Link>

                {/* View Cart Link */}
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="w-full text-center text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  View Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
