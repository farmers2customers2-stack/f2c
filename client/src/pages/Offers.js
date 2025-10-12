import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Tag, Clock, ArrowRight, Star, ShoppingCart, Gift } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';
import { offersAPI } from '../services/api';

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        setLoading(true);
        const response = await offersAPI.getOffers();
        setOffers(response.data || []);
      } catch (err) {
        console.error('Error fetching offers:', err);
        setError('Failed to load offers. Please try again later.');
        toast.error('Failed to load offers');
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  const handleAddToCart = async (product) => {
    try {
      await addToCart({
        id: product.id,
        name: product.name,
        price: product.discountedPrice,
        image: product.images?.[0]?.url || '/placeholder-product.jpg',
        quantity: 1,
        maxQuantity: product.stock?.quantity || 10,
        product: {
          id: product.id,
          unit: product.unit || 'piece'
        }
      });
      toast.success(`${product.name} added to cart`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="heading-hero font-extrabold text-gray-900 mb-2">
              Special Offers
            </h1>
            <p className="text-body-lg text-gray-600 mb-8">Loading amazing deals for you...</p>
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
          <h1 className="heading-hero font-extrabold text-gray-900 mb-4">
            Special Offers
          </h1>
          <p className="text-body text-red-500 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent btn-text font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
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
        <div className="text-center mb-12">
          <h1 className="heading-hero font-extrabold text-gray-900 mb-2">
            Special Offers
          </h1>
          <p className="text-body-lg text-gray-600">Exclusive deals and discounts just for you</p>
        </div>

        {offers.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 heading-card font-medium text-gray-900">No active offers</h3>
            <p className="mt-1 text-body text-gray-500">Check back later for amazing deals!</p>
            <div className="mt-6">
              <Link
                to="/products"
                className="inline-flex items-center px-4 py-2 border border-transparent btn-text font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Browse Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {offers.map((offer) => (
              <div key={offer.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border-l-4 border-green-500">
                <div className="md:flex">
                  <div className="md:flex-shrink-0 md:w-1/3">
                    <div className="h-48 md:h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                      <div className="text-center text-white p-6">
                        <Gift className="h-16 w-16 mx-auto mb-4" />
                        <div className="text-fluid-3xl font-bold">FREE</div>
                        <div className="text-fluid-lg">{offer.freeItemName}</div>
                        <div className="text-body-sm opacity-90">Quantity: {offer.freeItemQuantity}</div>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 flex-1 flex flex-col">
                    <div className="flex items-center mb-4">
                      <Tag className="h-5 w-5 text-green-600 mr-2" />
                      <span className="inline-flex items-center px-3 py-1 rounded-full badge-text font-medium bg-green-100 text-green-800">
                        FREE ITEM OFFER
                      </span>
                    </div>
                    <h2 className="heading-subsection font-bold text-gray-900 mb-3">{offer.title}</h2>
                    <p className="text-body-lg text-gray-600 mb-4 flex-grow leading-relaxed">{offer.description}</p>
                    
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-body-sm text-gray-600">Minimum Purchase:</span>
                          <div className="price-large font-bold text-green-600">₹{offer.minimumPurchase}</div>
                        </div>
                        <div className="text-right">
                          <span className="text-body-sm text-gray-600">You Get:</span>
                          <div className="text-body-lg font-semibold text-gray-900">{offer.freeItemName}</div>
                          <div className="text-body-sm text-gray-500">Qty: {offer.freeItemQuantity}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex items-center text-body-sm text-gray-500">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Valid until: {new Date(offer.endDate).toLocaleDateString()}</span>
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="text-body-sm text-gray-500">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 mr-1" />
                          <span>Limited time offer</span>
                        </div>
                      </div>
                      <Link
                        to="/products"
                        className="inline-flex items-center px-6 py-3 border border-transparent btn-text font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                      >
                        Start Shopping
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Offers;
