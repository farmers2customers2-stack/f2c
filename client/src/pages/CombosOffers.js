import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBasket, Tag, Clock, ArrowRight, Star, ShoppingCart, Gift, Package, Plus, Minus } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { offersAPI, combosAPI } from '../services/api';

const CombosOffers = () => {
  const [activeTab, setActiveTab] = useState('combos');
  const [combos, setCombos] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  // Sample combos data with basket theme
  const sampleCombos = [
    {
      id: '1',
      name: 'Fresh Salad Basket',
      description: 'Get a special combo basket of 4 different items – perfectly curated just for you! Fresh tomatoes, crisp spinach, crunchy carrots, and organic cucumber.',
      price: 299.00,
      discountPrice: 249.00,
      savings: 50.00,
      image: '/uploads/combos/salad-basket.jpg',
      items: [
        { name: 'Fresh Tomatoes', quantity: 0.5, unit: 'kg', price: 80 },
        { name: 'Organic Spinach', quantity: 2, unit: 'bundles', price: 60 },
        { name: 'Fresh Carrots', quantity: 0.25, unit: 'kg', price: 40 },
        { name: 'Organic Cucumber', quantity: 0.5, unit: 'kg', price: 70 }
      ],
      totalItems: 4,
      isActive: true
    },
    {
      id: '2',
      name: 'Breakfast Essentials Basket',
      description: 'Enjoy a curated basket of 3 unique items in one exclusive combo! Start your day right with fresh milk, ripe bananas, and sweet strawberries.',
      price: 450.00,
      discountPrice: 399.00,
      savings: 51.00,
      image: '/uploads/combos/breakfast-basket.jpg',
      items: [
        { name: 'Fresh Milk', quantity: 1, unit: 'liter', price: 180 },
        { name: 'Fresh Bananas', quantity: 0.5, unit: 'dozen', price: 120 },
        { name: 'Fresh Strawberries', quantity: 0.25, unit: 'kg', price: 200 }
      ],
      totalItems: 3,
      isActive: true
    },
    {
      id: '3',
      name: 'Smoothie Special Basket',
      description: 'Get a special combo basket of 4 different items – perfectly curated just for you! Everything you need for the perfect smoothie.',
      price: 520.00,
      discountPrice: 459.00,
      savings: 61.00,
      image: '/uploads/combos/smoothie-basket.jpg',
      items: [
        { name: 'Fresh Mangoes', quantity: 0.5, unit: 'kg', price: 200 },
        { name: 'Fresh Bananas', quantity: 0.25, unit: 'dozen', price: 60 },
        { name: 'Fresh Milk', quantity: 0.5, unit: 'liter', price: 90 },
        { name: 'Fresh Mint', quantity: 1, unit: 'bundle', price: 30 }
      ],
      totalItems: 4,
      isActive: true
    },
    {
      id: '4',
      name: 'Organic Veggie Basket',
      description: 'Enjoy a curated basket of 3 unique items in one exclusive combo! Premium organic vegetables for healthy cooking.',
      price: 380.00,
      discountPrice: 329.00,
      savings: 51.00,
      image: '/uploads/combos/organic-basket.jpg',
      items: [
        { name: 'Organic Tomatoes', quantity: 0.75, unit: 'kg', price: 150 },
        { name: 'Organic Carrots', quantity: 0.5, unit: 'kg', price: 80 },
        { name: 'Organic Spinach', quantity: 3, unit: 'bundles', price: 90 }
      ],
      totalItems: 3,
      isActive: true
    },
    {
      id: '5',
      name: 'Fruit Lovers Basket',
      description: 'Get a special combo basket of 3 different items – perfectly curated just for you! Sweet and juicy fruits for the whole family.',
      price: 650.00,
      discountPrice: 579.00,
      savings: 71.00,
      image: '/uploads/combos/fruit-basket.jpg',
      items: [
        { name: 'Fresh Mangoes', quantity: 0.75, unit: 'kg', price: 300 },
        { name: 'Fresh Bananas', quantity: 1, unit: 'dozen', price: 240 },
        { name: 'Fresh Strawberries', quantity: 0.5, unit: 'kg', price: 400 }
      ],
      totalItems: 3,
      isActive: true
    }
  ];

  // Sample offers data
  const sampleOffers = [
    {
      id: '1',
      title: 'Buy 2 Get 1 Free - Fresh Bananas',
      description: 'Purchase 2 dozens of fresh bananas and get 1 dozen absolutely free!',
      type: 'buy_x_get_y',
      buyQuantity: 2,
      getQuantity: 1,
      productName: 'Fresh Bananas',
      validUntil: '2024-12-31',
      isActive: true
    },
    {
      id: '2', 
      title: 'Free Tomatoes with Onion Purchase',
      description: 'Buy 1kg onions and get 0.5kg tomatoes free - perfect for cooking!',
      type: 'buy_x_get_y',
      buyQuantity: 1,
      getQuantity: 0.5,
      productName: 'Onions + Free Tomatoes',
      validUntil: '2024-12-31',
      isActive: true
    },
    {
      id: '3',
      title: 'Free Mint with Spinach Bundle',
      description: 'Purchase any 3 bundles of spinach and get 1 bundle of fresh mint free!',
      type: 'buy_x_get_y',
      buyQuantity: 3,
      getQuantity: 1,
      productName: 'Spinach + Free Mint',
      validUntil: '2024-12-31',
      isActive: true
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch combos from API, fallback to sample data
        try {
          const combosResponse = await combosAPI.getCombos();
          if (combosResponse.success && combosResponse.data && Array.isArray(combosResponse.data) && combosResponse.data.length > 0) {
            setCombos(combosResponse.data);
          } else {
            // Use sample combos if no data from API
            setCombos(sampleCombos);
          }
        } catch (combosError) {
          console.log('Using sample combos data');
          setCombos(sampleCombos);
        }
        
        // Fetch offers from API with fallback
        try {
          const offersResponse = await offersAPI.getOffers();
          if (offersResponse.success && offersResponse.data && Array.isArray(offersResponse.data) && offersResponse.data.length > 0) {
            setOffers(offersResponse.data);
          } else {
            // Use sample offers if no data from API
            setOffers(sampleOffers);
          }
        } catch (offersError) {
          console.log('Using sample offers data');
          setOffers(sampleOffers);
        }
        
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Please try again later.');
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddComboToCart = async (combo) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      // Create a product-like object for the combo
      const comboProduct = {
        id: combo.id || `combo_${Date.now()}`,
        _id: combo.id || `combo_${Date.now()}`,
        name: combo.name,
        price: combo.discountPrice || combo.price,
        discountedPrice: combo.discountPrice || combo.price,
        images: combo.image ? [{ url: combo.image }] : [],
        unit: 'combo',
        category: 'combos',
        description: combo.description || `Combo basket: ${combo.name}`,
        stock: { quantity: 100 }, // Assume combos are always in stock
        isActive: true
      };

      const result = await addToCart(comboProduct, 1);
      if (result.success) {
        toast.success(`${combo.name} added to cart`);
      } else {
        throw new Error(result.message || 'Failed to add combo to cart');
      }
    } catch (error) {
      console.error('Error adding combo to cart:', error);
      toast.error(error.message || 'Failed to add combo to cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-2">
              Combos & Offers
            </h1>
            <p className="text-lg text-gray-600 mb-8">Loading amazing deals for you...</p>
            <div className="animate-pulse space-y-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-6 flex flex-col md:flex-row items-center gap-6">
                  <div className="w-full md:w-1/3 h-48 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1 w-full space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-10 bg-gray-200 rounded w-32"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-4">
            Combos & Offers
          </h1>
          <p className="text-red-500 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <ShoppingBasket className="h-12 w-12 text-green-600 mr-3" />
            <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Combos & Offers
            </h1>
          </div>
          <p className="text-lg text-gray-600">Curated baskets and exclusive deals just for you</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md">
            <button
              onClick={() => setActiveTab('combos')}
              className={`px-6 py-3 rounded-md font-medium transition-all ${
                activeTab === 'combos'
                  ? 'bg-green-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <ShoppingBasket className="h-5 w-5 inline mr-2" />
              Combo Baskets
            </button>
            <button
              onClick={() => setActiveTab('offers')}
              className={`px-6 py-3 rounded-md font-medium transition-all ${
                activeTab === 'offers'
                  ? 'bg-green-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Gift className="h-5 w-5 inline mr-2" />
              Free Item Offers
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'combos' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {combos.map((combo) => (
              <div key={combo.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border-2 border-green-100">
                {/* Combo Header */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <ShoppingBasket className="h-8 w-8 mr-3" />
                      <div>
                        <h3 className="text-xl font-bold">{combo.name}</h3>
                        <p className="text-green-100 text-sm">{combo.totalItems} items in this basket</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">₹{combo.discountPrice}</div>
                      {combo.discountPrice < combo.price && (
                        <div className="text-sm">
                          <span className="line-through text-green-200">₹{combo.price}</span>
                          <span className="ml-2 bg-yellow-400 text-green-800 px-2 py-1 rounded-full text-xs font-bold">
                            Save ₹{combo.savings}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Combo Content */}
                <div className="p-6">
                  <p className="text-gray-700 mb-6 text-lg leading-relaxed">{combo.description}</p>
                  
                  {/* Items Grid */}
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <Package className="h-5 w-5 mr-2 text-green-600" />
                      What's in your basket:
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {combo.items.map((item, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-900 text-sm">{item.name}</div>
                              <div className="text-xs text-gray-600">{item.quantity} {item.unit}</div>
                            </div>
                            <div className="text-sm font-semibold text-green-600">₹{item.price}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleAddComboToCart(combo)}
                    className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add Basket to Cart - ₹{combo.discountPrice}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {offers.length === 0 ? (
              <div className="text-center py-12">
                <Gift className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No active offers</h3>
                <p className="mt-1 text-gray-500">Check back later for amazing deals!</p>
                <div className="mt-6">
                  <Link
                    to="/products"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Browse Products
                  </Link>
                </div>
              </div>
            ) : (
              offers.map((offer) => (
                <div key={offer.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border-l-4 border-green-500">
                  <div className="md:flex">
                    <div className="md:flex-shrink-0 md:w-1/3">
                      <div className="h-48 md:h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                        <div className="text-center text-white p-6">
                          <Gift className="h-16 w-16 mx-auto mb-4" />
                          <div className="text-3xl font-bold">FREE</div>
                          <div className="text-lg">{offer.freeItemName}</div>
                          <div className="text-sm opacity-90">Quantity: {offer.freeItemQuantity}</div>
                        </div>
                      </div>
                    </div>
                    <div className="p-8 flex-1 flex flex-col">
                      <div className="flex items-center mb-4">
                        <Tag className="h-5 w-5 text-green-600 mr-2" />
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          FREE ITEM OFFER
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-3">{offer.title}</h2>
                      <p className="text-gray-600 mb-4 flex-grow text-lg leading-relaxed">{offer.description}</p>
                      
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm text-gray-600">Minimum Purchase:</span>
                            <div className="text-2xl font-bold text-green-600">₹{offer.minimumPurchase}</div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm text-gray-600">You Get:</span>
                            <div className="text-lg font-semibold text-gray-900">{offer.freeItemName}</div>
                            <div className="text-sm text-gray-500">Qty: {offer.freeItemQuantity}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex items-center text-sm text-gray-500">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>Valid until: {new Date(offer.endDate).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="mt-6 flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-400 mr-1" />
                            <span>Limited time offer</span>
                          </div>
                        </div>
                        <Link
                          to="/products"
                          className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                        >
                          Start Shopping
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CombosOffers;
