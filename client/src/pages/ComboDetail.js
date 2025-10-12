import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Heart, Star, Check, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { comboAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';

const ComboDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  
  const [combo, setCombo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedItems, setSelectedItems] = useState([]);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchCombo = async () => {
      try {
        setLoading(true);
        const response = await comboAPI.getComboById(id);
        if (response.success) {
          setCombo(response.data);
          // Initialize selected items with all items pre-selected
          setSelectedItems(response.data.items.map(item => item.productId));
        } else {
          setError(response.message || 'Failed to load combo');
        }
      } catch (err) {
        console.error('Error fetching combo:', err);
        setError('Error loading combo');
      } finally {
        setLoading(false);
      }
    };

    fetchCombo();
  }, [id]);

  // Check if combo is in wishlist
  useEffect(() => {
    if (isAuthenticated && combo) {
      const checkWishlist = async () => {
        const inWishlist = await isInWishlist(combo.id, 'combo');
        setIsWishlisted(inWishlist);
      };
      checkWishlist();
    }
  }, [combo, isAuthenticated, isInWishlist]);

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0) {
      setQuantity(value);
    }
  };

  const toggleItemSelection = (productId) => {
    setSelectedItems(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/combos/${id}` } });
      return;
    }

    try {
      setAddingToCart(true);
      // Filter items to only include selected ones
      const itemsToAdd = combo.items.filter(item => selectedItems.includes(item.productId));
      
      if (itemsToAdd.length === 0) {
        toast.error('Please select at least one item from the combo');
        return;
      }

      // Add each selected item to cart
      for (const item of itemsToAdd) {
        await addToCart({
          id: item.productId,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: item.quantity * quantity,
          unit: item.unit,
          isComboItem: true,
          comboId: combo.id,
          comboName: combo.name
        });
      }

      toast.success('Items added to cart successfully!');
    } catch (err) {
      console.error('Error adding to cart:', err);
      toast.error('Failed to add items to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/combos/${id}` } });
      return;
    }

    try {
      if (isWishlisted) {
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
      setIsWishlisted(!isWishlisted);
    } catch (err) {
      console.error('Error updating wishlist:', err);
      toast.error('Failed to update wishlist');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
        </div>
      </div>
    );
  }

  if (error || !combo) {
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
              <p className="text-sm text-red-700">{error || 'Combo not found'}</p>
              <button
                onClick={() => navigate(-1)}
                className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                <ArrowLeft className="h-3 w-3 mr-1" />
                Go back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate total value of selected items
  const totalValue = combo.items
    .filter(item => selectedItems.includes(item.productId))
    .reduce((sum, item) => sum + (item.price * item.quantity), 0)
    .toFixed(2);

  const discount = combo.discountPrice ? 
    (1 - (combo.discountPrice / combo.price)) * 100 : 0;

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li>
              <div className="flex items-center">
                <Link to="/" className="text-gray-400 hover:text-gray-500">
                  <span className="text-sm font-medium">Home</span>
                </Link>
              </div>
            </li>
            <li>
              <div className="flex items-center">
                <svg
                  className="flex-shrink-0 h-5 w-5 text-gray-300"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
                </svg>
                <Link to="/combos" className="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700">
                  Combos
                </Link>
              </div>
            </li>
            <li>
              <div className="flex items-center">
                <svg
                  className="flex-shrink-0 h-5 w-5 text-gray-300"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
                </svg>
                <span className="ml-2 text-sm font-medium text-gray-500">
                  {combo.name}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 flex justify-between items-center border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">{combo.name}</h1>
            <button
              onClick={handleWishlistToggle}
              className={`p-2 rounded-full ${isWishlisted ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
              title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`h-6 w-6 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="px-4 py-5 sm:p-6">
            <div className="lg:grid lg:grid-cols-3 lg:gap-8">
              {/* Left column - Combo Image */}
              <div className="lg:col-span-1">
                <div className="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden bg-gray-100">
                  {combo.image ? (
                    <img
                      src={combo.image}
                      alt={combo.name}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <span className="text-gray-400">No image available</span>
                    </div>
                  )}
                </div>

                {combo.discountPrice && (
                  <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                          <span className="font-medium">Special Offer!</span> Save {discount.toFixed(0)}% on this combo.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Middle column - Combo Details */}
              <div className="mt-8 lg:mt-0 lg:col-span-1">
                <h2 className="text-lg font-medium text-gray-900">Combo Details</h2>
                <p className="mt-2 text-gray-600">{combo.description || 'No description available.'}</p>
                
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-900">What's included:</h3>
                  <ul className="mt-2 space-y-2">
                    {combo.items.map((item) => (
                      <li key={item.productId} className="flex items-start">
                        <div className="flex-shrink-0 h-5 w-5 text-green-500">
                          <Check className="h-5 w-5" />
                        </div>
                        <p className="ml-2 text-sm text-gray-700">
                          {item.quantity} {item.unit} {item.name}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-900">Select items to add to cart:</h3>
                  <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                    {combo.items.map((item) => (
                      <div key={item.productId} className="flex items-center">
                        <input
                          id={`item-${item.productId}`}
                          name={`item-${item.productId}`}
                          type="checkbox"
                          checked={selectedItems.includes(item.productId)}
                          onChange={() => toggleItemSelection(item.productId)}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`item-${item.productId}`} className="ml-2 text-sm text-gray-700">
                          {item.quantity} {item.unit} {item.name} (₹{item.price})
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right column - Price and Add to Cart */}
              <div className="mt-8 lg:mt-0 lg:col-span-1">
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-medium text-gray-900">Price</h2>
                    <div className="text-right">
                      {combo.discountPrice ? (
                        <>
                          <span className="text-2xl font-bold text-gray-900">₹{combo.discountPrice.toFixed(2)}</span>
                          <span className="ml-2 text-sm text-gray-500 line-through">₹{combo.price.toFixed(2)}</span>
                          <span className="ml-2 text-sm font-medium text-green-600">
                            Save {discount.toFixed(0)}%
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl font-bold text-gray-900">₹{combo.price.toFixed(2)}</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
                      Quantity
                    </label>
                    <div className="mt-1">
                      <input
                        type="number"
                        id="quantity"
                        name="quantity"
                        min="1"
                        value={quantity}
                        onChange={handleQuantityChange}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={addingToCart || selectedItems.length === 0}
                      className={`w-full flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white ${
                        selectedItems.length === 0 || addingToCart
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-green-600 hover:bg-green-700'
                      } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
                    >
                      {addingToCart ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-5 w-5 mr-2" />
                          {selectedItems.length > 0 
                            ? `Add ${selectedItems.length} items to cart`
                            : 'Select items to add to cart'}
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-4 text-center">
                    <p className="text-sm text-gray-500">
                      {selectedItems.length > 0 ? (
                        <>
                          Selected items value: <span className="font-medium">₹{totalValue}</span>
                          {combo.discountPrice && (
                            <span className="ml-1 text-green-600">
                              (You save ₹{(totalValue - (combo.discountPrice * quantity)).toFixed(2)})
                            </span>
                          )}
                        </>
                      ) : (
                        'Select items to see total'
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-blue-50 rounded-md">
                  <h3 className="text-sm font-medium text-blue-800">Why choose this combo?</h3>
                  <ul className="mt-2 space-y-1 text-sm text-blue-700">
                    <li className="flex items-start">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span>Carefully selected fresh items</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span>Best value for money</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span>Save time on shopping</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComboDetail;
