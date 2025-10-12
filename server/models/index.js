const User = require('./User');
const Cart = require('./Cart');
const Wishlist = require('./Wishlist');
const Order = require('./Order');
const Banner = require('./Banner');
const Product = require('./Product');
const Combo = require('./Combo');
const Offer = require('./Offer');
const Content = require('./Content');
const FAQ = require('./FAQ');
// const OTP = require('./OTP'); // OTP model removed
const UserModel = User;
/** @type {any} */
const CartModel = Cart;
/** @type {any} */
const WishlistModel = Wishlist;
/** @type {any} */
const OrderModel = Order;
/** @type {any} */
const BannerModel = Banner;
/** @type {any} */
const ProductModel = Product;
/** @type {any} */
const ComboModel = Combo;
/** @type {any} */
const OfferModel = Offer;
/** @type {any} */
const ContentModel = Content;
/** @type {any} */
const FAQModel = FAQ;
// /** @type {any} */
// const OTPModel = OTP; // OTP model removed

// Define associations using Sequelize model methods
ProductModel.hasMany(CartModel, {
  foreignKey: 'productId',
  as: 'carts'
});

CartModel.belongsTo(ProductModel, {
  foreignKey: 'productId',
  as: 'product'
});

ProductModel.hasMany(OrderModel, {
  foreignKey: 'productId',
  as: 'orders'
});

OrderModel.belongsTo(ProductModel, {
  foreignKey: 'productId',
  as: 'product'
});

ProductModel.hasMany(WishlistModel, {
  foreignKey: 'productId',
  as: 'wishlists'
});

WishlistModel.belongsTo(ProductModel, {
  foreignKey: 'productId',
  as: 'product'
});

// Export all models
module.exports = {
  sequelize: require('../config/database').sequelize,
  User: UserModel,
  Cart: CartModel,
  Wishlist: WishlistModel,
  Order: OrderModel,
  Banner: BannerModel,
  Product: ProductModel,
  Combo: ComboModel,
  Offer: OfferModel,
  Content: ContentModel,
  FAQ: FAQModel,
  // EmailVerificationToken: EmailVerificationTokenModel, // Removed - model doesn't exist
  // PasswordResetToken: PasswordResetTokenModel, // Removed - model doesn't exist
  // OTP: OTPModel // OTP model removed
};
