import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Register failed');
    }
  };

  return (
    <div className="register-page">
      <div className="register-bg-circle register-circle-one"></div>
      <div className="register-bg-circle register-circle-two"></div>

      <div className="register-card">
        <div className="register-icon">
          <ShoppingBag size={34} />
        </div>

        <h1>Create Account</h1>
        <p>Join PriceWise and start saving your favourite deals.</p>

        <form onSubmit={submit}>
          <div className="input-group">
            <User size={18} />
            <input
              placeholder="Full name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </div>

          <div className="input-group">
            <Mail size={18} />
            <input
              placeholder="Email address"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          <div className="input-group">
            <Lock size={18} />
            <input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button className="register-btn">
            Register
          </button>
        </form>

        <p className="auth-switch">
          Already have account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}