import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { getCart, deleteCart, updateCartQty } from '../api/client';
import toast from 'react-hot-toast';

export default function Cart() {

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCart = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getCart();
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const changeQty = async (item, delta) => {
    const nextQty = (item.quantity || 1) + delta;
    if (nextQty < 1) return;
    try {
      await updateCartQty(item._id, nextQty);
      loadCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeItem = async (id) => {
    try {
      await deleteCart(id);
      toast.success('Removed from cart');
      loadCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove item');
    }
  };

  useEffect(() => {

    loadCart();

  }, []);

  const total = items.reduce((sum, item) => {

    const price =
      parseInt(
        String(item.price).replace(/[^\d]/g, '')
      ) || 0;

    return sum + price * (item.quantity || 1);

  }, 0);

  return (

    <div className="cart-page">

      <div className="cart-container">

        <Link
          to="/"
          className="back-home"
        >
          ← Back to Home
        </Link>

        <div className="cart-header">

          <div>

            <h1>
              My Cart
            </h1>

            <p>
              Review your selected products before checkout.
            </p>

          </div>

          <div className="cart-summary">

            <ShoppingBag size={26} />

            <span>
              {items.length} Items
            </span>

          </div>

        </div>

        <div className="cart-total">
          Total Amount: ₹{total}
        </div>

        {loading ? (
          <p className="message">Loading cart...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : items.length === 0 ? (

          <div className="empty-cart">

            <h2>
              Your cart is empty
            </h2>

            <p>
              Add products to cart and compare your best deals.
            </p>

          </div>

        ) : (

          <div className="cart-grid">

            {items.map((item) => (

              <div
                className="cart-card"
                key={item._id}
              >

                <div className="cart-image">

                  <img
                    src={item.image || 'https://placehold.co/600x400?text=Product'}
                    alt={item.title}
                  />

                </div>

                <div className="cart-info">

                  <span className="cart-source">
                    {item.source}
                  </span>

                  <h3>
                    {item.title}
                  </h3>

                  <div className="cart-details">

                    <strong>
                      {item.price}
                    </strong>

                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => changeQty(item, -1)}
                        style={{ padding: '2px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      Qty: {item.quantity || 1}
                      <button
                        type="button"
                        onClick={() => changeQty(item, 1)}
                        style={{ padding: '2px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </span>

                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item._id)}
                  >

                    <Trash2 size={16} />

                    Remove

                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}