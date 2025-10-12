import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, X, Plus, Minus, Trash2, CheckSquare, Square, Star, Package, TrendingUp, Award, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { items: wishlist, removeFromWishlist, isLoading, clearWishlist } = useWishlist();

  // Local state for enhanced UX
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [quantities, setQuantities] = useState({});
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [removingItems, setRemovingItems] = useState(new Set());

  // Initialize quantities when wishlist changes
  useEffect(() => {
    const initialQuantities = {};
    wishlist.forEach(item => {
      const product = item.product || item;
      const productId = product.id || product._id;
      initialQuantities[productId] = 1;
    });
    setQuantities(initialQuantities);
  }, [wishlist]);

  const handleAddToCart = async (product, quantity = 1) => {
    try {
      await addToCart(product, quantity);
      toast.success(`Added ${quantity} × ${product.name} to cart!`);
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity >= 1) {
      setQuantities(prev => ({
        ...prev,
        [productId]: newQuantity
      }));
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    // Add visual feedback
    setRemovingItems(prev => new Set([...prev, productId]));
    
    try {
      await removeFromWishlist(productId);
      setSelectedItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    } catch (error) {
      // Handle error if needed
      console.error('Failed to remove item:', error);
    } finally {
      // Remove from removing items after a delay for animation
      setTimeout(() => {
        setRemovingItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
      }, 300);
    }
  };

  const handleSelectItem = (productId) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedItems.size === wishlist.length) {
      setSelectedItems(new Set());
    } else {
      const allIds = new Set(wishlist.map(item => {
        const product = item.product || item;
        return product.id || product._id;
      }));
      setSelectedItems(allIds);
    }
  };

  const handleBulkAddToCart = async () => {
    try {
      for (const productId of selectedItems) {
        const item = wishlist.find(item => {
          const product = item.product || item;
          const id = product.id || product._id;
          return id === productId;
        });
        if (item) {
          const product = item.product || item;
          await addToCart(product, quantities[productId] || 1);
        }
      }
      toast.success(`Added ${selectedItems.size} items to cart!`);
      setSelectedItems(new Set());
      setIsSelectionMode(false);
    } catch (error) {
      toast.error('Failed to add items to cart');
    }
  };

  const handleBulkRemove = () => {
    selectedItems.forEach(productId => {
      removeFromWishlist(productId);
    });
    toast.success(`Removed ${selectedItems.size} items from wishlist`);
    setSelectedItems(new Set());
    setIsSelectionMode(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Enhanced Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 via-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
              <Heart className="w-8 h-8 text-white fill-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
            My Wishlist
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your favorite products saved for later. Add them to cart when you're ready to purchase!
          </p>
          
          {/* Enhanced Stats and Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between mt-8 gap-4">
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500" />
                <span className="font-medium">{wishlist.length} items saved</span>
              </div>
              {selectedItems.size > 0 && (
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">{selectedItems.size} selected</span>
                </div>
              )}
            </div>

            {wishlist.length > 0 && (
              <>
                <button
                  onClick={() => {
                    setIsSelectionMode(!isSelectionMode);
                    setSelectedItems(new Set());
                  }}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1 ${isSelectionMode
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {isSelectionMode ? 'Cancel Selection' : 'Select Items'}
                </button>

                {isSelectionMode && selectedItems.size > 0 && (
                  <>
                    <button
                      onClick={handleBulkAddToCart}
                      className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg transform hover:-translate-y-1 flex items-center gap-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add Selected ({selectedItems.size})
                    </button>
                    <button
                      onClick={handleBulkRemove}
                      className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg transform hover:-translate-y-1 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove ({selectedItems.size})
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>


        {/* Selection Mode Banner */}
        {isSelectionMode && wishlist.length > 0 && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl p-4 mb-6 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-2 hover:bg-white/20 px-3 py-2 rounded-lg transition-colors"
              >
                {selectedItems.size === wishlist.length ? (
                  <CheckSquare className="w-5 h-5" />
                ) : (
                  <Square className="w-5 h-5" />
                )}
                <span className="font-medium">
                  {selectedItems.size === wishlist.length ? 'Deselect All' : 'Select All'}
                </span>
              </button>
              <span className="font-medium">
                {selectedItems.size} of {wishlist.length} items selected
              </span>
            </div>
          </div>
        )}

        {/* Enhanced Empty State */}
        {wishlist.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-12 text-center border border-white/20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Heart className="w-12 h-12 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Your wishlist is empty
              </h2>
              <p className="text-gray-600 mb-8 text-lg">
                Looks like you haven't added anything to your wishlist yet. Start browsing and save your favorite products!
              </p>
              <Link
                to="/products"
                className="inline-flex items-center gap-3 bg-gradient-to-r from-red-500 via-pink-500 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-red-600 hover:via-pink-600 hover:to-purple-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-2 text-lg"
              >
                <ShoppingCart className="w-5 h-5" />
                Start Shopping
              </Link>
            </div>
          </div>
        ) : (
          /* Enhanced Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {wishlist.map((item, index) => {
              // Handle both direct product objects and nested product structures
              const product = item.product || item;
              const productId = product.id || product._id;
              
              return (
              <div
                key={productId}
                className={`group relative bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 border border-gray-100 overflow-hidden ${
                  selectedItems.has(productId) ? 'ring-2 ring-blue-500 bg-blue-50/50' : ''
                } ${
                  removingItems.has(productId) ? 'opacity-50 scale-95 pointer-events-none' : ''
                }`}
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeInUp 0.8s ease-out forwards'
                }}
              >
                {/* Product Image Section */}
                <div className="relative overflow-hidden">
                  <img
                    src={product.images?.[0]?.url || '/api/placeholder/400/400'}
                    alt={product.name}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />

                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.discount > 0 && (
                      <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                        {product.discount}% OFF
                      </span>
                    )}
                    {product.isOrganic && (
                      <span className="bg-gradient-to-r from-green-400 to-green-600 text-white px-2 py-1 rounded-full text-xs font-semibold shadow-lg flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Organic
                      </span>
                    )}
                    {product.isBestSeller && (
                      <span className="bg-gradient-to-r from-orange-400 to-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold shadow-lg flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        Best Seller
                      </span>
                    )}
                  </div>

                  {/* Selection checkbox in selection mode */}
                  {isSelectionMode && (
                    <button
                      onClick={() => handleSelectItem(productId)}
                      className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm border-2 border-gray-300 rounded-full flex items-center justify-center hover:border-blue-500 transition-all duration-200 shadow-lg"
                    >
                      {selectedItems.has(productId) && (
                        <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
                      )}
                    </button>
                  )}

                  {/* Remove button */}
                  <button
                    onClick={() => handleRemoveFromWishlist(productId)}
                    className="absolute bottom-3 right-3 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-red-50 hover:scale-110 transition-all duration-200 group opacity-0 group-hover:opacity-100"
                  >
                    <X className="w-4 h-4 text-gray-600 group-hover:text-red-500" />
                  </button>
                </div>

                {/* Product Info Section */}
                <div className="p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <Link 
                        to={`/products/${productId}`}
                        className="font-bold text-gray-900 line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer leading-tight"
                      >
                        {product.name}
                      </Link>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full ml-2 flex-shrink-0">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    {/* Product Details */}
                    <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                      {product.farm && (
                        <div className="flex items-center gap-1">
                          <Package className="w-3 h-3" />
                          <span>{product.farm.name}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        <span>{product.unit}</span>
                      </div>
                      {product.freshness && (
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>Fresh {Math.floor((new Date() - new Date(product.freshness.harvestedOn)) / (1000 * 60 * 60 * 24))} days</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Price and Unit */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        ₹{product.discountedPrice || product.price}
                      </span>
                      {product.discount > 0 && (
                        <span className="text-sm text-gray-500 line-through">
                          ₹{product.price}
                        </span>
                      )}
                      <span className="text-xs text-gray-500">per {product.unit}</span>
                    </div>
                    {product.discount > 0 && (
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                        {product.discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* Rating and Reviews */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < Math.floor(product.ratings?.average || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600 font-medium">
                        {product.ratings?.average?.toFixed(1) || '0.0'}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({product.ratings?.count || 0})
                      </span>
                    </div>
                  </div>

                  {/* Additional Product Information - Expandable */}
                  <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                    <div className="grid grid-cols-1 gap-2">
                      <div className="flex justify-between">
                        <span>Category:</span>
                        <span className="font-medium capitalize">{product.category}</span>
                      </div>
                      {product.subcategory && (
                        <div className="flex justify-between">
                          <span>Type:</span>
                          <span className="font-medium capitalize">{product.subcategory}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Shelf Life:</span>
                        <span className="font-medium">{product.freshness?.shelfLife || 'N/A'} days</span>
                      </div>
                      {product.farm?.location && (
                        <div className="flex justify-between">
                          <span>Origin:</span>
                          <span className="font-medium">{product.farm.location}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quantity Selector and Add to Cart */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(productId, (quantities[productId] || 1) - 1)}
                        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={(quantities[productId] || 1) <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-bold text-lg">
                        {quantities[productId] || 1}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(productId, (quantities[productId] || 1) + 1)}
                        className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        to={`/products/${productId}`}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg transition-colors duration-200 font-medium text-sm flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Details
                      </Link>
                      <button
                        onClick={() => handleAddToCart(product, quantities[productId] || 1)}
                        className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 font-medium flex items-center gap-2 text-sm shadow-md hover:shadow-lg transform hover:-translate-y-1"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}

        {/* Enhanced Bulk Actions Footer */}
        {isSelectionMode && selectedItems.size > 0 && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-lg border border-gray-200 rounded-2xl shadow-2xl p-6 flex items-center gap-6 z-50 min-w-96">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <CheckSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-gray-900 text-lg">
                  {selectedItems.size} items selected
                </span>
                <p className="text-sm text-gray-600">Ready to add to cart or remove</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleBulkAddToCart}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
              <button
                onClick={handleBulkRemove}
                className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
