import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-green-900 text-white animate-fadeInUp">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="animate-slideIn">
            <div className="flex items-center space-x-2 mb-4">
              <div className="gradient-primary text-white p-3 rounded-xl animate-glow hover-scale">
                <span className="text-xl font-bold">🌿</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold gradient-text">vurksha</h3>
                <p className="text-sm text-green-300 animate-fadeInUp">Madanapalle</p>
              </div>
            </div>
            <p className="text-gray-400 mb-4">
              Fresh vegetables, fruits, and dairy products delivered to your doorstep in Madanapalle. 
              Farm-fresh quality guaranteed!
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-green-400 smooth-transition hover-scale btn-ripple p-2 rounded-full">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="animate-slideIn" style={{animationDelay: '0.2s'}}>
            <h4 className="text-lg font-semibold mb-4 gradient-text">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">🏠 Home</Link></li>
              <li><Link to="/products" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">🛒 Products</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">ℹ️ About Us</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">📞 Contact</Link></li>
              <li><Link to="/faq" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">❓ FAQ</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="animate-slideIn" style={{animationDelay: '0.4s'}}>
            <h4 className="text-lg font-semibold mb-4 gradient-text">Customer Service</h4>
            <ul className="space-y-3">
              <li><Link to="/return-policy" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">↩️ Return Policy</Link></li>
              <li><Link to="/terms" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">📋 Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">🔒 Privacy Policy</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">🚚 Shipping Info</a></li>
              <li><a href="#" className="text-gray-400 hover:text-green-300 smooth-transition hover-lift block py-1">📦 Track Order</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="animate-slideIn" style={{animationDelay: '0.6s'}}>
            <h4 className="text-lg font-semibold mb-4 gradient-text">Contact Info</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 hover-lift smooth-transition p-2 rounded-lg">
                <MapPin className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0 animate-glow" />
                <div>
                  <p className="text-gray-300">
                     Madanapalle, Andhra Pradesh<br />
                    517325
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 hover-lift smooth-transition p-2 rounded-lg">
                <Phone className="h-5 w-5 text-green-400 flex-shrink-0 animate-glow" />
                <p className="text-gray-300"> +91 7569225145 & 9440081437</p>
              </div>
              <div className="flex items-center space-x-3 hover-lift smooth-transition p-2 rounded-lg">
                <Mail className="h-5 w-5 text-green-400 flex-shrink-0 animate-glow" />
                <p className="text-gray-300">farmers2customer2@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-700 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center animate-fadeInUp">
            <p className="text-gray-300 text-sm gradient-text font-medium">
              © 2025 FreshMart Madanapalle. All rights reserved. 
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-green-300 text-sm smooth-transition hover-scale">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-green-300 text-sm smooth-transition hover-scale">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-green-300 text-sm smooth-transition hover-scale">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
