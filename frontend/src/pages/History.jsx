import { useEffect, useState } from 'react';
import { getSearchHistory, deleteSearchHistory, clearSearchHistory } from '../api/client';
import { Link } from 'react-router-dom';
import {
  Search,
  Clock3,
  ArrowLeft,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function History() {

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getSearchHistory();
      setHistory(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load search history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDeleteItem = async (id) => {
    try {
      await deleteSearchHistory(id);
      toast.success('History item deleted');
      loadHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete item');
    }
  };

  const handleClearAll = async () => {
    try {
      await clearSearchHistory();
      toast.success('Search history cleared');
      setHistory([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to clear history');
    }
  };

  return (
    <div className="history-page">

      <div className="history-bg history-bg-one"></div>
      <div className="history-bg history-bg-two"></div>

      <div className="history-container">

        <Link to="/" className="back-home modern-back">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="history-header">

          <div>
            <span className="history-badge">
              <Search size={15} />
              Recent Searches
            </span>

            <h1>Search History</h1>

            <p>
              Track your recently searched products and revisit them instantly.
            </p>
          </div>

          <div className="history-count-card">
            <h2>{history.length}</h2>
            <span>Total Searches</span>
            {history.length > 0 && (
              <button
                type="button"
                className="remove-btn"
                onClick={handleClearAll}
                style={{ marginTop: '10px', width: '100%', justifyContent: 'center' }}
              >
                <Trash2 size={14} /> Clear All
              </button>
            )}
          </div>

        </div>

        {loading && <p className="message">Loading search history...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && history.length === 0 && (
          <p className="message">No search history yet.</p>
        )}

        <div className="history-grid">

          {history.map((item, index) => (

            <div
              className="history-card modern-history-card"
              key={item._id}
              style={{
                animationDelay: `${index * 0.08}s`
              }}
            >

              <div className="history-icon">
                <Search size={20} />
              </div>

              <div className="history-content" style={{ flex: 1 }}>
                <h3>{item.keyword}</h3>

                <div className="history-time">
                  <Clock3 size={15} />

                  <small>
                    {new Date(item.createdAt).toLocaleString()}
                  </small>
                </div>
              </div>

              <button
                type="button"
                className="remove-btn"
                onClick={() => handleDeleteItem(item._id)}
                aria-label="Delete search item"
                style={{ padding: '8px 10px' }}
              >
                <Trash2 size={15} />
              </button>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}