import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, Clock, CheckCircle, XCircle, Truck, MapPin, CreditCard, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ordersAPI } from '../services/api';
import toast from 'react-hot-toast';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && id) {
      fetchOrder();
    }
  }, [user, id]);

  const fetchOrder = async () => {
    try {
      const response = await ordersAPI.getOrder(id);
      setOrder(response.data.order);
    } catch (error) {
      toast.error('Failed to load order details');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-6 h-6 text-yellow-500" />;
      case 'confirmed':
        return <CheckCircle className="w-6 h-6 text-blue-500" />;
      case 'preparing':
        return <Package className="w-6 h-6 text-orange-500" />;
      case 'out-for-delivery':
        return <Truck className="w-6 h-6 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-6 h-6 text-red-500" />;
      default:
        return <Clock className="w-6 h-6 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'out-for-delivery':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
          <button
            onClick={() => navigate('/orders')}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/orders')}
          className="text-green-600 hover:text-green-700 mb-4"
        >
          ← Back to Orders
        </button>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
            <p className="text-gray-600 mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${getStatusColor(order.orderStatus)}`}>
            {getStatusIcon(order.orderStatus)}
            <span className="font-medium">
              {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1).replace('-', ' ')}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items?.map((item, index) => (
                <div key={index} className="flex items-center space-x-4 py-4 border-b border-gray-100 last:border-b-0">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={item.image || '/api/placeholder/64/64'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-600">₹{item.price} per {item.unit}</p>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{item.subtotal?.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Timeline */}
          {order.timeline && order.timeline.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Timeline</h2>
              <div className="space-y-4">
                {order.timeline.map((event, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {event.status.charAt(0).toUpperCase() + event.status.slice(1).replace('-', ' ')}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(event.timestamp).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      {event.note && (
                        <p className="text-sm text-gray-500 mt-1">{event.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Order Summary & Details */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">₹{order.orderSummary?.subtotal?.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Fee</span>
                <span className="font-medium">
                  {order.orderSummary?.deliveryFee === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    `₹${order.orderSummary?.deliveryFee?.toFixed(2)}`
                  )}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span className="font-medium">₹{order.orderSummary?.tax?.toFixed(2)}</span>
              </div>
              
              {order.orderSummary?.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount</span>
                  <span className="font-medium text-green-600">-₹{order.orderSummary.discount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-semibold text-green-600">₹{order.orderSummary?.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="w-5 h-5 text-green-600" />
              <h2 className="text-xl font-semibold text-gray-900">Delivery Address</h2>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-medium text-gray-900">{order.deliveryAddress?.name}</p>
              <p>{order.deliveryAddress?.phone}</p>
              <p>{order.deliveryAddress?.street}</p>
              <p>{order.deliveryAddress?.area}</p>
              <p>{order.deliveryAddress?.city}, {order.deliveryAddress?.state}</p>
              <p>{order.deliveryAddress?.pincode}</p>
              {order.deliveryAddress?.landmark && (
                <p>Landmark: {order.deliveryAddress.landmark}</p>
              )}
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <CreditCard className="w-5 h-5 text-green-600" />
              <h2 className="text-xl font-semibold text-gray-900">Payment Details</h2>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Method</span>
                <span className="font-medium">
                  {order.paymentDetails?.method === 'cod' ? 'Cash on Delivery' : order.paymentDetails?.method?.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={`font-medium ${
                  order.paymentDetails?.status === 'completed' ? 'text-green-600' : 
                  order.paymentDetails?.status === 'failed' ? 'text-red-600' : 'text-yellow-600'
                }`}>
                  {order.paymentDetails?.status?.charAt(0).toUpperCase() + order.paymentDetails?.status?.slice(1)}
                </span>
              </div>
              {order.paymentDetails?.transactionId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID</span>
                  <span className="font-medium text-sm">{order.paymentDetails.transactionId}</span>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Details */}
          {order.deliveryDetails && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Truck className="w-5 h-5 text-green-600" />
                <h2 className="text-xl font-semibold text-gray-900">Delivery Details</h2>
              </div>
              <div className="space-y-2">
                {order.deliveryDetails.expectedDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected Date</span>
                    <span className="font-medium">
                      {new Date(order.deliveryDetails.expectedDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                )}
                {order.deliveryDetails.deliveredDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivered Date</span>
                    <span className="font-medium text-green-600">
                      {new Date(order.deliveryDetails.deliveredDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                )}
                {order.deliveryDetails.deliveryPerson && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery Person</span>
                      <span className="font-medium">{order.deliveryDetails.deliveryPerson.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Contact</span>
                      <span className="font-medium">{order.deliveryDetails.deliveryPerson.phone}</span>
                    </div>
                  </div>
                )}
                {order.deliveryDetails.coldChain && (
                  <div className="flex items-center space-x-2 text-sm text-blue-600">
                    <span>❄️ Cold chain delivery</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            {order.orderStatus === 'pending' && (
              <button className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 font-medium">
                Cancel Order
              </button>
            )}
            {order.orderStatus === 'delivered' && !order.freshnessReport && (
              <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center space-x-2">
                <Star className="w-4 h-4" />
                <span>Rate & Review</span>
              </button>
            )}
            <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 font-medium">
              Reorder Items
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
