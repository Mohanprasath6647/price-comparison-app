import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  Scale,
  Heart,
  Bell,
  ArrowRight,
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Camera,
  Mic,
  MicOff,
  Tv,
  Gamepad2,
  Clock3,
  Trash2,
  Download,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar.jsx';
import ProductCard from '../components/ProductCard.jsx';
import CameraSearchModal from '../components/CameraSearchModal.jsx';
import api, {
  clearSearchHistory,
  getPriceAlerts,
  getSearchHistory
} from '../api/client.js';

const CATEGORY_DATA = [
  {
    name: 'Mobiles',
    icon: Smartphone,
    brands: ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Vivo', 'Oppo', 'Realme']
  },
  {
    name: 'Laptops',
    icon: Laptop,
    brands: ['Apple', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer']
  },
  {
    name: 'Headphones',
    icon: Headphones,
    brands: ['Sony', 'JBL', 'boAt', 'Samsung', 'Apple']
  },
  {
    name: 'Smart Watches',
    icon: Watch,
    brands: ['Apple', 'Samsung', 'Noise', 'boAt', 'Garmin']
  },
  {
    name: 'Cameras',
    icon: Camera,
    brands: ['Canon', 'Sony', 'Nikon', 'Fujifilm']
  },
  {
    name: 'Smart TV',
    icon: Tv,
    brands: ['Samsung', 'LG', 'Sony', 'Xiaomi', 'OnePlus']
  },
  {
    name: 'Gaming',
    icon: Gamepad2,
    brands: ['Sony PlayStation', 'Xbox', 'Nintendo', 'Asus ROG', 'Logitech']
  }
];

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchInputRef = useRef(null);
  const resultsSectionRef = useRef(null);
  const recognitionRef = useRef(null);

  const [query, setQuery] = useState(searchParams.get('q') || 'iphone 15');
  const [lastSearchedQuery, setLastSearchedQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [searchMeta, setSearchMeta] = useState(null);
  const [selectedStore, setSelectedStore] = useState('ALL');
  const [sortBy, setSortBy] = useState('lowest');
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [message, setMessage] = useState(
    'Search any product above to compare real-time store prices, availability, and deals.'
  );

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [alertsPreview, setAlertsPreview] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);

  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [voiceNotice, setVoiceNotice] = useState('');

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const data = await getSearchHistory();
      setHistoryItems(Array.isArray(data) ? data : []);
    } catch {
      // Ignore silent history fetch failures
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const executeSearch = async (searchText, { scrollToResults = true } = {}) => {
    const trimmed = String(searchText || '').trim();
    if (!trimmed) {
      toast.error('Please enter a product name to search');
      searchInputRef.current?.focus();
      return;
    }

    setQuery(trimmed);
    setLastSearchedQuery(trimmed);
    setLoading(true);
    setSearchError('');
    setMessage('');
    setSearchMeta(null);
    setSelectedStore('ALL');

    try {
      const { data } = await api.get('/products/search', {
        params: { q: trimmed }
      });

      const list = Array.isArray(data.products) ? data.products : [];
      setProducts(list);
      setSearchMeta(data.meta || null);

      if (data.message) {
        setMessage(data.message);
      } else if (list.length === 0) {
        setMessage(`No live store offers found for "${data.query}".`);
      } else {
        const storesCount = Object.keys(data.meta?.storeBreakdown || {}).length;
        const lowestText = data.meta?.lowestPrice
          ? ` • Lowest price: ₹${data.meta.lowestPrice.toLocaleString('en-IN')}`
          : '';
        setMessage(
          `Found ${data.count} live results across ${storesCount} stores for "${data.query}"${lowestText}`
        );
      }

      loadHistory();

      if (scrollToResults) {
        setTimeout(() => {
          resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        (!err.response
          ? 'Cannot reach the backend server. Please check your internet connection or start the local backend.'
          : 'Product search failed. Please try again.');
      setSearchError(errMsg);
      setMessage(errMsg);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Automatically restore & run search if navigated from /history?q=...
  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam && qParam.trim()) {
      executeSearch(qParam, { scrollToResults: true });
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    executeSearch(query, { scrollToResults: true });
  };

  const availableStores = useMemo(() => {
    return Object.entries(
      products.reduce((acc, item) => {
        const store = item.source || 'Other';
        acc[store] = (acc[store] || 0) + 1;
        return acc;
      }, {})
    );
  }, [products]);

  const displayedProducts = useMemo(() => {
    const filtered =
      selectedStore === 'ALL'
        ? [...products]
        : products.filter((p) => (p.source || 'Other') === selectedStore);

    if (sortBy === 'highest') {
      filtered.sort((a, b) => (b.numericPrice || 0) - (a.numericPrice || 0));
    } else if (sortBy === 'rating') {
      filtered.sort(
        (a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0)
      );
    } else {
      filtered.sort((a, b) => {
        if (a.numericPrice && b.numericPrice) return a.numericPrice - b.numericPrice;
        if (a.numericPrice) return -1;
        if (b.numericPrice) return 1;
        return 0;
      });
    }
    return filtered;
  }, [products, selectedStore, sortBy]);

  const handleCheckPriceAlerts = async () => {
    try {
      const alerts = await getPriceAlerts();
      if (!Array.isArray(alerts) || alerts.length === 0) {
        setAlertsPreview({
          info: 'No wishlist price alerts yet. Save a product to your wishlist to track price drops.'
        });
      } else {
        setAlertsPreview({ items: alerts });
      }
      toast.success('Checked wishlist price alerts');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load price alerts');
    }
  };

  const handleClearHistory = async () => {
    try {
      await clearSearchHistory();
      setHistoryItems([]);
      toast.success('Search history cleared');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to clear history');
    }
  };

  useEffect(() => {
    const map = { en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN' };
    if (map[i18n.language]) setVoiceLang(map[i18n.language]);
  }, [i18n.language]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleVoiceSearch = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const msg = 'Voice search is not supported in this browser. Please use Chrome or Edge on desktop or Android.';
      setVoiceNotice(msg);
      toast.error(msg);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceNotice(`Listening (${voiceLang === 'ta-IN' ? 'Tamil' : voiceLang === 'hi-IN' ? 'Hindi' : 'English'})... Speak a product name now.`);
      };

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
        if (transcript) {
          setQuery(transcript);
          setVoiceNotice(`Recognized: "${transcript}" — edit if needed or press Search.`);
          setTimeout(() => searchInputRef.current?.focus(), 60);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceNotice('Microphone permission was denied. Please allow microphone access in your browser settings.');
        } else if (event.error === 'no-speech') {
          setVoiceNotice('No speech was detected. Please tap the mic and try speaking clearly.');
        } else if (event.error === 'audio-capture') {
          setVoiceNotice('No microphone was found on this device.');
        } else {
          setVoiceNotice(`Voice recognition error (${event.error}). Please try again.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Unable to start voice search in this browser.');
    }
  };

  const handleInstallPwa = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
      return;
    }
    toast('Open in Android Chrome → Menu (⋮) → Install app', { icon: '📱' });
  };

  return (
    <>
      <Navbar />

      <main className="pw-main">
        <div className="pw-container">
          {/* 1. TOP HERO + PRIMARY SEARCH BAR (ABOVE TOTAL RESULTS) */}
          <section className="pw-hero-search">
            <div className="pw-hero-grid">
              <div className="pw-hero-copy">
                <h1>
                  Compare Prices. <span>Save More.</span>
                </h1>
                <p>
                  Find real-time prices across online stores, compare deals, and jump straight to the lowest offer.
                </p>
                <div className="pw-hero-chips">
                  <span className="pw-hero-chip">Real Store Links</span>
                  <span className="pw-hero-chip">Lowest Price Highlighted</span>
                  <span className="pw-hero-chip">Wishlist &amp; Cart</span>
                </div>
              </div>

              <div className="pw-search-panel">
                <form className="pw-search-bar" onSubmit={handleSearchSubmit}>
                  <Search size={19} color="#64748b" />
                  <input
                    id="pw-search-input"
                    ref={searchInputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    aria-label="Search product"
                  />
                  {query && (
                    <button
                      type="button"
                      className="pw-clear-btn"
                      onClick={() => {
                        setQuery('');
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={`pw-icon-action ${isListening ? 'listening' : ''}`}
                    onClick={toggleVoiceSearch}
                    title="Voice Search (English, Tamil, Hindi)"
                    aria-label="Voice Search"
                  >
                    {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                  </button>
                  <button
                    type="button"
                    className="pw-icon-action"
                    onClick={() => setCameraModalOpen(true)}
                    title="Camera & Image Search"
                    aria-label="Camera Search"
                  >
                    <Camera size={17} />
                  </button>
                  <button
                    type="submit"
                    className="pw-search-submit"
                    disabled={loading}
                  >
                    {loading ? t('searching') : t('search')}
                  </button>
                </form>

                {(isListening || voiceNotice) && (
                  <div className="pw-voice-status">
                    <span>{voiceNotice}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <select
                        value={voiceLang}
                        onChange={(e) => setVoiceLang(e.target.value)}
                        aria-label="Voice recognition language"
                      >
                        <option value="en-IN">English</option>
                        <option value="ta-IN">தமிழ் (Tamil)</option>
                        <option value="hi-IN">हिंदी (Hindi)</option>
                      </select>
                      {!isListening && query.trim() && (
                        <button
                          type="button"
                          onClick={() => executeSearch(query, { scrollToResults: true })}
                          style={{
                            border: 0,
                            background: '#0d9488',
                            color: '#fff',
                            borderRadius: '999px',
                            padding: '4px 10px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Search Now
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="pw-controls-row">
                  <select
                    className="pw-select-pill"
                    value={selectedStore}
                    onChange={(e) => setSelectedStore(e.target.value)}
                    aria-label="Filter by store"
                  >
                    <option value="ALL">
                      All Stores ({products.length})
                    </option>
                    {availableStores.map(([storeName, count]) => (
                      <option key={storeName} value={storeName}>
                        {storeName} ({count})
                      </option>
                    ))}
                  </select>

                  <select
                    className="pw-select-pill"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort products"
                  >
                    <option value="lowest">Sort by: Lowest Price</option>
                    <option value="highest">Sort by: Highest Price</option>
                    <option value="rating">Sort by: Top Rated</option>
                  </select>

                  <span className="pw-total-pill">
                    {t('total')}: {displayedProducts.length}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. SEARCH RESULTS & STORE COMPARISON (IMMEDIATELY BELOW SEARCH BAR) */}
          <section id="pw-results-section" ref={resultsSectionRef} className="pw-section">
            <div className="pw-section-head">
              <div>
                <h2>
                  {lastSearchedQuery
                    ? `Search Results for "${lastSearchedQuery}"`
                    : 'Store Comparison Results'}
                </h2>
                <p>{message}</p>
                {searchMeta?.activeProviders?.length > 0 && (
                  <p>
                    Sources: {searchMeta.activeProviders.join(', ')} • Updated:{' '}
                    {new Date(searchMeta.lastUpdated).toLocaleString()}
                  </p>
                )}
              </div>
              {searchError && (
                <button
                  type="button"
                  className="pw-filter-chip active"
                  onClick={() => executeSearch(lastSearchedQuery || query)}
                >
                  Retry Search
                </button>
              )}
            </div>

            {availableStores.length > 0 && (
              <div className="pw-filter-bar">
                <button
                  type="button"
                  className={`pw-filter-chip ${selectedStore === 'ALL' ? 'active' : ''}`}
                  onClick={() => setSelectedStore('ALL')}
                >
                  All Stores ({products.length})
                </button>
                {availableStores.map(([storeName, count]) => (
                  <button
                    type="button"
                    key={storeName}
                    className={`pw-filter-chip ${selectedStore === storeName ? 'active' : ''}`}
                    onClick={() => setSelectedStore(storeName)}
                  >
                    {storeName} ({count})
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <p className="message">Fetching live store offers...</p>
            ) : displayedProducts.length > 0 ? (
              <div className="pw-results-grid">
                {displayedProducts.map((p, i) => (
                  <ProductCard key={p.productId || `${p.source}-${i}`} product={p} />
                ))}
              </div>
            ) : (
              !searchError &&
              lastSearchedQuery && (
                <p className="message">
                  No offers matched your current selection. Try another query or reset the store filter.
                </p>
              )
            )}
          </section>

          {/* 3. HOW PRICEWISE WORKS (4 INTERACTIVE CARDS) */}
          <section className="pw-section">
            <div className="pw-section-head">
              <div>
                <h2>How PriceWise Works</h2>
                <p>Click any step to jump straight to that feature</p>
              </div>
            </div>

            <div className="pw-how-grid">
              <button
                type="button"
                className="pw-how-card"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setTimeout(() => searchInputRef.current?.focus(), 200);
                }}
              >
                <div className="pw-how-left">
                  <div
                    className="pw-how-icon"
                    style={{ background: '#e0f2fe', color: '#0369a1' }}
                  >
                    <Search size={20} />
                  </div>
                  <div>
                    <h3>{t('search')}</h3>
                    <p>Find products across stores</p>
                  </div>
                </div>
                <ArrowRight size={16} color="#0369a1" />
              </button>

              <button
                type="button"
                className="pw-how-card"
                onClick={() => {
                  if (products.length > 0) {
                    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    executeSearch(query, { scrollToResults: true });
                  }
                }}
              >
                <div className="pw-how-left">
                  <div
                    className="pw-how-icon"
                    style={{ background: '#ccfbf1', color: '#0f766e' }}
                  >
                    <Scale size={20} />
                  </div>
                  <div>
                    <h3>{t('comparePrices')}</h3>
                    <p>View lowest deal first</p>
                  </div>
                </div>
                <ArrowRight size={16} color="#0f766e" />
              </button>

              <button
                type="button"
                className="pw-how-card"
                onClick={() => navigate('/wishlist')}
              >
                <div className="pw-how-left">
                  <div
                    className="pw-how-icon"
                    style={{ background: '#fce7f3', color: '#be185d' }}
                  >
                    <Heart size={20} />
                  </div>
                  <div>
                    <h3>{t('saveWishlist')}</h3>
                    <p>Open saved products</p>
                  </div>
                </div>
                <ArrowRight size={16} color="#be185d" />
              </button>

              <button
                type="button"
                className="pw-how-card"
                onClick={handleCheckPriceAlerts}
              >
                <div className="pw-how-left">
                  <div
                    className="pw-how-icon"
                    style={{ background: '#ffedd5', color: '#c2410c' }}
                  >
                    <Bell size={20} />
                  </div>
                  <div>
                    <h3>{t('getAlerts')}</h3>
                    <p>Check wishlist price drops</p>
                  </div>
                </div>
                <ArrowRight size={16} color="#c2410c" />
              </button>
            </div>

            {alertsPreview && (
              <div className="pw-brands-panel" style={{ marginTop: '14px' }}>
                {alertsPreview.info ? (
                  <span style={{ fontSize: '13px', color: '#334155' }}>
                    {alertsPreview.info}
                  </span>
                ) : (
                  <div style={{ width: '100%' }}>
                    <strong style={{ display: 'block', marginBottom: '6px' }}>
                      Wishlist Price Alerts ({alertsPreview.items.length})
                    </strong>
                    {alertsPreview.items.map((al, idx) => (
                      <div key={idx} style={{ fontSize: '13px', color: '#0f172a', marginBottom: '4px' }}>
                        • {al.message}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 4. TRENDING CATEGORIES & RECOMMENDED BRANDS */}
          <section className="pw-section">
            <div className="pw-section-head">
              <div>
                <h2>{t('trending')}</h2>
                <p>Select a category to see recommended brands and search live deals</p>
              </div>
              {selectedCategory && (
                <button
                  type="button"
                  className="pw-filter-chip"
                  onClick={() => setSelectedCategory(null)}
                >
                  Back to Categories
                </button>
              )}
            </div>

            <div className="pw-cat-grid">
              {CATEGORY_DATA.map((cat) => {
                const Icon = cat.icon;
                const active = selectedCategory?.name === cat.name;
                return (
                  <button
                    type="button"
                    key={cat.name}
                    className={`pw-cat-card ${active ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    <div className="pw-cat-icon">
                      <Icon size={20} />
                    </div>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {selectedCategory && (
              <div className="pw-brands-panel">
                <strong style={{ fontSize: '13px', color: '#0f172a' }}>
                  Popular {selectedCategory.name} Brands:
                </strong>
                {selectedCategory.brands.map((brand) => (
                  <button
                    type="button"
                    key={brand}
                    className="pw-brand-pill"
                    onClick={() =>
                      executeSearch(`${brand} ${selectedCategory.name}`, {
                        scrollToResults: true
                      })
                    }
                  >
                    {brand}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 5. INTERACTIVE SEARCH HISTORY (RESTORE PREVIOUS RESULTS) */}
          <section className="pw-history-strip">
            <div className="pw-section-head">
              <div>
                <h2>Your Search History</h2>
                <p>Click any previous search to restore and reload its live results</p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Link to="/history" className="pw-filter-chip" style={{ textDecoration: 'none' }}>
                  View Full History
                </Link>
                {historyItems.length > 0 && (
                  <button
                    type="button"
                    className="pw-filter-chip"
                    onClick={handleClearHistory}
                  >
                    <Trash2 size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    Clear History
                  </button>
                )}
              </div>
            </div>

            {historyLoading ? (
              <p className="message">Loading recent searches...</p>
            ) : historyItems.length === 0 ? (
              <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                No search history yet. Search for a product above to save it here.
              </p>
            ) : (
              <div className="pw-history-list">
                {historyItems.slice(0, 8).map((item) => (
                  <button
                    type="button"
                    key={item._id}
                    className="pw-history-pill"
                    onClick={() =>
                      executeSearch(item.keyword, { scrollToResults: true })
                    }
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <Clock3 size={16} color="#0d9488" />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.keyword}
                        </strong>
                        <small>{new Date(item.createdAt).toLocaleDateString()}</small>
                      </div>
                    </div>
                    <ChevronRight size={16} color="#64748b" />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="pw-footer">
        <div className="pw-footer-inner">
          <div>
            <strong style={{ color: '#ffffff', fontSize: '16px' }}>PriceWise</strong>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>
              Smart Price. Smart Choice. © 2026 PriceWise.
            </div>
          </div>

          <div className="pw-footer-links">
            <Link to="/dashboard">{t('home')}</Link>
            <Link to="/wishlist">{t('wishlist')}</Link>
            <Link to="/cart">{t('cart')}</Link>
            <Link to="/history">{t('history')}</Link>
          </div>

          <button
            type="button"
            className="pw-install-btn"
            onClick={handleInstallPwa}
          >
            <Download size={15} />
            Install App
          </button>
        </div>
      </footer>
      <CameraSearchModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onSearch={(detectedQuery) => executeSearch(detectedQuery, { scrollToResults: true })}
      />
    </>
  );
}
