import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-circle circle-one"></div>
      <div className="login-bg-circle circle-two"></div>

      <div className="login-card">
        <div className="login-icon">
          <ShoppingBag size={34} />
        </div>

        <h1>Welcome Back</h1>
        <p>Login to compare prices, track deals, and manage your wishlist.</p>

        <form onSubmit={submit}>
          <div className="input-group">
            <Mail size={18} />
            <input
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <Lock size={18} />
            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button className="login-btn">Login</button>
        </form>

        <p className="auth-switch">
          New user? <Link to="/register">Create account</Link>
        </p>
      </div>
    </div>
  );
}