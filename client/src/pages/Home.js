import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Truck, Shield, Clock, Leaf, ArrowRight, Star } from 'lucide-react';
import { productsAPI, bannerAPI } from '../services/api';
import ProductCard from '../components/products/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import '../styles/carousel.css';

const Home = () => {
  const { data: featuredData, isLoading } = useQuery(
    'featured-products',
    productsAPI.getFeaturedProducts,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Also fetch regular products for additional display
  const { data: productsData, isLoading: productsLoading } = useQuery(
    'home-products',
    () => productsAPI.getProducts({ limit: 12 }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const { data: bannersData, isLoading: bannersLoading } = useQuery(
    'active-banners',
    bannerAPI.getActiveBanners,
    {
    }
  );

  const features = [
    {
      icon: <Truck className="h-8 w-8 text-green-600 group-hover:text-green-400" />,
      title: 'Free Delivery',
      description: 'Free delivery on orders above ₹500 within Madanapalle'
    },
    {
      icon: <Shield className="h-8 w-8 text-green-600 group-hover:text-green-400" />,
      title: 'Quality Guaranteed',
      description: 'Fresh produce directly from local farms with quality assurance'
    },
    {
      icon: <Clock className="h-8 w-8 text-green-600 group-hover:text-green-400" />,
      title: 'Same Day Delivery',
      description: 'Order before 6 PM and get delivery the same day'
    },
    {
      icon: <Leaf className="h-8 w-8 text-green-600 group-hover:text-green-400" />,
      title: 'Organic Options',
      description: 'Wide selection of certified organic fruits and vegetables'
    }
  ];
  const categories = [
    {
      name: 'Fresh Vegetables',
      emoji: '🥬',
      description: 'Farm-fresh vegetables delivered daily',
      link: '/products?category=vegetables',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop'
    },
    {
      name: 'Seasonal Fruits',
      emoji: '🍎',
      description: 'Sweet and juicy fruits in season',
      link: '/products?category=fruits',
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop'
    },
    {
      name: 'Dairy Products',
      emoji: '🥛',
      description: 'Fresh milk and dairy from local farms',
      link: '/products?category=dairy',
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop'
    },
    {
      name: 'Organic Collection',
      emoji: '🌱',
      description: 'Certified organic produce',
      link: '/products?organic=true',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Banners Carousel */}
      {!bannersLoading && bannersData?.data?.length > 0 ? (
        <section className="relative">
          <div className="carousel-container">
            {bannersData.data.slice(0, 3).map((banner, index) => (
              <div key={`banner-${banner._id || banner.id}-${index}`} className={`carousel-slide ${index === 0 ? 'active' : ''}`}>
                <div className="relative bg-gradient-to-r from-blue-600 to-blue-700 text-white overflow-hidden min-h-[500px]">
                  <div className="absolute inset-0 bg-black opacity-40"></div>
                  <img 
                    src={banner.imageUrl} 
                    alt={banner.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="relative container mx-auto px-4 py-16 lg:py-24">
                    <div className="max-w-2xl">
                      <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                        {banner.title}
                      </h1>
                      {banner.subtitle && (
                        <p className="text-xl mb-8 text-blue-100 leading-relaxed">
                          {banner.subtitle}
                        </p>
                      )}
                      {banner.buttonText && banner.buttonLink && (
                        <Link
                          to={banner.buttonLink}
                          className="btn-orange px-8 py-4 rounded-sm font-bold text-lg inline-flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                        >
                          {banner.buttonText}
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        // Default Hero Section
        <section className="relative bg-gradient-to-r from-blue-600 to-blue-700 text-white overflow-hidden">
          <div className="absolute inset-0 bg-blue-600 opacity-90"></div>
          <div className="relative container mx-auto px-4 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fadeIn">
                <div className="mb-4">
                  <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    #1 Grocery App in Madanapalle
                  </span>
                </div>
                <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                  Fresh Groceries
                  <span className="block text-blue-200">Delivered in Minutes</span>
                </h1>
                <p className="text-xl mb-8 text-blue-100 leading-relaxed">
                  India's largest online grocery store. Now get all your daily essentials & fresh produce delivered to your doorstep in Madanapalle.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Link
                    to="/products"
                    className="btn-orange px-8 py-4 rounded-sm font-bold text-lg inline-flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                  >
                    Start Shopping
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link
                    to="/products?category=vegetables"
                    className="btn-secondary px-8 py-4 rounded-sm font-bold text-lg inline-flex items-center justify-center"
                  >
                    Browse Categories
                  </Link>
                </div>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Free Delivery</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>30-min Delivery</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Best Prices</span>
                  </div>
                </div>
              </div>
              <div className="relative animate-fadeIn">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop"
                    alt="Fresh vegetables and fruits"
                    className="rounded-sm shadow-2xl w-full"
                  />
                  <div className="absolute -bottom-6 -right-6 bg-white text-gray-800 p-4 rounded-sm shadow-xl">
                    <div className="flex items-center space-x-2 mb-1">
                      <Star className="h-5 w-5 fill-current text-yellow-400" />
                      <span className="font-bold text-lg">4.8</span>
                    </div>
                    <p className="text-sm text-gray-600">50k+ Reviews</p>
                  </div>
                  <div className="absolute -top-4 -left-4 bg-green-500 text-white p-3 rounded-sm shadow-lg">
                    <div className="text-center">
                      <div className="font-bold text-lg">₹500+</div>
                      <div className="text-xs">Free Delivery</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-8 sm:py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Why Choose FreshMart?
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              We're committed to bringing you the freshest produce with unmatched convenience and quality.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group text-center p-4 sm:p-6 lg:p-6 rounded-xl bg-white border border-gray-200 hover:bg-gray-800 hover:border-gray-700 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-2xl"
              >
                <div className="flex justify-center mb-4 transition-colors duration-300">
                  <div className="group-hover:text-white transition-colors duration-300">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-lg sm:text-xl lg:text-xl font-semibold text-gray-900 group-hover:text-white mb-2 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base lg:text-base text-gray-600 group-hover:text-gray-300 transition-colors duration-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-8 sm:py-12 lg:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Shop by Category
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-gray-600 px-4">
              Explore our wide range of fresh products
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={category.link}
                className="group relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <div className="aspect-w-4 aspect-h-3">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-32 sm:h-40 lg:h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent group-hover:from-black/40 transition-all duration-300"></div>
                <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-3 sm:p-4 lg:p-6">
                  <span className="text-2xl sm:text-3xl lg:text-4xl mb-1 sm:mb-2 animate-bounce">{category.emoji}</span>
                  <h3 className="text-sm sm:text-lg lg:text-xl font-bold mb-1 sm:mb-2 text-center">{category.name}</h3>
                  <p className="text-xs sm:text-sm lg:text-sm text-center opacity-90 hidden sm:block">{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-8 sm:py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
            <div className="mb-4 sm:mb-0">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Featured Products
              </h2>
              <p className="text-base sm:text-lg text-gray-600">
                Handpicked fresh products just for you
              </p>
            </div>
            <Link
              to="/products"
              className="text-green-600 hover:text-green-700 font-medium flex items-center text-sm sm:text-base bg-green-50 hover:bg-green-100 px-4 py-2 rounded-lg transition-colors self-start sm:self-auto"
            >
              View All
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-gray-200 aspect-square rounded-lg mb-3 sm:mb-4"></div>
                  <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 sm:h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {featuredData?.data?.bestSellers?.slice(0, 8).map((product, index) => (
                <ProductCard key={`featured-${product._id || product.id}-${index}`} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="py-8 sm:py-12 lg:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8">
            <div className="mb-4 sm:mb-0">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Popular Products
              </h2>
              <p className="text-base sm:text-lg text-gray-600">
                Most loved products by our customers
              </p>
            </div>
            <Link
              to="/products"
              className="text-green-600 hover:text-green-700 font-medium flex items-center text-sm sm:text-base bg-white hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors self-start sm:self-auto border border-green-200"
            >
              Shop All
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-gray-200 aspect-square rounded-lg mb-3 sm:mb-4"></div>
                  <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 sm:h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {productsData?.data?.products?.slice(0, 8).map((product, index) => (
                <ProductCard key={`popular-${product._id || product.id}-${index}`} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-green-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Shopping?
          </h2>
          <p className="text-xl mb-8 text-green-100">
            Join thousands of satisfied customers in Madanapalle who trust us for their daily grocery needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-white text-green-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Create Account
            </Link>
            <Link
              to="/products"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
