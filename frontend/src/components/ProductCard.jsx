import {
  Heart,
  Star,
  ExternalLink,
  ShoppingCart
} from 'lucide-react';

import api, {
  addToCart
} from '../api/client.js';

import toast from 'react-hot-toast';

export default function ProductCard({
  product,
  onSaved
}) {

  // WISHLIST
  const save = async () => {
    try {
      await api.post('/wishlist', product);
      onSaved?.();
      toast.success('Added to Wishlist ❤️');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to wishlist');
    }
  };

  // CART
  const cart = async () => {
    try {
      await addToCart(product);
      toast.success('Added to Cart 🛒');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  return (

    <div className="product-card">

      <img
        src={
          product.image ||
          'https://placehold.co/600x400?text=Product'
        }
        alt={product.title}
      />

      <div className="product-body">

        <p className="source">
          {product.source}
        </p>

        <h3>
          {product.title}
        </h3>

        <div className="product-meta">

          <strong>
            {product.price}
          </strong>

          <span>
            <Star size={16}/>
            {' '}
            {product.rating}
            {' '}
            ({product.reviews})
          </span>

        </div>

        <div className="card-actions">

          {/* WISHLIST */}
          <button onClick={save}>
            <Heart size={17}/>
            Wishlist
          </button>

          {/* CART */}
          <button onClick={cart}>
            <ShoppingCart size={17}/>
            Cart
          </button>

          {/* VIEW */}
          <a
            href={product.link}
            target="_blank"
            rel="noreferrer"
          >
            View
            <ExternalLink size={16}/>
          </a>

        </div>

      </div>

    </div>
  );
}