// Health check endpoint
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'FreshMart API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    features: {
      authentication: true,
      products: true,
      cart: true,
      wishlist: true,
      orders: true,
      fileUpload: true,
      filters: {
        organic: true,
        seasonal: true,
        bestSeller: true,
        priceRange: true,
        category: true,
        search: true
      }
    }
  });
});

module.exports = router;
