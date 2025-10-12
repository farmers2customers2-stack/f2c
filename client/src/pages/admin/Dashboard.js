import React, { useState, useEffect } from 'react';
import { BarChart3, Users, Package, ShoppingCart, TrendingUp, DollarSign, ShoppingBasket, Gift } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { combosAPI, offersAPI } from '../../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalCombos: 0,
    totalOffers: 0,
    recentOrders: [],
    topProducts: [],
    recentCombos: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch combos and offers data
        let combosCount = 0;
        let offersCount = 0;
        let recentCombos = [];

        try {
          const combosResponse = await combosAPI.getCombos();
          if (combosResponse.success) {
            combosCount = combosResponse.data?.length || 0;
            recentCombos = combosResponse.data?.slice(0, 5) || [];
          }
        } catch (error) {
          console.log('Could not fetch combos data');
        }

        try {
          const offersResponse = await offersAPI.getOffers();
          if (offersResponse.success) {
            offersCount = offersResponse.data?.length || 0;
          }
        } catch (error) {
          console.log('Could not fetch offers data');
        }

        // Set stats with real and mock data
        setStats({
          totalUsers: 150,
          totalProducts: 45,
          totalOrders: 89,
          totalRevenue: 25000,
          totalCombos: combosCount,
          totalOffers: offersCount,
          recentOrders: [],
          topProducts: [],
          recentCombos: recentCombos
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Fallback to mock data
        setStats({
          totalUsers: 150,
          totalProducts: 45,
          totalOrders: 89,
          totalRevenue: 25000,
          totalCombos: 5,
          totalOffers: 3,
          recentOrders: [],
          topProducts: [],
          recentCombos: []
        });
      }
    };

    fetchDashboardData();
  }, []);

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {user.name}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+12% from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Package className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+5% from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <ShoppingCart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+18% from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <DollarSign className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">+25% from last month</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Combos</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalCombos}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <ShoppingBasket className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">Active baskets</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Offers</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalOffers}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <Gift className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">Free item deals</span>
          </div>
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="text-center py-8 text-gray-500">
            <p>No recent orders to display</p>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Top Products</h2>
            <Package className="w-5 h-5 text-gray-400" />
          </div>
          <div className="text-center py-8 text-gray-500">
            <p>No product data to display</p>
          </div>
        </div>

        {/* Recent Combos */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Combos</h2>
            <ShoppingBasket className="w-5 h-5 text-gray-400" />
          </div>
          {stats.recentCombos.length > 0 ? (
            <div className="space-y-3">
              {stats.recentCombos.map((combo) => (
                <div key={combo.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm truncate">{combo.name}</h4>
                    <p className="text-xs text-gray-600">{combo.items?.length || 0} items</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">₹{combo.discountPrice || combo.price}</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      combo.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {combo.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No combos to display</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <button
            onClick={() => navigate('/admin/products')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <Package className="w-6 h-6 text-green-600 mb-2" />
            <h3 className="font-medium text-gray-900">Add New Product</h3>
            <p className="text-sm text-gray-600">Add fresh products to your inventory</p>
          </button>

          <button
            onClick={() => navigate('/admin/combos')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <ShoppingBasket className="w-6 h-6 text-orange-600 mb-2" />
            <h3 className="font-medium text-gray-900">Manage Combos</h3>
            <p className="text-sm text-gray-600">Create and edit combo baskets</p>
          </button>

          <button
            onClick={() => navigate('/admin/users')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <Users className="w-6 h-6 text-blue-600 mb-2" />
            <h3 className="font-medium text-gray-900">Manage Users</h3>
            <p className="text-sm text-gray-600">View and manage user accounts</p>
          </button>

          <button
            onClick={() => navigate('/admin/orders')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <ShoppingCart className="w-6 h-6 text-purple-600 mb-2" />
            <h3 className="font-medium text-gray-900">View Orders</h3>
            <p className="text-sm text-gray-600">Process and manage orders</p>
          </button>

          <button
            onClick={() => navigate('/offers')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <Gift className="w-6 h-6 text-red-600 mb-2" />
            <h3 className="font-medium text-gray-900">View Offers</h3>
            <p className="text-sm text-gray-600">Check combos and offers page</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
