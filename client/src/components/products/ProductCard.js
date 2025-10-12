import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Plus, Minus, Truck } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useWishlist } from '../../contexts/WishlistContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedWeight, setSelectedWeight] = useState('1kg');
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  const isWishlisted = isInWishlist(product.id || product._id);

  const weightOptions = ['0.25kg', '0.5kg', '0.75kg', '1kg', '2kg'];
  
  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }
    
    const productWithWeight = {
      ...product,
      selectedWeight,
      name: `${product.name} (${selectedWeight})`
    };
    
    addToCart(productWithWeight, quantity);
    toast.success(`${product.name} (${selectedWeight}) added to cart!`);
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      return;
    }
    
    if (isWishlisted) {
      removeFromWishlist(product.id || product._id);
    } else {
      addToWishlist(product);
    }
  };

  const getDiscountedPrice = () => {
    const price = parseFloat(product.price) || 0;
    if (product.discount?.percentage > 0) {
      return price * (1 - product.discount.percentage / 100);
    }
    return price;
  };

  const getStockStatus = () => {
    const quantity = parseInt(product.stock?.quantity) || 0;
    const threshold = parseInt(product.stock?.threshold) || 5;
    
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= threshold) return 'low-stock';
    return 'in-stock';
  };

  const getFreshnessStatus = () => {
    if (!product.freshness?.expiryDate) return 'fresh';
    
    const now = new Date();
    const expiry = new Date(product.freshness.expiryDate);
    const daysUntilExpiry = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry <= 0) return 'expired';
    if (daysUntilExpiry <= 2) return 'expires-soon';
    if (daysUntilExpiry <= 5) return 'moderate';
    return 'fresh';
  };

  const stockStatus = getStockStatus();
  const freshnessStatus = getFreshnessStatus();
  const discountedPrice = getDiscountedPrice();
  const hasDiscount = product.discount?.percentage > 0;

  return (
    <div className="product-card group">
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Link to={`/products/${product._id || product.id}`}>
          <img
            src={product.images?.[0]?.url || '/placeholder-product.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {hasDiscount && (
            <span className="badge-discount text-xs font-bold px-2 py-1">
              {product.discount.percentage}% OFF
            </span>
          )}
          {product.farm?.organic && (
            <span className="badge-organic">
              ORGANIC
            </span>
          )}
          {product.seasonal && (
            <span className="badge-seasonal">
              SEASONAL
            </span>
          )}
          {product.bestSeller && (
            <span className="badge-bestseller">
              BESTSELLER
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all heart-animation focus-visible"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted 
                ? 'text-red-500 fill-red-500' 
                : 'text-gray-400 hover:text-red-400'
            }`}
          />
        </button>

        {/* Stock Status Overlay */}
        {stockStatus === 'out-of-stock' && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-sm font-bold text-sm">
              OUT OF STOCK
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Brand/Farm Info */}
        <div className="text-xs text-gray-500 mb-1">
          {product.farm?.name || 'FreshMart'}
        </div>

        {/* Product Name */}
        <Link to={`/products/${product._id || product.id}`}>
          <h3 className="font-medium text-gray-900 mb-2 hover:text-blue-600 transition-colors line-clamp-2 text-sm leading-tight">
            {product.name}
          </h3>
        </Link>

        {/* Rating & Reviews */}
        <div className="flex items-center mb-3">
          <div className="flex items-center bg-green-600 text-white px-2 py-1 rounded-sm text-xs">
            <span className="font-semibold">
              {(parseFloat(product.ratings?.average) || 4.0).toFixed(1)}
            </span>
            <Star className="h-3 w-3 fill-current ml-1" />
          </div>
          <span className="text-xs text-gray-500 ml-2">
            ({parseInt(product.ratings?.count) || 0})
          </span>
        </div>

        {/* Price Section */}
        <div className="mb-3">
          <div className="flex items-baseline space-x-2">
            <span className="price-current text-lg">
              ₹{(parseFloat(discountedPrice) || 0).toFixed(0)}
            </span>
            {hasDiscount && (
              <>
                <span className="price-original">
                  ₹{(parseFloat(product.price) || 0).toFixed(0)}
                </span>
                <span className="price-discount">
                  {product.discount.percentage}% off
                </span>
              </>
            )}
          </div>
          <div className="text-xs text-gray-500">
            per {product.unit || 'unit'}
          </div>
        </div>

        {/* Delivery Info */}
        <div className="delivery-info mb-3 text-xs">
          <div className="flex items-center">
            <Truck className="h-3 w-3 mr-1" />
            <span>Free delivery by tomorrow</span>
          </div>
        </div>

        {/* Freshness & Stock */}
        <div className="flex items-center justify-between mb-4 text-xs">
          <span
            className={`px-2 py-1 rounded-sm ${
              freshnessStatus === 'fresh'
                ? 'freshness-fresh'
                : freshnessStatus === 'moderate'
                ? 'freshness-moderate'
                : 'freshness-expires-soon'
            }`}
          >
            {freshnessStatus === 'fresh' && '🌿 Farm Fresh'}
            {freshnessStatus === 'moderate' && '⏰ Best Before 5 Days'}
            {freshnessStatus === 'expires-soon' && '⚡ Use Soon'}
          </span>
          
          <span
            className={`font-semibold ${
              stockStatus === 'in-stock'
                ? 'stock-in'
                : stockStatus === 'low-stock'
                ? 'stock-low'
                : 'stock-out'
            }`}
          >
            {stockStatus === 'low-stock' && `Only ${parseInt(product.stock?.quantity) || 0} left!`}
          </span>
        </div>

        {/* Add to Cart Section */}
        {stockStatus !== 'out-of-stock' && (
          <div className="space-y-3">
            {/* Weight Selector */}
            <div className="flex flex-wrap gap-1 justify-center">
              {weightOptions.map((weight, index) => (
                <button
                  key={`${weight}-${index}`}
                  onClick={() => setSelectedWeight(weight)}
                  className={`px-3 py-1 text-xs rounded-sm border transition-all ${
                    selectedWeight === weight
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-green-600'
                  }`}
                >
                  {weight}
                </button>
              ))}
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="btn-orange w-full py-2 text-sm font-bold rounded-sm flex items-center justify-center space-x-2 hover:shadow-md transition-all focus-visible"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>ADD TO CART</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
