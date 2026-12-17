import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productId: String,
  title: { type: String, required: true },
  price: String,
  rating: String,
  reviews: String,
  source: String,
  link: String,
  image: String,
  originalPrice: String
}, { timestamps: true });

export default mongoose.model('Wishlist', wishlistSchema);
