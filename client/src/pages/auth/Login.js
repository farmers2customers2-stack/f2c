import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.identifier) {
      newErrors.identifier = 'Email or phone number is required';
    } else {
      const isEmail = /\S+@\S+\.\S+/.test(formData.identifier);
      const isPhone = /^[6-9]\d{9}$/.test(formData.identifier);
      if (!isEmail && !isPhone) {
        newErrors.identifier = 'Please enter a valid email or phone number';
      }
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
    
    if (!validateForm()) {
      return;
    }

    console.log('Submitting login form with:', { identifier: formData.identifier });
    
    const result = await login(formData.identifier, formData.password);
    
    console.log('Login result:', result);
    
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setErrors({ identifier: result.message || 'Login failed. Please try again.' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center auth-background py-12 px-4 sm:px-6 lg:px-8 animate-fadeInUp">
      {/* Floating Elements */}
      <div className="floating-element"></div>
      <div className="floating-element"></div>
      <div className="floating-element"></div>
      <div className="floating-element"></div>
      <div className="floating-element"></div>
      
      {/* Wave Animation */}
      <div className="wave-container">
        <div className="wave"></div>
        <div className="wave"></div>
        <div className="wave"></div>
      </div>
      
      <div className="max-w-md w-full space-y-8 animate-scaleIn relative z-10">
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="flex items-center justify-center space-x-2 mb-6 hover-scale smooth-transition">
            <div className="gradient-primary text-white p-3 rounded-xl animate-glow hover-scale">
              <span className="text-2xl font-bold">🌿</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white drop-shadow-lg">FreshMart</h1>
              <p className="text-sm text-white/80 animate-fadeInUp">Madanapalle</p>
            </div>
          </Link>
          <h2 className="text-4xl font-bold text-white drop-shadow-lg animate-fadeInUp">Welcome back!</h2>
          <p className="mt-3 text-lg text-white/90 animate-fadeInUp">
            Sign in to your account to continue shopping
          </p>
        </div>

        {/* Login Form */}
        <div className="py-8 px-6 shadow-2xl rounded-3xl auth-glass hover-lift smooth-transition backdrop-blur-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email/Phone Field */}
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-white/90 mb-2">
                ✉️ Email or Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-white/60" />
                </div>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  value={formData.identifier}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.identifier ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Enter your email or phone number"
                />
              </div>
              {errors.identifier && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.identifier}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                🔒 Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-white/60" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-10 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.password ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-white/60 hover:text-white smooth-transition" />
                  ) : (
                    <Eye className="h-5 w-5 text-white/60 hover:text-white smooth-transition" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-sm font-medium text-white gradient-primary hover-scale smooth-transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed btn-ripple animate-glow"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </div>

        {/* Sign Up Link */}
        <div className="text-center">
          <p className="text-sm text-white/80">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-white hover:text-green-300 smooth-transition underline decoration-2 underline-offset-2">
              Sign up for free ✨
            </Link>
          </p>
        </div>


        {/* Features */}
        <div className="auth-glass rounded-2xl p-6 hover-lift smooth-transition animate-slideIn backdrop-blur-xl">
          <h3 className="text-sm font-medium text-white mb-3">🌟 Why join FreshMart?</h3>
          <ul className="text-sm text-white/90 space-y-3">
            <li className="flex items-center space-x-3 hover:bg-white/10 p-2 rounded-lg smooth-transition"><span className="text-green-300 text-lg">🥬</span> <span>Fresh produce delivered daily</span></li>
            <li className="flex items-center space-x-3 hover:bg-white/10 p-2 rounded-lg smooth-transition"><span className="text-blue-300 text-lg">🚚</span> <span>Free delivery on orders above ₹500</span></li>
            <li className="flex items-center space-x-3 hover:bg-white/10 p-2 rounded-lg smooth-transition"><span className="text-purple-300 text-lg">✅</span> <span>Quality guaranteed or money back</span></li>
            <li className="flex items-center space-x-3 hover:bg-white/10 p-2 rounded-lg smooth-transition"><span className="text-orange-300 text-lg">👨‍🌾</span> <span>Support local Madanapalle farmers</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
