import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, Bell, ShoppingBag, Mic, Heart, Sparkles, Tag, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { productsAPI } from '../../services/api';
import '../../styles/animations.css';

const Header = () => {
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchInputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const { isAuthenticated, user, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const { totalItems: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const userMenuRef = useRef(null);

  // Load search history on component mount
  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    setSearchHistory(savedHistory);
  }, []);

  // Close user menu and suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target) && 
          searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowSuggestions(false);
        setIsSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search suggestions
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim() && searchQuery.length > 2) {
        fetchSearchSuggestions(searchQuery.trim());
      } else {
        setSearchSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Advanced fuzzy matching function
  const fuzzyMatch = (text, query) => {
    const textLower = text.toLowerCase();
    const queryLower = query.toLowerCase();
    
    // Exact match gets highest score
    if (textLower.includes(queryLower)) return 100;
    
    // Calculate Levenshtein distance for fuzzy matching
    const matrix = [];
    for (let i = 0; i <= textLower.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= queryLower.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= textLower.length; i++) {
      for (let j = 1; j <= queryLower.length; j++) {
        if (textLower.charAt(i - 1) === queryLower.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    const distance = matrix[textLower.length][queryLower.length];
    const maxLength = Math.max(textLower.length, queryLower.length);
    return Math.max(0, 100 - (distance / maxLength) * 100);
  };

  const fetchSearchSuggestions = async (query) => {
    setIsLoading(true);
    try {
      // Enhanced synonym mapping
      const synonyms = {
        'ladyfinger': 'okra',
        'brinjal': 'eggplant',
        'chili': 'green chili',
        'chilli': 'green chili',
        'capsicum': 'bell pepper',
        'tomato': 'tomatoes',
        'potato': 'potatoes',
        'onion': 'onions',
        'carrot': 'carrots',
        'beans': 'green beans',
        'peas': 'green peas',
        'cauliflower': 'gobi',
        'cabbage': 'patta gobi',
        'spinach': 'palak',
        'coriander': 'dhania',
        'mint': 'pudina',
        'bhindi': 'okra',
        'aloo': 'potato',
        'pyaz': 'onion',
        'gajar': 'carrot',
        'tamatar': 'tomato'
      };
      
      // Expand query with synonyms
      const expandedQueries = [query, synonyms[query.toLowerCase()]].filter(Boolean);
      
      let suggestions = [];
      
      // Try to fetch from API with multiple query variations
      for (const searchQuery of expandedQueries) {
        try {
          const response = await productsAPI.searchProducts(searchQuery, { limit: 8 });
          if (response.success && response.data && response.data.length > 0) {
            suggestions = [...suggestions, ...response.data];
            break; // Stop if we got results
          }
        } catch (apiError) {
          console.log('API search failed for:', searchQuery);
        }
      }
      
      // Remove duplicates and limit
      suggestions = suggestions
        .filter((item, index, self) => 
          index === self.findIndex(t => t.id === item.id)
        )
        .slice(0, 4);
      
      // Get fuzzy matched history
      const matchingHistory = searchHistory
        .map(item => ({ text: item, score: fuzzyMatch(item, query) }))
        .filter(item => item.score > 30) // Only include reasonably good matches
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(item => ({ name: item.text, isHistory: true, score: item.score }));
      
      // Enhanced fallback suggestions with categories and common items
      const fallbackSuggestions = [
        'Fresh Vegetables', 'Organic Fruits', 'Dairy Products', 
        'Grains & Cereals', 'Spices & Condiments', 'Green Vegetables',
        'Seasonal Fruits', 'Leafy Greens', 'Root Vegetables', 'Citrus Fruits',
        'Exotic Vegetables', 'Herbs & Seasonings', 'Fresh Milk', 'Organic Eggs',
        'Tomatoes', 'Onions', 'Potatoes', 'Carrots', 'Spinach', 'Bananas',
        'Apples', 'Mangoes', 'Oranges', 'Cucumbers', 'Bell Peppers'
      ];
      
      // Apply fuzzy matching to fallback suggestions
      const fuzzyFallback = fallbackSuggestions
        .map(item => ({ text: item, score: fuzzyMatch(item, query) }))
        .filter(item => item.score > 25)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(item => ({ name: item.text, isHistory: false, isFallback: true, score: item.score }));
      
      // Combine all suggestions with priority: API results > History > Fallback
      const allSuggestions = [
        ...suggestions.map(item => ({ ...item, isHistory: false, score: 100 })),
        ...matchingHistory,
        ...fuzzyFallback
      ].slice(0, 6);
      
      setSearchSuggestions(allSuggestions);
      setShowSuggestions(allSuggestions.length > 0);
      
    } catch (error) {
      console.error('Search suggestions error:', error);
      
      // Enhanced fallback with fuzzy matching
      const basicSuggestions = [
        'Fresh Vegetables', 'Organic Fruits', 'Dairy Products', 
        'Green Vegetables', 'Seasonal Fruits', 'Leafy Greens'
      ];
      
      const fuzzyMatches = basicSuggestions
        .map(item => ({ text: item, score: fuzzyMatch(item, query) }))
        .filter(item => item.score > 20)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map(item => ({ name: item.text, isHistory: false, isFallback: true }));
      
      setSearchSuggestions(fuzzyMatches);
      setShowSuggestions(fuzzyMatches.length > 0);
    } finally {
      setIsLoading(false);
    }
  };

  const saveToSearchHistory = (query) => {
    const currentHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    const newHistory = [query, ...currentHistory.filter(item => item !== query)].slice(0, 10);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    setSearchHistory(newHistory);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      saveToSearchHistory(searchQuery.trim());
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
      setIsSearchFocused(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    const searchTerm = suggestion.name || suggestion.text;
    setSearchQuery(searchTerm);
    saveToSearchHistory(searchTerm);
    navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
    setShowSuggestions(false);
    setIsSearchFocused(false);
    // Clear the input focus to prevent issues
    if (searchInputRef.current) {
      searchInputRef.current.blur();
    }
  };

  const clearSearchHistory = () => {
    localStorage.removeItem('searchHistory');
    setSearchHistory([]);
    setSearchSuggestions([]);
  };

  const handleInputFocus = () => {
    setIsSearchFocused(true);
    if (searchQuery.length === 0 && searchHistory.length > 0) {
      // Show recent searches when focused with empty query
      const recentSuggestions = searchHistory.slice(0, 5).map(item => ({
        name: item,
        isHistory: true,
        isRecent: true
      }));
      setSearchSuggestions(recentSuggestions);
      setShowSuggestions(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      setIsSearchFocused(false);
      setShowSuggestions(false);
    }, 200);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      setIsSearchFocused(false);
      searchInputRef.current?.blur();
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="bg-gradient-to-r from-green-50 to-blue-50 border-b border-gray-200 sticky top-0 z-50">

      {/* Main Header */}
      <div className="bg-white/90">
        <div className="container mx-auto px-2 sm:px-4 lg:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-18">
            {/* Left: Hamburger + Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700" />
              </button>
              <Link to="/" className="flex items-center space-x-2 sm:space-x-3">
                <div className="relative">
                  <img 
                    src="/vurksha_logo.jpeg" 
                    alt="vurksha Logo" 
                    className="h-12 w-12 sm:h-20 sm:w-20 lg:h-20 lg:w-20 object-contain"
                  />
                </div>
                <div className="hidden sm:flex flex-col">
                  <span className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 leading-tight">vurksha</span>
                  <span className="text-xs text-gray-500 leading-none -mt-1">for benefits not for profits</span>
                </div>
              </Link>
            </div>
            
            {/* Center: Search */}
            <div className="hidden md:flex flex-1 max-w-2xl lg:max-w-3xl mx-3 sm:mx-4 lg:mx-6">
              <form onSubmit={handleSearch} className="w-full relative">
                <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden focus-within:border-green-500 shadow-sm">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search for fresh vegetables, fruits, dairy..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    onKeyDown={handleKeyDown}
                    className="flex-1 px-3 sm:px-4 py-2 bg-transparent focus:outline-none text-sm sm:text-base text-gray-800 placeholder-gray-500"
                  />
                  <button type="button" className="px-2 sm:px-3 text-gray-500 hover:text-gray-700 hidden lg:block" aria-label="Voice search">
                    <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-3 sm:px-5 py-2 hover:bg-green-700 transition-colors"
                    aria-label="Search"
                  >
                    <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </div>
                
                {/* Enhanced Search Suggestions Dropdown */}
                {showSuggestions && (
                  <div ref={suggestionsRef} className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-xl z-50 mt-1 max-h-96 overflow-y-auto">
                    {isLoading && (
                      <div className="px-4 py-3 text-center">
                        <div className="inline-flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500 mr-2"></div>
                          <span className="text-sm text-gray-500">Searching...</span>
                        </div>
                      </div>
                    )}
                    
                    {!isLoading && searchSuggestions.length > 0 && (
                      <div className="py-2">
                        {/* Recent searches header */}
                        {searchSuggestions.some(s => s.isHistory || s.isRecent) && (
                          <div className="px-4 py-1 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Recent Searches</span>
                              {searchHistory.length > 0 && (
                                <button
                                  onClick={clearSearchHistory}
                                  className="text-xs text-red-500 hover:text-red-700 transition-colors"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {searchSuggestions.map((suggestion, index) => (
                          <button
                            key={`${suggestion.id || suggestion.name || suggestion.text}-${index}`}
                            type="button"
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center group"
                          >
                            <div className="flex items-center flex-1 min-w-0">
                              {/* Icon based on suggestion type */}
                              {suggestion.isHistory || suggestion.isRecent ? (
                                <div className="flex-shrink-0 w-4 h-4 mr-3 text-gray-400">
                                  <svg viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              ) : suggestion.isFallback ? (
                                <Tag className="flex-shrink-0 h-4 w-4 text-gray-400 mr-3" />
                              ) : (
                                <Search className="flex-shrink-0 h-4 w-4 text-gray-400 mr-3" />
                              )}
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center">
                                  <span className="text-gray-700 truncate">
                                    {suggestion.name || suggestion.text}
                                  </span>
                                  {suggestion.price && (
                                    <span className="ml-2 text-sm text-green-600 font-medium">
                                      ₹{suggestion.price}
                                    </span>
                                  )}
                                </div>
                                {suggestion.category && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    in {suggestion.category}
                                  </div>
                                )}
                              </div>
                              
                              {/* Labels */}
                              <div className="flex items-center ml-2">
                                {suggestion.isHistory && (
                                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                    Recent
                                  </span>
                                )}
                                {suggestion.isFallback && (
                                  <span className="text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded-full">
                                    Category
                                  </span>
                                )}
                                {suggestion.score && suggestion.score < 80 && (
                                  <span className="text-xs text-orange-500 bg-orange-50 px-2 py-1 rounded-full ml-1">
                                    Similar
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                        
                        {/* Show more results link */}
                        {searchQuery.trim() && (
                          <div className="border-t border-gray-100 mt-2 pt-2">
                            <button
                              onClick={() => {
                                handleSearch({ preventDefault: () => {} });
                              }}
                              className="w-full px-4 py-2 text-left text-green-600 hover:bg-green-50 transition-colors flex items-center"
                            >
                              <Search className="h-4 w-4 mr-3" />
                              <span className="btn-text font-medium">
                                Search for "{searchQuery}" in all products
                              </span>
                              <ArrowRight className="h-4 w-4 ml-auto" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {!isLoading && searchSuggestions.length === 0 && searchQuery.trim() && (
                      <div className="px-4 py-6 text-center">
                        <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-body-sm text-gray-500">No suggestions found</p>
                        <p className="text-caption text-gray-400 mt-1">Try searching for vegetables, fruits, or dairy products</p>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>

            {/* Right Navigation */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              {/* Wishlist - Always visible */}
              <Link 
                to={isAuthenticated ? "/wishlist" : "/login"}
                className="relative p-1.5 sm:p-2 text-gray-600 hover:text-red-500 transition-colors"
                title={isAuthenticated ? "Wishlist" : "Login to view wishlist"}
              >
                <Heart className="h-5 w-5 sm:h-6 sm:w-6" />
                {isAuthenticated && wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center text-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              
              {/* Cart */}
              <button 
                onClick={openCart}
                className="relative p-1.5 sm:p-2 text-gray-600 hover:text-green-600 transition-colors"
              >
                <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-green-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center text-xs">
                    {totalItems}
                  </span>
                )}
              </button>
              
              {/* Login/User Menu */}
              <div className="relative" ref={userMenuRef}>
                {isAuthenticated ? (
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-1 sm:space-x-2 text-gray-700 hover:text-green-600 transition-colors font-medium"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="hidden lg:block nav-text">{user?.name}</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="bg-green-600 text-white px-3 sm:px-4 lg:px-6 py-1.5 sm:py-2 rounded-lg hover:bg-green-700 transition-colors font-medium btn-text"
                  >
                    <span className="hidden sm:inline">Login</span>
                    <span className="sm:hidden">👤</span>
                  </Link>
                )}

                {/* User Dropdown */}
                {isAuthenticated && isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 nav-text text-gray-700 hover:bg-gray-100 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-4 py-2 nav-text text-gray-700 hover:bg-gray-100 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Orders
                    </Link>
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="block px-4 py-2 nav-text text-gray-700 hover:bg-gray-100 transition-colors"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 nav-text text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>


              
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden mt-2 pb-2 px-2 sm:px-4 relative">
            <form onSubmit={handleSearch}>
              <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm focus-within:border-green-500">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  onKeyDown={handleKeyDown}
                  className="flex-1 px-3 sm:px-4 py-2.5 bg-transparent focus:outline-none text-sm text-gray-800 placeholder-gray-500"
                />
                <button type="button" className="px-2 sm:px-3 text-gray-500 hidden sm:block" aria-label="Voice search">
                  <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-3 sm:px-4 py-2.5 hover:bg-green-700 transition-colors"
                >
                  <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>
              
              {/* Mobile Search Suggestions */}
              {showSuggestions && (
                <div className="absolute top-full left-2 right-2 bg-white border border-gray-200 rounded-lg shadow-xl z-50 mt-1 max-h-80 overflow-y-auto">
                  {isLoading && (
                    <div className="px-4 py-3 text-center">
                      <div className="inline-flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500 mr-2"></div>
                        <span className="text-sm text-gray-500">Searching...</span>
                      </div>
                    </div>
                  )}
                  
                  {!isLoading && searchSuggestions.length > 0 && (
                    <div className="py-1">
                      {searchSuggestions.slice(0, 6).map((suggestion, index) => (
                        <button
                          key={`mobile-${suggestion.id || suggestion.name || suggestion.text}-${index}`}
                          type="button"
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors flex items-center text-sm"
                        >
                          {suggestion.isHistory || suggestion.isRecent ? (
                            <div className="flex-shrink-0 w-3 h-3 mr-2 text-gray-400">
                              <svg viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                              </svg>
                            </div>
                          ) : (
                            <Search className="flex-shrink-0 h-3 w-3 text-gray-400 mr-2" />
                          )}
                          <span className="text-body text-gray-700 truncate flex-1">
                            {suggestion.name || suggestion.text}
                          </span>
                          {suggestion.isHistory && (
                            <span className="text-caption text-gray-400 ml-1">Recent</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

    {/* Topic Chips Row */}
    <div className="bg-white border-b border-gray-100 relative">
      <div className="container mx-auto px-2 sm:px-4 lg:px-6">
        <div className="relative">
          {/* Left fade */}
          <div className="pointer-events-none absolute left-0 top-0 h-full w-3 sm:w-6 bg-gradient-to-r from-white to-transparent z-10" />
          {/* Scrollable chips */}
          <div className="overflow-x-auto whitespace-nowrap py-2 sm:py-3 scroll-smooth scrollbar-hide">
            {[
              { label: 'All', to: '/products' },
              { 
                label: 'Combos & Offers', 
                to: '/offers', 
                icon: <Tag className="h-4 w-4 mr-1 flex-shrink-0" /> 
              },
              { label: 'Vegetables', to: '/products?category=vegetables' },
              { label: 'Fruits', to: '/products?category=fruits' },
              { label: 'Dairy', to: '/products?category=dairy' },
              { label: 'Herbs', to: '/products?category=herbs' },
              { label: 'Organic', to: '/products?organic=true' },
              { label: 'Seasonal', to: '/products?seasonal=true' },
              { label: 'Best Sellers', to: '/products?bestSeller=true' },
            ].map(({ label, to, icon }) => {
              const isProducts = location.pathname === '/products';
              const isHome = location.pathname === '/';
              const params = new URLSearchParams(location.search);
              const active =
                (label === 'All' && (isProducts && params.toString() === '')) ||
                (label === 'Vegetables' && params.get('category') === 'vegetables') ||
                (label === 'Fruits' && params.get('category') === 'fruits') ||
                (label === 'Dairy' && params.get('category') === 'dairy') ||
                (label === 'Herbs' && params.get('category') === 'herbs') ||
                (label === 'Organic' && params.get('organic') === 'Organic') ||
                (label === 'Seasonal' && params.get('seasonal') === 'true') ||
                (label === 'Best Sellers' && params.get('bestSeller') === 'true');
              return (
                <Link
                  key={label}
                  to={to}
                  className={`inline-block mr-1.5 sm:mr-2 lg:mr-3 mb-1 sm:mb-2 px-2.5 sm:px-4 lg:px-5 py-1.5 sm:py-2 lg:py-2.5 rounded-full nav-text font-medium border transition-all duration-200 hover:scale-105 ${
                    active
                      ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white border-transparent shadow-lg'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400 hover:shadow-md'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
          {/* Right fade */}
          <div className="pointer-events-none absolute right-0 top-0 h-full w-3 sm:w-6 bg-gradient-to-l from-white to-transparent z-10" />
        </div>
      </div>
    </div>

      {/* Enhanced Side Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop with animation */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeInUp" 
            onClick={() => setIsDrawerOpen(false)} 
          />
          
          {/* Drawer with enhanced styling */}
          <div className="absolute left-0 top-0 h-full w-72 sm:w-80 bg-gradient-to-b from-white to-gray-50 shadow-2xl animate-slideIn">
            {/* Header with gradient */}
            <div className="flex items-center justify-between p-6 bg-gradient-to-r from-green-600 to-blue-600 text-white">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                  <img 
                    src="/logo-f2c.png" 
                    alt="F2C Logo" 
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <div>
                  <span className="text-fluid-xl font-bold">F2C</span>
                  <p className="text-body-sm text-white/80">for benefits not for profits</p>
                </div>
              </div>
              <button 
                className="p-2 hover:bg-white/20 rounded-xl transition-colors" 
                onClick={() => setIsDrawerOpen(false)} 
                aria-label="Close menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Navigation with enhanced styling */}
            <nav className="p-4 space-y-2">
              <div className="mb-4">
                <h3 className="text-body-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">🛒 Categories</h3>
                <div className="space-y-1">
                  <Link to="/products?category=vegetables" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-green-50 hover:text-green-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🥬</span><span className="nav-text-mobile">Vegetables</span>
                  </Link>
                  <Link to="/products?category=fruits" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-green-50 hover:text-green-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🍎</span><span className="nav-text-mobile">Fruits</span>
                  </Link>
                  <Link to="/products?category=dairy" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-green-50 hover:text-green-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🥛</span><span className="nav-text-mobile">Dairy</span>
                  </Link>
                  <Link to="/products?category=herbs" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-green-50 hover:text-green-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🌿</span><span className="nav-text-mobile">Herbs & Spices</span>
                  </Link>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="text-body-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">✨ Special</h3>
                <div className="space-y-1">
                  <Link to="/products?organic=true" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-green-50 hover:text-green-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🌱</span><span className="nav-text-mobile">Organic</span>
                  </Link>
                  <Link to="/products?seasonal=true" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-green-50 hover:text-green-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🍂</span><span className="nav-text-mobile">Seasonal</span>
                  </Link>
                </div>
              </div>
              
              <hr className="my-4 border-gray-200" />
              
              {isAuthenticated ? (
                <div>
                  <h3 className="text-body-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">👤 Account</h3>
                  <div className="space-y-1">
                    <Link to="/profile" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                      <span className="text-lg">👤</span><span className="nav-text-mobile">My Profile</span>
                    </Link>
                    <Link to="/orders" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                      <span className="text-lg">📦</span><span className="nav-text-mobile">Orders</span>
                    </Link>
                    <Link to="/wishlist" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-red-50 hover:text-red-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                      <span className="text-lg">❤️</span><span className="nav-text-mobile">Wishlist</span>
                      {wishlistCount > 0 && (
                        <span className="bg-red-500 text-white badge-text px-2 py-1 rounded-full">{wishlistCount}</span>
                      )}
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-purple-50 hover:text-purple-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                        <span className="text-lg">⚙️</span><span className="nav-text-mobile">Admin Panel</span>
                      </Link>
                    )}
                    <button 
                      onClick={() => { handleLogout(); setIsDrawerOpen(false); }} 
                      className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-red-50 hover:text-red-600 transition-all hover-lift text-left"
                    >
                      <span className="text-lg">🚪</span><span className="nav-text-mobile">Logout</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <Link to="/login" className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-gradient-to-r from-green-500 to-blue-500 text-white hover:from-green-600 hover:to-blue-600 transition-all hover-lift" onClick={() => setIsDrawerOpen(false)}>
                    <span className="text-lg">🔐</span><span className="nav-text-mobile">Login / Register</span>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
