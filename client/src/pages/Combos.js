import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Filter, X, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import { comboAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';

const Combos = () => {
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    sortBy: 'popular', // popular, price-low, price-high, newest
    minPrice: '',
    maxPrice: '',
  });

  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchCombos = async () => {
      try {
        setLoading(true);
        const response = await comboAPI.getAllCombos();
        if (response.success) {
          setCombos(response.data);
        } else {
          setError(response.message || 'Failed to load combos');
        }
      } catch (err) {
        console.error('Error fetching combos:', err);
        setError('Error loading combos');
      } finally {
        setLoading(false);
      }
    };

    fetchCombos();
  }, []);

  const handleAddToCart = async (combo) => {
    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      return;
    }

    try {
      // Add all items in the combo to cart
      for (const item of combo.items) {
        await addToCart({
          id: item.productId,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: item.quantity,
          unit: item.unit,
          isComboItem: true,
          comboId: combo.id,
          comboName: combo.name
        });
      }
      
      toast.success('Combo added to cart successfully!');
    } catch (err) {
      console.error('Error adding to cart:', err);
      toast.error('Failed to add combo to cart');
    }
  };

  const handleWishlistToggle = async (combo) => {
    if (!isAuthenticated) {
      toast.info('Please login to manage your wishlist');
      return;
    }

    try {
      const inWishlist = await isInWishlist(combo.id, 'combo');
      
      if (inWishlist) {
        await removeFromWishlist(combo.id, 'combo');
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist({
          id: combo.id,
          name: combo.name,
          price: combo.discountPrice || combo.price,
          image: combo.image,
          type: 'combo',
          originalPrice: combo.price
        });
        toast.success('Added to wishlist');
      }
      
      // Update the local state to reflect the change
      setCombos(prevCombos => 
        prevCombos.map(c => 
          c.id === combo.id 
            ? { ...c, isWishlisted: !inWishlist } 
            : c
        )
      );
    } catch (err) {
      console.error('Error updating wishlist:', err);
      toast.error('Failed to update wishlist');
    }
  };

  // Apply filters and search
  const filteredCombos = combos.filter(combo => {
    // Search filter
    const matchesSearch = combo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      combo.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Price filters
    const matchesMinPrice = !filters.minPrice || combo.price >= parseFloat(filters.minPrice);
    const matchesMaxPrice = !filters.maxPrice || combo.price <= parseFloat(filters.maxPrice);
    
    return matchesSearch && matchesMinPrice && matchesMaxPrice;
  });

  // Sort combos
  const sortedCombos = [...filteredCombos].sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-low':
        return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      case 'price-high':
        return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'popular':
      default:
        // You might want to add a popularity score to your combo model
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <div className="bg-green-600">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
            Special Combo Packs
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-xl text-green-100 sm:mt-4">
            Save more with our specially curated combo packs
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                placeholder="Search combos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Button (Mobile) */}
            <button
              type="button"
              className="md:hidden inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Hide Filters' : 'Filters'}
            </button>

            {/* Sort (Desktop) */}
            <div className="hidden md:flex items-center">
              <label htmlFor="sort" className="mr-2 text-sm font-medium text-gray-700">
                Sort by:
              </label>
              <select
                id="sort"
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              >
                <option value="popular">Most Popular</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {/* Filters Panel (Mobile) */}
          {showFilters && (
            <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-sm md:hidden">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Filters</h3>
                <button
                  type="button"
                  className="text-gray-400 hover:text-gray-500"
                  onClick={() => setShowFilters(false)}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="sort-mobile" className="block text-sm font-medium text-gray-700 mb-1">
                    Sort by
                  </label>
                  <select
                    id="sort-mobile"
                    className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                    value={filters.sortBy}
                    onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  >
                    <option value="popular">Most Popular</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="min-price" className="block text-sm font-medium text-gray-700 mb-1">
                      Min Price (₹)
                    </label>
                    <input
                      type="number"
                      id="min-price"
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="max-price" className="block text-sm font-medium text-gray-700 mb-1">
                      Max Price (₹)
                    </label>
                    <input
                      type="number"
                      id="max-price"
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    />
                  </div>
                </div>
                
                <button
                  type="button"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  onClick={() => setShowFilters(false)}
                >
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-sm text-gray-500">
            Showing <span className="font-medium">{filteredCombos.length}</span> combos
            {searchQuery && ` for "${searchQuery}"`}
          </p>
        </div>

        {/* Combo Grid */}
        {sortedCombos.length > 0 ? (
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
            {sortedCombos.map((combo) => (
              <div key={combo.id} className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
                {/* Wishlist Button */}
                <button
                  type="button"
                  className="absolute top-3 right-3 z-10 p-1.5 bg-white rounded-full shadow-md hover:bg-gray-100 focus:outline-none"
                  onClick={() => handleWishlistToggle(combo)}
                  aria-label={combo.isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart 
                    className={`h-5 w-5 ${combo.isWishlisted ? 'text-red-500 fill-current' : 'text-gray-400 hover:text-red-500'}`} 
                  />
                </button>

                {/* Discount Badge */}
                {combo.discountPrice && (
                  <div className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    {Math.round((1 - combo.discountPrice / combo.price) * 100)}% OFF
                  </div>
                )}

                {/* Combo Image */}
                <div className="w-full aspect-w-1 aspect-h-1 bg-gray-200 overflow-hidden">
                  <Link to={`/combos/${combo.id}`} className="block h-full">
                    {combo.image ? (
                      <img
                        src={combo.image}
                        alt={combo.name}
                        className="w-full h-full object-cover object-center group-hover:opacity-90 transition-opacity"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <span className="text-gray-400">No image available</span>
                      </div>
                    )}
                  </Link>
                </div>

                {/* Combo Info */}
                <div className="p-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">
                    <Link to={`/combos/${combo.id}`} className="hover:text-green-600">
                      {combo.name}
                    </Link>
                  </h3>
                  
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                    {combo.description || 'A specially curated selection of fresh items.'}
                  </p>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div>
                      {combo.discountPrice ? (
                        <div>
                          <span className="text-lg font-bold text-gray-900">₹{combo.discountPrice.toFixed(2)}</span>
                          <span className="ml-1 text-sm text-gray-500 line-through">₹{combo.price.toFixed(2)}</span>
                        </div>
                      ) : (
                        <span className="text-lg font-bold text-gray-900">₹{combo.price.toFixed(2)}</span>
                      )}
                      <p className="text-xs text-gray-500">
                        {combo.items.length} items • Saves ₹{(combo.price - (combo.discountPrice || combo.price)).toFixed(2)}
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => handleAddToCart(combo)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No combos found</h3>
            <p className="mt-1 text-sm text-gray-500">
              We couldn't find any combos matching your search. Try adjusting your filters.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilters({
                    sortBy: 'popular',
                    minPrice: '',
                    maxPrice: '',
                  });
                }}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Combos;
