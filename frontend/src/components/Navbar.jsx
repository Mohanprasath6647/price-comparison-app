import {
  Heart,
  LayoutDashboard,
  LogOut,
  Search,
  ShoppingCart,
  History,
  Bell
} from 'lucide-react';

import {
  Link,
  useNavigate
} from 'react-router-dom';

import {
  useEffect,
  useState
} from 'react';

import { useAuth } from '../context/AuthContext.jsx';
import { useTranslation } from 'react-i18next';

import {
  getNotifications,
  markNotificationsRead
} from '../api/client.js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const loadNotifications = async () => {
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = async () => {
    setShowNotifications(!showNotifications);

    if (unreadCount > 0) {
      await markNotificationsRead();
      await loadNotifications();
    }
  };

  return (
    <nav className="navbar">

      <Link className="brand premium-brand" to="/dashboard">
        <div className="brand-logo">
          <Search size={22} />
        </div>

        <div className="brand-text">
          <h2>PriceWise</h2>
          <span>Smart Price Compare</span>
        </div>
      </Link>

      <div className="navlinks">

        <Link to="/dashboard">
          <LayoutDashboard size={18} />
          {t('home')}
        </Link>

        <Link to="/wishlist">
          <Heart size={18} />
          {t('wishlist')}
        </Link>

        <Link to="/cart">
          <ShoppingCart size={18} />
          {t('cart')}
        </Link>

        <Link to="/history">
          <History size={18} />
          {t('history')}
        </Link>

        <div className="notification-wrapper">
          <button
            className="notification-btn"
            onClick={handleNotificationClick}
          >
            <Bell size={18} />
            Alerts

            {unreadCount > 0 && (
              <span className="notify-count">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <h4>Notifications</h4>

              {notifications.length === 0 ? (
                <p className="empty-notify">
                  No notifications
                </p>
              ) : (
                notifications.map((item) => (
                  <div className="notify-item" key={item._id}>
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <small>
                      {new Date(item.createdAt).toLocaleString()}
                    </small>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="nav-lang">
          <select
            className="lang-dropdown"
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
          >
            <option value="en">🇺🇸 English</option>
            <option value="ta">🇮🇳 தமிழ்</option>
            <option value="hi">🇮🇳 हिंदी</option>
          </select>
        </div>

        <span className="username">
          👋 {t('hello')}, {user?.name}
        </span>

        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <LogOut size={18} />
          {t('logout')}
        </button>

      </div>
    </nav>
  );
}