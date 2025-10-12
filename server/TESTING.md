# API Testing Guide

This document provides comprehensive instructions for testing the Madanapalle Fresh Mart API.

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- Server running on `http://localhost:5000`
- Database initialized with sample data

### Running Tests

#### 1. Automated Test Suite (Recommended)
```bash
# Run all tests
npm test

# Run quick health check
npm run test:quick

# Run specific test suites
npm run test:auth      # Authentication tests
npm run test:products  # Product endpoint tests
npm run test:admin     # Admin functionality tests
```

#### 2. Manual Testing with Postman
1. Import the collection: `Madanapalle-Fresh-Mart-API.postman_collection.json`
2. Set the `baseUrl` variable to `http://localhost:5000/api`
3. Run the collection or individual requests

## Test Coverage

### 1. Health Check Tests
- ✅ Server health endpoint
- ✅ API availability
- ✅ Response time validation

### 2. Authentication Tests
- ✅ User registration with validation
- ✅ Login with email/phone
- ✅ Token generation and validation
- ✅ Profile access
- ✅ Invalid credential handling

### 3. Product Tests
- ✅ Get all products with pagination
- ✅ Category filtering (fruits, vegetables, dairy, etc.)
- ✅ Price range filtering
- ✅ Search functionality
- ✅ Organic/seasonal/best-seller filters
- ✅ Sorting options
- ✅ Featured products
- ✅ Product categories
- ✅ Single product details

### 4. Admin Tests
- ✅ Admin login
- ✅ Product creation
- ✅ Product updates
- ✅ Product deletion
- ✅ System statistics
- ✅ User management
- ✅ Banner management
- ✅ Content management

### 5. Additional Endpoints
- ✅ Cart operations (authenticated)
- ✅ Wishlist operations (authenticated)
- ✅ Order management
- ✅ Banner display
- ✅ Content retrieval
- ✅ Combo management
- ✅ Offer management

## Test Data

### Demo Users
The server automatically creates demo users on startup:

**Admin Users:**
- Email: `praveen@gmail.com`, Password: `Praveen@18`
- Email: `mahesh@gmail.com`, Password: `mahesh123`
- Email: `mohana@gmail.com`, Password: `mohana123`
- Email: `prakash@gmail.com`, Password: `prakash123`
- Email: `manasa@gmail.com`, Password: `manasa123`
- Email: `purush@gmail.com`, Password: `purush123`
- Email: `nithish@gmail.com`, Password: `nithish123`

**Customer Users:**
- Email: `customer@demo.com`, Password: `Customer@123`
- Email: `test@freshmart.com`, Password: `TestUser@456`

### Sample Products
The server creates sample products including:
- Fresh Tomatoes (vegetables)
- Organic Bananas (fruits)
- Fresh Milk (dairy)
- Green Spinach (vegetables)
- Red Apples (fruits)
- Fresh Carrots (vegetables)

## API Endpoints Reference

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/products` - List products with filters
- `GET /api/products/categories` - Product categories
- `GET /api/products/featured` - Featured products
- `GET /api/products/:id` - Single product
- `GET /api/banners/active` - Active banners
- `GET /api/content` - Site content
- `GET /api/combos` - Product combos
- `GET /api/offers` - Current offers

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - User profile (requires token)

### Admin Endpoints (require admin token)
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/admin/system/stats` - System statistics
- `GET /api/admin/system/health` - System health
- `GET /api/admin/users` - User management

### Authenticated User Endpoints
- `GET /api/cart` - User cart
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update/:productId` - Update cart item
- `DELETE /api/cart/remove/:productId` - Remove from cart
- `GET /api/wishlist` - User wishlist
- `POST /api/wishlist/add` - Add to wishlist
- `DELETE /api/wishlist/remove/:productId` - Remove from wishlist
- `GET /api/orders` - User orders

## Query Parameters

### Product Filtering
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 12, max: 50)
- `category` - Product category (fruits, vegetables, dairy, herbs, organic)
- `search` - Search term
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `organic` - Filter organic products (true/false)
- `seasonal` - Filter seasonal products (true/false)
- `bestSeller` - Filter best sellers (true/false)
- `inStock` - Filter in-stock products (true/false)
- `sortBy` - Sort field (name, price, ratings, createdAt, bestSeller)
- `sortOrder` - Sort direction (asc, desc)

## Error Handling

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "type": "field",
      "msg": "Validation error message",
      "path": "fieldName",
      "location": "body"
    }
  ]
}
```

## Performance Testing

### Load Testing with Artillery
```bash
# Install Artillery
npm install -g artillery

# Run load test
artillery run load-test.yml
```

### Response Time Expectations
- Health check: < 100ms
- Product listing: < 500ms
- Search queries: < 1000ms
- Authentication: < 200ms

## Troubleshooting

### Common Issues

1. **"logger.debug is not a function"**
   - Fixed in latest version
   - Restart server if still occurring

2. **"SQLITE_ERROR: near ILIKE"**
   - Fixed in latest version
   - Search now uses SQLite-compatible LIKE

3. **"Access token required"**
   - Expected for protected endpoints
   - Use admin login to get token

4. **Rate limiting (429 errors)**
   - Server has rate limiting enabled
   - Wait 15 minutes or restart server

### Debug Mode
Set environment variable for detailed logging:
```bash
NODE_ENV=development npm start
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: API Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd server && npm ci
      - run: cd server && npm run test
```

## Contributing

When adding new endpoints:
1. Add tests to appropriate test file
2. Update Postman collection
3. Update this documentation
4. Ensure all tests pass

## Support

For issues or questions:
1. Check server logs in `server/logs/`
2. Verify database connectivity
3. Ensure all dependencies are installed
4. Check environment variables
