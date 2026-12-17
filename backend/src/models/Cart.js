import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    productId: String,
    title: String,
    price: String,
    rating: String,
    reviews: String,
    source: String,
    link: String,
    image: String,
    quantity: {
      type: Number,
      default: 1
    }
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);