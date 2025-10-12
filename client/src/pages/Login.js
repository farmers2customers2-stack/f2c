import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Phone, Lock, ShoppingBag, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isEmail, setIsEmail] = useState(true);
  const [identifierLabel, setIdentifierLabel] = useState('Email');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const validateForm = () => {
    const newErrors = {};

    if (!formData.identifier) {
      newErrors.identifier = isEmail ? 'Email is required' : 'Phone number is required';
    } else if (isEmail && !/\S+@\S+\.\S+/.test(formData.identifier)) {
      newErrors.identifier = 'Email is invalid';
    } else if (!isEmail && !/^[6-9]\d{9}$/.test(formData.identifier.replace(/\D/g, ''))) {
      newErrors.identifier = 'Phone number must be 10 digits starting with 6-9';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Format phone number if using phone login
      const identifier = isEmail 
        ? formData.identifier 
        : formData.identifier.replace(/\D/g, ''); // Remove non-numeric chars from phone
      
      await login(identifier, formData.password);
      navigate(from, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const demoAccounts = [
    { identifier: 'demo@customer.com', password: 'password123', role: 'Customer', type: 'email' },
    { identifier: '9876543210', password: 'password123', role: 'Customer', type: 'phone' },
    { identifier: 'admin@freshmart.com', password: 'admin123', role: 'Admin', type: 'email' }
  ];

  const handleDemoLogin = (account) => {
    setIsEmail(account.type === 'email');
    setFormData({
      identifier: account.identifier,
      password: account.password
    });
  };

  const toggleLoginMethod = () => {
    setIsEmail(!isEmail);
    setFormData(prev => ({
      ...prev,
      identifier: ''
    }));
    setErrors(prev => ({
      ...prev,
      identifier: ''
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center space-x-2 mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3 rounded-sm">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <span className="text-2xl font-bold text-blue-600">FreshMart</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h2>
          <p className="text-gray-600">Sign in to your account to continue shopping</p>
        </div>

        {/* Demo Accounts */}
        <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Demo Login:</h3>
          <div className="grid grid-cols-1 gap-2">
            {demoAccounts.map((account, index) => (
              <button
                key={index}
                onClick={() => handleDemoLogin(account)}
                className="text-left p-2 rounded-sm border border-gray-200 hover:bg-blue-50 hover:border-blue-300 transition-colors text-xs flex items-center"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{account.role} Account</div>
                  <div className="text-gray-600">{account.identifier}</div>
                </div>
                <div className="ml-2">
                  {account.type === 'email' ? (
                    <Mail className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Phone className="h-4 w-4 text-gray-400" />
                  )}
                </div>
              </button>
            ))}
          </div>

        {/* Login Form */}
        <div className="bg-white rounded-sm shadow-lg border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email/Phone Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEmail(true);
                    setIdentifierLabel('Email');
                    setFormData({ ...formData, identifier: '' });
                    setErrors({ ...errors, identifier: '' });
                  }}
                  className={`text-sm font-medium ${isEmail ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Email
                </button>
                <span className="text-gray-400">|</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsEmail(false);
                    setIdentifierLabel('Phone Number');
                    setFormData({ ...formData, identifier: '' });
                    setErrors({ ...errors, identifier: '' });
                  }}
                  className={`text-sm font-medium ${!isEmail ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Phone
                </button>
              </div>
              <button
                type="button"
                onClick={toggleLoginMethod}
                className="text-sm font-medium text-blue-600 hover:text-blue-500 focus:outline-none"
              >
                {isEmail ? 'Use Phone Number' : 'Use Email'}
              </button>
            </div>

            {/* Email/Phone Field */}
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-gray-700 mb-2">
                {identifierLabel}
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  {isEmail ? (
                    <Mail className="h-5 w-5 text-gray-400" aria-hidden="true" />
                  ) : (
                    <div className="flex items-center">
                      <span className="text-gray-500 mr-1">+91</span>
                      <Phone className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <input
                  id="identifier"
                  name="identifier"
                  type={isEmail ? 'email' : 'tel'}
                  autoComplete={isEmail ? 'email' : 'tel'}
                  value={formData.identifier}
                  onChange={(e) => {
                    // Format phone number as user types (only allow numbers and limit to 10 digits)
                    let value = e.target.value;
                    if (!isEmail) {
                      value = value.replace(/\D/g, '').slice(0, 10);
                    }
                    setFormData({ ...formData, identifier: value });
                    // Clear error when user starts typing
                    if (errors.identifier) {
                      setErrors({ ...errors, identifier: '' });
                    }
                  }}
                  className={`block w-full ${isEmail ? 'pl-10' : 'pl-16'} pr-3 py-2 border ${
                    errors.identifier ? 'border-red-300' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm`}
                  placeholder={isEmail ? 'you@example.com' : '9876543210'}
                  inputMode={isEmail ? 'email' : 'numeric'}
                />
              </div>
              {errors.identifier && (
                <p className="mt-1 text-sm text-red-600">{errors.identifier}</p>
              )}
            </div>

{{ ... }}
          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Sign up for free
              </Link>
            </p>
            <div className="flex justify-between text-sm">
              <Link to="/forgot-password" className="font-medium text-primary-600 hover:text-primary-500">
                Forgot your password?
              </Link>
              <div className="text-gray-500">
                Login with {isEmail ? 'phone' : 'email'}
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="bg-white rounded-sm shadow-sm border border-gray-200 p-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Fresh produce delivered daily</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Free delivery on orders above ₹500</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Best prices guaranteed</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-700">30-minute delivery available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
