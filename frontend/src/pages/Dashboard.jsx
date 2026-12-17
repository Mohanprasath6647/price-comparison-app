import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import ProductCard from '../components/ProductCard.jsx';
import api from '../api/client.js';
import { useTranslation } from 'react-i18next';

export default function Dashboard() {
  const [query, setQuery] = useState('iphone 15');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { t, i18n } = useTranslation();
  const [message, setMessage] = useState(
    'Search any product to compare online price, rating, and store details.'
  );

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data } = await api.get('/products/search', {
        params: { q: query }
      });

      setProducts(data.products);
      setMessage(`${data.count} results found for “${data.query}”`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const quickSearch = (text) => {
    setQuery(text);
    scrollToSearch();
  };

  const scrollToSearch = () => {
    document.getElementById('search-section')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  const sorted = [...products].sort(
    (a, b) => parseFloat(String(b.rating)) - parseFloat(String(a.rating))
  );

  return (
    <>
      <Navbar />

      <main className="home-page">
        <div className="container">

          <div className="price-alert-banner">
            🔥 Live Deal Alert: iPhone 15 price dropped by ₹5,000 | MacBook Air trending now!
          </div>

          <section className="hero premium-hero">
            <div>
              <span className="badge">
                Smart Price Comparison Platform
              </span>

              <h1>{t('welcome')}</h1>
<p>{t('searchDescription')}</p>
              
              <div className="hero-actions">
                <button onClick={scrollToSearch}>
                  🔍 Compare Products
                </button>

                <button
                  className="outline-btn"
                  onClick={scrollToHowItWorks}
                >
                  ⚡ View Workflow
                </button>
              </div>
            </div>

            <div className="hero-card hero-image-card">
              <img
                src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                alt="shopping"
              />

            <h3>{t('total')}</h3>

              <strong>{products.length}</strong>

              <p>Best rated products shown first.</p>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <h2>10K+</h2>
              <p>Products</p>
            </div>

            <div className="stat-card">
              <h2>5K+</h2>
              <p>Users</p>
            </div>

            <div className="stat-card">
              <h2>1M+</h2>
              <p>Comparisons</p>
            </div>

            <div className="stat-card">
              <h2>99%</h2>
              <p>Best Price Accuracy</p>
            </div>
          </section>

          <section className="category-section">
            <div className="section-title">
              <h2>Trending Categories</h2>
              <p>Search popular categories quickly</p>
            </div>

            <div className="category-grid">
              {[
                'Mobiles',
                'Laptops',
                'Headphones',
                'Smart Watches',
                'Cameras'
              ].map((cat) => (
                <button
                  type="button"
                  className="category-card"
                  key={cat}
                  onClick={() => quickSearch(cat)}
                >
                  <span>🛒</span>
                  <h3>{cat}</h3>
                  <p>Best deals available</p>
                </button>
              ))}
            </div>
          </section>

          <form
            id="search-section"
            className="search-box"
            onSubmit={search}
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
            />

            <button disabled={loading}>
              {loading ? t('searching') : t('search')}
            </button>
          </form>

          <p className="message">{message}</p>

          <section id="how-it-works" className="how-section">
            <div className="section-title">
              <h2>How PriceWise Works</h2>
              <p>Simple steps to find your best product deal.</p>
            </div>

            <div className="how-grid">
              <div className="how-card">
                <span>🔍</span>
                <h3>{t('search')}</h3>
                <p>
                  Enter any product name like iPhone, laptop, watch,
                  or headphones.
                </p>
              </div>

              <div className="how-card">
                <span>⚖️</span>
               <h3>{t('comparePrices')}</h3>
                <p>
                  Compare price, rating, reviews, and stores easily.
                </p>
              </div>

              <div className="how-card">
                <span>❤️</span>
               <h3>{t('saveWishlist')}</h3>
                <p>
                  Add products to wishlist and track them later.
                </p>
              </div>

              <div className="how-card">
                <span>🔔</span>
               <h3>{t('getAlerts')}</h3>
                <p>
                  Receive notifications when prices drop.
                </p>
              </div>
            </div>
          </section>

          <section className="featured-section">
            <div className="section-title">
              <h2>Featured Deals</h2>
              <p>Popular products searched by users</p>
            </div>

            <div className="featured-grid">
              {[
                'iPhone 15',
                'MacBook Air',
                'Gaming Laptop',
                'Smart TV'
              ].map((item) => (
                <div className="featured-card" key={item}>
                  <img
                    src={`https://tse1.mm.bing.net/th?q=${encodeURIComponent(
                      item + ' product'
                    )}&w=600&h=400`}
                    alt={item}
                  />

                  <h3>{item}</h3>

                  <span>⭐ Best Choice</span>
                </div>
              ))}
            </div>
          </section>

          <div className="grid">
            {sorted.map((p, i) => (
              <ProductCard
                key={p.productId || i}
                product={p}
              />
            ))}
          </div>
        </div>
        <footer className="footer">

  <div className="footer-grid">

    <div>
      <h2>PriceWise</h2>

      <p>
        Smart MERN stack price comparison platform
        for comparing online product prices,
        ratings, and best deals instantly.
      </p>
    </div>

    <div>
      <h3>Quick Links</h3>

      <Link to="/dashboard">{t('home')}</Link>
      <Link to="/wishlist">{t('wishlist')}</Link>
      <Link to="/cart">{t('cart')}</Link>
      <Link to="/history">{t('history')}</Link>
    </div>

    <div>
      <h3>Categories</h3>

      <p>Mobiles</p>
      <p>Laptops</p>
      <p>Smart Watches</p>
      <p>Headphones</p>
    </div>

    <div>
      <h3>Contact</h3>

      <p>support@pricewise.com</p>
      <p>+91 9876543210</p>
      <p>India</p>
    </div>

  </div>

  <div className="footer-bottom">
    © 2026 PriceWise. All rights reserved.
  </div>

</footer>
      </main>
    </>
  );
}