import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    street: '',
    area: '',
    pincode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    return strength;
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (name === 'password') {
      setPasswordStrength(getPasswordStrength(value));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else {
      const cleaned = formData.phone.replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(cleaned)) {
        newErrors.phone = 'Phone number must be 10 digits starting with 6-9';
      }
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one lowercase letter';
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one number';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one special character';
    }

    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Address validation (optional for now)
    if (formData.street.trim() && !formData.area.trim()) {
      newErrors.area = 'Area is required if street is provided';
    }

    if (formData.pincode.trim() && !/^[1-9][0-9]{5}$/.test(formData.pincode)) {
      newErrors.pincode = 'Please enter a valid 6-digit pincode';
    }

    // Terms and conditions
    if (!acceptTerms) {
      newErrors.terms = 'You must accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      // Clean phone number - remove any non-numeric characters
      const cleanedPhone = formData.phone.replace(/\D/g, '');

      const response = await fetch(`${process.env.REACT_APP_API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: cleanedPhone,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          // Optional address fields
          ...(formData.street.trim() && {
            address: {
              street: formData.street.trim(),
              area: formData.area.trim(),
              pincode: formData.pincode.trim()
            }
          })
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Account created successfully! Please login to continue.');
        // Redirect to login page
        window.location.href = '/login';
      } else {
        // Handle specific error cases
        if (data.message?.includes('email')) {
          setErrors({ email: 'This email is already registered' });
        } else if (data.message?.includes('phone')) {
          setErrors({ phone: 'This phone number is already registered' });
        } else {
          setErrors({ form: data.message || 'Registration failed. Please try again.' });
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ form: 'An error occurred. Please try again.' });
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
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
          <h2 className="text-4xl font-bold text-white drop-shadow-lg animate-fadeInUp">Create Account</h2>
          <p className="mt-3 text-lg text-white/90 animate-fadeInUp">
            Join FreshMart and start shopping for fresh produce 🌱
          </p>
        </div>

        {/* Registration Form */}
        <div className="py-8 px-6 shadow-2xl rounded-3xl auth-glass hover-lift smooth-transition backdrop-blur-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Name Fields */}
            <div>
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white/90 mb-2">
                  👤 Full Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-white/60" />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                      errors.name ? 'border-red-400 animate-pulse' : 'border-white/30'
                    }`}
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.name}</p>
                )}
              </div>
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-white/90 mb-2">
                📱 Phone Number *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-white/60" />
                </div>
                <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none">
                  <span className="text-white/60">+91</span>
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    // Allow only numbers and limit to 10 digits
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData(prev => ({ ...prev, phone: value }));
                    if (errors.phone) {
                      setErrors(prev => ({ ...prev, phone: '' }));
                    }
                  }}
                  className={`w-full pl-16 pr-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.phone ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="9876543210"
                />
              </div>
              {errors.phone && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.phone}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white/90 mb-2">
                ✉️ Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-white/60" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.email ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                🔒 Password *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-white/60" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handlePasswordChange}
                  className={`w-full pl-10 pr-10 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.password ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Create a password"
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

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/90 mb-2">
                🔐 Confirm Password *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-white/60" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-10 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.confirmPassword ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-white/60 hover:text-white smooth-transition" />
                  ) : (
                    <Eye className="h-5 w-5 text-white/60 hover:text-white smooth-transition" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.confirmPassword}</p>
              )}
            </div>


            {/* Address Fields */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white/90 mb-3">📍 Address Information</h3>
              
              {/* Street Field */}
              <div>
                <label htmlFor="street" className="block text-sm font-medium text-white/90 mb-2">
                  🏠 Street Address *
                </label>
                <input
                  id="street"
                  name="street"
                  type="text"
                  value={formData.street}
                  onChange={handleChange}
                  className={`w-full px-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.street ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Enter your street address"
                />
                {errors.street && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.street}</p>
                )}
              </div>

              {/* Area Field */}
              <div>
                <label htmlFor="area" className="block text-sm font-medium text-white/90 mb-2">
                  🏘️ Area/Locality *
                </label>
                <input
                  id="area"
                  name="area"
                  type="text"
                  value={formData.area}
                  onChange={handleChange}
                  className={`w-full px-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.area ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Enter your area or locality"
                />
                {errors.area && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.area}</p>
                )}
              </div>

              {/* Pincode Field */}
              <div>
                <label htmlFor="pincode" className="block text-sm font-medium text-white/90 mb-2">
                  📮 Pincode *
                </label>
                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  inputMode="numeric"
                  value={formData.pincode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setFormData(prev => ({ ...prev, pincode: value }));
                    if (errors.pincode) {
                      setErrors(prev => ({ ...prev, pincode: '' }));
                    }
                  }}
                  className={`w-full px-3 py-3 border-2 rounded-xl smooth-transition focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 hover-lift bg-white/10 text-white placeholder-white/60 backdrop-blur-sm ${
                    errors.pincode ? 'border-red-400 animate-pulse' : 'border-white/30'
                  }`}
                  placeholder="Enter 6-digit pincode"
                />
                {errors.pincode && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.pincode}</p>
                )}
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="flex items-start space-x-3">
              <input
                id="acceptTerms"
                name="acceptTerms"
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 h-4 w-4 text-green-600 bg-white/10 border-white/30 rounded focus:ring-green-500 focus:ring-2"
              />
              <div className="flex-1">
                <label htmlFor="acceptTerms" className="text-sm text-white/90">
                  I agree to the{' '}
                  <Link to="/terms" className="text-green-300 hover:text-green-400 underline">
                    Terms and Conditions
                  </Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-green-300 hover:text-green-400 underline">
                    Privacy Policy
                  </Link>
                </label>
                {errors.terms && (
                  <p className="mt-1 text-sm text-red-300 bg-red-500/20 px-3 py-1 rounded-lg">{errors.terms}</p>
                )}
              </div>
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
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/30"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-transparent text-white/80">Or continue with</span>
              </div>
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={() => {
                // For now, show a toast message that Google OAuth is coming soon
                alert('Google OAuth integration coming soon! Please use email registration for now.');
              }}
              className="w-full flex justify-center items-center py-4 px-4 border-2 border-white/30 rounded-xl shadow-lg text-sm font-medium text-white bg-white/10 hover:bg-white/20 hover-scale smooth-transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/50 backdrop-blur-sm"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </form>
        </div>

        {/* Sign In Link */}
        <div className="text-center">
          <p className="text-sm text-white/80">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-white hover:text-green-300 smooth-transition underline decoration-2 underline-offset-2">
              Sign in here ✨
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
