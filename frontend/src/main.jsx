import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import './style.css';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Cart from './pages/Cart.jsx';
import History from './pages/History.jsx';
import './i18n';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={<PrivateRoute><Dashboard /></PrivateRoute>}
          />

          <Route
            path="/wishlist"
            element={<PrivateRoute><Wishlist /></PrivateRoute>}
          />

          <Route
            path="/cart"
            element={<PrivateRoute><Cart /></PrivateRoute>}
          />

          <Route
            path="/history"
            element={<PrivateRoute><History /></PrivateRoute>}
          />
        </Routes>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 2500,
            style: {
              background: '#0f172a',
              color: '#fff',
              borderRadius: '16px',
              padding: '14px 18px',
              fontWeight: '700',
              boxShadow: '0 15px 40px rgba(0,0,0,0.25)'
            }
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(<App />);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}