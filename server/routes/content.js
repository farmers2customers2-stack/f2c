const express = require('express');
const { body, validationResult } = require('express-validator');
const { Content, FAQ } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

/**
 * @typedef {import('express').Request} Request
 * @typedef {import('express').Response} Response
 * @typedef {import('express').NextFunction} NextFunction
 */

const router = express.Router();

// @route   GET /api/content/faqs
// @desc    Get all FAQs
// @access  Public
router.get('/faqs', async (req, res) => {
  try {
    const faqs = await FAQ.findAll({
      where: { isPublished: true },
      order: [['order', 'ASC'], ['createdAt', 'ASC']]
    });

    res.json({
      success: true,
      data: faqs
    });
  } catch (error) {
    console.error('Get FAQs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching FAQs'
    });
  }
});

// @route   GET /api/content/:slug
// @desc    Get content page by slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    let content = await Content.findOne({ where: { slug } });
    
    // If content doesn't exist, create default content
    if (!content) {
      const defaultContent = getDefaultContent(slug);
      if (defaultContent) {
        content = await Content.create({
          slug,
          title: defaultContent.title,
          content: defaultContent.content,
          isPublished: true
        });
      }
    }

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching content'
    });
  }
});

// @route   PUT /api/content/:slug
// @desc    Update content page
// @access  Private (Admin only)
router.put('/:slug', authenticateToken, requireAdmin, [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Content is required'),
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished must be a boolean')
], async (/** @type {Request} */ req, /** @type {Response} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { slug } = req.params;
    const { title, content, isPublished = true } = req.body;

    let contentPage = await Content.findOne({ where: { slug } });
    
    if (!contentPage) {
      contentPage = await Content.create({
        slug,
        title,
        content,
        isPublished
      });
    } else {
      await contentPage.update({
        title,
        content,
        isPublished
      });
    }

    res.json({
      success: true,
      message: 'Content updated successfully',
      data: contentPage
    });
  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating content'
    });
  }
});

// @route   POST /api/content/faqs
// @desc    Create a new FAQ
// @access  Private (Admin only)
router.post('/faqs', authenticateToken, requireAdmin, [
  body('question')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Question must be between 1 and 500 characters'),
  body('answer')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Answer is required'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Category cannot exceed 100 characters'),
  body('order')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Order must be a non-negative integer')
], async (/** @type {Request} */ req, /** @type {Response} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { question, answer, category = 'General', order = 0 } = req.body;

    const faq = await FAQ.create({
      question,
      answer,
      category,
      order,
      isPublished: true
    });

    res.status(201).json({
      success: true,
      message: 'FAQ created successfully',
      data: faq
    });
  } catch (error) {
    console.error('Create FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating FAQ'
    });
  }
});

// @route   PUT /api/content/faqs/:id
// @desc    Update an FAQ
// @access  Private (Admin only)
router.put('/faqs/:id', authenticateToken, requireAdmin, [
  body('question')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Question must be between 1 and 500 characters'),
  body('answer')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Answer is required'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Category cannot exceed 100 characters'),
  body('order')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Order must be a non-negative integer'),
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished must be a boolean')
], async (/** @type {Request} */ req, /** @type {Response} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found'
      });
    }

    await faq.update(req.body);

    res.json({
      success: true,
      message: 'FAQ updated successfully',
      data: faq
    });
  } catch (error) {
    console.error('Update FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating FAQ'
    });
  }
});

// @route   DELETE /api/content/faqs/:id
// @desc    Delete an FAQ
// @access  Private (Admin only)
router.delete('/faqs/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) {
      return res.status(404).json({
        success: false,
        message: 'FAQ not found'
      });
    }

    await faq.destroy();

    res.json({
      success: true,
      message: 'FAQ deleted successfully'
    });
  } catch (error) {
    console.error('Delete FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting FAQ'
    });
  }
});

// Helper function to get default content for pages
function getDefaultContent(/** @type {string} */ slug) {
  const defaultContents = {
    'about': {
      title: 'About Madanapalle Fresh Mart',
      content: `
        <h2>Welcome to Madanapalle Fresh Mart</h2>
        <p>We are your trusted local grocery delivery platform, connecting you directly with fresh produce from local farms in Madanapalle and surrounding areas.</p>
        
        <h3>Our Mission</h3>
        <p>To provide fresh, organic, and locally-sourced groceries delivered right to your doorstep while supporting local farmers and promoting sustainable agriculture.</p>
        
        <h3>Why Choose Us?</h3>
        <ul>
          <li>Fresh produce directly from local farms</li>
          <li>Eco-friendly packaging and delivery</li>
          <li>Support for local farmers and community</li>
          <li>Convenient online ordering and fast delivery</li>
          <li>Quality guarantee on all products</li>
        </ul>
        
        <h3>Our Story</h3>
        <p>Founded in 2024, Madanapalle Fresh Mart was born from a vision to bridge the gap between local farmers and consumers, ensuring everyone has access to fresh, healthy, and affordable groceries.</p>
      `
    },
    'contact': {
      title: 'Contact Us',
      content: `
        <h2>Get in Touch</h2>
        <p>We'd love to hear from you! Reach out to us for any questions, concerns, or feedback.</p>
        
        <h3>Contact Information</h3>
        <div class="contact-info">
          <p><strong>Address:</strong><br>
          Madanapalle Fresh Mart<br>
          Main Road, Madanapalle<br>
          Andhra Pradesh - 517325</p>
          
          <p><strong>Phone:</strong> +91 9876543210</p>
          <p><strong>Email:</strong> support@madanapallereshmart.com</p>
          <p><strong>WhatsApp:</strong> +91 9876543210</p>
        </div>
        
        <h3>Business Hours</h3>
        <ul>
          <li>Monday - Saturday: 6:00 AM - 10:00 PM</li>
          <li>Sunday: 7:00 AM - 9:00 PM</li>
          <li>Delivery Hours: 7:00 AM - 9:00 PM (All days)</li>
        </ul>
        
        <h3>Customer Support</h3>
        <p>Our customer support team is available to help you with:</p>
        <ul>
          <li>Order assistance and tracking</li>
          <li>Product information and availability</li>
          <li>Delivery scheduling</li>
          <li>Returns and refunds</li>
          <li>Technical support</li>
        </ul>
      `
    },
    'faq': {
      title: 'Frequently Asked Questions',
      content: `
        <h2>Frequently Asked Questions</h2>
        <p>Find answers to common questions about our services, delivery, and products.</p>
      `
    },
    'return-policy': {
      title: 'Return & Refund Policy',
      content: `
        <h2>Return & Refund Policy</h2>
        <p>At Madanapalle Fresh Mart, we want you to be completely satisfied with your purchase. Here's our return and refund policy:</p>
        
        <h3>Fresh Produce Returns</h3>
        <ul>
          <li>Fresh fruits and vegetables can be returned within 24 hours of delivery if not satisfied with quality</li>
          <li>Items must be in original condition</li>
          <li>Photo evidence may be required for quality issues</li>
        </ul>
        
        <h3>Packaged Goods Returns</h3>
        <ul>
          <li>Unopened packaged items can be returned within 7 days</li>
          <li>Items must be in original packaging</li>
          <li>Perishable items cannot be returned after opening</li>
        </ul>
        
        <h3>Refund Process</h3>
        <ul>
          <li>Refunds are processed within 3-5 business days</li>
          <li>Amount will be credited to original payment method</li>
          <li>Delivery charges are non-refundable unless there's a quality issue</li>
        </ul>
        
        <h3>How to Return</h3>
        <ol>
          <li>Contact our customer support within the return window</li>
          <li>Provide order details and reason for return</li>
          <li>Schedule a pickup or drop-off</li>
          <li>Receive confirmation and refund processing</li>
        </ol>
        
        <p>For any questions about returns, contact us at support@madanapallereshmart.com or call +91 9876543210.</p>
      `
    },
    'terms': {
      title: 'Terms & Conditions',
      content: `
        <h2>Terms & Conditions</h2>
        <p>Welcome to Madanapalle Fresh Mart. By using our services, you agree to these terms and conditions.</p>
        
        <h3>1. Service Description</h3>
        <p>Madanapalle Fresh Mart provides online grocery ordering and delivery services in Madanapalle and surrounding areas.</p>
        
        <h3>2. User Accounts</h3>
        <ul>
          <li>You must provide accurate information when creating an account</li>
          <li>You are responsible for maintaining account security</li>
          <li>One account per person/household</li>
        </ul>
        
        <h3>3. Orders and Payment</h3>
        <ul>
          <li>All orders are subject to availability</li>
          <li>Prices may change without notice</li>
          <li>Payment must be completed before delivery</li>
          <li>We accept cash, UPI, and card payments</li>
        </ul>
        
        <h3>4. Delivery</h3>
        <ul>
          <li>Delivery times are estimates and may vary</li>
          <li>Someone must be available to receive the order</li>
          <li>Delivery charges apply as per current rates</li>
        </ul>
        
        <h3>5. Product Quality</h3>
        <ul>
          <li>We strive to provide fresh, quality products</li>
          <li>Natural variations in fresh produce are normal</li>
          <li>Report quality issues within 24 hours</li>
        </ul>
        
        <h3>6. Limitation of Liability</h3>
        <p>Our liability is limited to the value of the products purchased. We are not responsible for indirect or consequential damages.</p>
        
        <h3>7. Changes to Terms</h3>
        <p>We reserve the right to modify these terms at any time. Continued use of our services constitutes acceptance of updated terms.</p>
        
        <p>Last updated: January 2024</p>
      `
    },
    'privacy': {
      title: 'Privacy Policy',
      content: `
        <h2>Privacy Policy</h2>
        <p>Your privacy is important to us. This policy explains how we collect, use, and protect your personal information.</p>
        
        <h3>Information We Collect</h3>
        <ul>
          <li>Personal details (name, email, phone, address)</li>
          <li>Order history and preferences</li>
          <li>Payment information (processed securely)</li>
          <li>Device and usage information</li>
        </ul>
        
        <h3>How We Use Your Information</h3>
        <ul>
          <li>Process and fulfill your orders</li>
          <li>Communicate about orders and services</li>
          <li>Improve our products and services</li>
          <li>Send promotional offers (with your consent)</li>
          <li>Comply with legal requirements</li>
        </ul>
        
        <h3>Information Sharing</h3>
        <p>We do not sell or rent your personal information. We may share information with:</p>
        <ul>
          <li>Delivery partners (only necessary details)</li>
          <li>Payment processors (for transaction processing)</li>
          <li>Legal authorities (when required by law)</li>
        </ul>
        
        <h3>Data Security</h3>
        <ul>
          <li>We use industry-standard security measures</li>
          <li>Payment information is encrypted and secure</li>
          <li>Regular security audits and updates</li>
          <li>Limited access to personal information</li>
        </ul>
        
        <h3>Your Rights</h3>
        <ul>
          <li>Access your personal information</li>
          <li>Correct inaccurate information</li>
          <li>Delete your account and data</li>
          <li>Opt-out of marketing communications</li>
        </ul>
        
        <h3>Cookies and Tracking</h3>
        <p>We use cookies to improve your experience and analyze usage. You can control cookie settings in your browser.</p>
        
        <h3>Contact Us</h3>
        <p>For privacy-related questions, contact us at privacy@madanapallereshmart.com</p>
        
        <p>Last updated: January 2024</p>
      `
    }
  };

  return defaultContents[/** @type {keyof typeof defaultContents} */ (slug)] || null;
}

module.exports = router;
