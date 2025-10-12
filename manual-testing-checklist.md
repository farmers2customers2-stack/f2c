# 🧪 FreshMart Manual Testing Checklist

## ✅ Test Status: [Date: 2025-10-11]

### 🏠 **Homepage Testing**
- [ ] Homepage loads correctly
- [ ] Hero banners display properly
- [ ] Featured products section shows products
- [ ] Popular products section shows products
- [ ] Navigation menu works
- [ ] Search bar is functional
- [ ] Mobile responsive design

### 🔐 **Authentication Testing**
- [ ] Registration form validation works
- [ ] OTP email is sent (check console for Ethereal link)
- [ ] OTP verification completes registration
- [ ] Login with email works
- [ ] Login with phone number works
- [ ] Admin login works (praveen@gmail.com / Praveen@18)
- [ ] Logout functionality works
- [ ] Profile page loads and updates

### 🛍️ **Product Browsing**
- [ ] Products page loads with all products
- [ ] Product search works (try "tomato", "aloo")
- [ ] Category filters work (vegetables, fruits, dairy)
- [ ] Special filters work (organic, seasonal, best sellers)
- [ ] Product detail page shows complete information
- [ ] Product images load correctly
- [ ] Price and unit display correctly

### 🛒 **Shopping Cart**
- [ ] Add to cart from product cards
- [ ] Add to cart from product detail page
- [ ] Cart icon shows item count
- [ ] Cart slide-out works on desktop
- [ ] Cart page works on mobile
- [ ] Quantity increase/decrease works
- [ ] Remove items from cart works
- [ ] Cart total calculates correctly
- [ ] Minimum order validation (₹250)

### ❤️ **Wishlist Functionality**
- [ ] Add to wishlist from product cards
- [ ] Add to wishlist from product detail page
- [ ] Wishlist icon changes color when added
- [ ] Wishlist page shows all items
- [ ] Remove from wishlist works
- [ ] Add to cart from wishlist works
- [ ] Navigate to product details from wishlist

### 🎁 **Combos & Offers**
- [ ] Combos & Offers page loads
- [ ] Combo baskets display correctly
- [ ] Offers display correctly
- [ ] Add combo to cart works
- [ ] Pricing and discounts show correctly
- [ ] Fallback data works when API fails

### 💳 **Checkout Process**
- [ ] Checkout page loads with cart summary
- [ ] Customer information form works
- [ ] Delivery address form works
- [ ] Address autofill works for returning users
- [ ] Payment method selection works
- [ ] Order total calculation is correct
- [ ] Delivery fee logic works (free over ₹500)
- [ ] Order placement succeeds
- [ ] Order confirmation page shows
- [ ] Order appears in user's order history

### 👨‍💼 **Admin Panel** (Login as admin first)
- [ ] Admin dashboard loads
- [ ] Statistics cards show correct data
- [ ] Recent orders widget works
- [ ] Recent combos widget works
- [ ] Product management page loads
- [ ] Create new product works
- [ ] Edit existing product works
- [ ] Product image upload works
- [ ] Combo management page loads
- [ ] Create new combo works
- [ ] Combo image upload works
- [ ] User management works
- [ ] Order management works

### 📱 **Mobile Responsiveness**
- [ ] Homepage looks good on mobile
- [ ] Navigation menu works on mobile
- [ ] Product grid shows 2 items per row
- [ ] Mobile filters overlay works
- [ ] Cart redirects to cart page on mobile
- [ ] Checkout process works on mobile
- [ ] Forms are mobile-friendly
- [ ] Touch interactions work properly

### 🔍 **Advanced Search**
- [ ] Search suggestions appear while typing
- [ ] Search history shows previous searches
- [ ] Fuzzy matching works for partial words
- [ ] Hindi/English synonyms work
- [ ] Search results are relevant
- [ ] Clear search history works

### 📸 **File Uploads**
- [ ] Profile photo upload works
- [ ] Product image upload (admin) works
- [ ] Combo image upload (admin) works
- [ ] File size validation works
- [ ] File type validation works

### 🚨 **Error Handling**
- [ ] Invalid URLs show 404 page
- [ ] Network errors show appropriate messages
- [ ] Form validation errors are clear
- [ ] API errors are handled gracefully
- [ ] Loading states show during operations

### 🎯 **Performance**
- [ ] Pages load quickly
- [ ] Images load efficiently
- [ ] Search is responsive
- [ ] No console errors
- [ ] Smooth animations and transitions

## 🧪 **Test Credentials**

### Admin Account
- **Email:** praveen@gmail.com
- **Password:** Praveen@18

### Sample Customer Accounts
- **Email:** rajesh.kumar@example.com
- **Password:** Customer@123

- **Email:** priya.sharma@example.com  
- **Password:** Customer@123

### Test Registration
- Use any new email for OTP testing
- Check server console for Ethereal email preview links

## 📊 **Test Results Summary**

**Total Tests:** ___/60
**Passed:** ___
**Failed:** ___
**Success Rate:** ___%

## 🐛 **Issues Found**
1. ________________________________
2. ________________________________
3. ________________________________

## ✨ **Notes**
- All major user journeys tested
- Both desktop and mobile experiences verified
- Admin functionality fully tested
- Error handling and edge cases covered
- Performance and responsiveness validated
