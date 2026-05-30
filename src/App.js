import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useSearchParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PostDetail from './pages/PostDetail';
import PostEditor from './pages/PostEditor';
import Profile from './pages/Profile';
import './index.css';

function Layout() {
  const navigate = useNavigate();
  const [, setParams] = useSearchParams();

  const handleSearch = (q) => {
    if (q.trim()) setParams({ q: q.trim() });
    else setParams({});
    navigate(`/?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <>
      <Navbar onSearch={handleSearch} />
      <Routes>
        <Route path="/"               element={<Home />} />
        <Route path="/login"          element={<Login />} />
        <Route path="/register"       element={<Register />} />
        <Route path="/post/:slug"     element={<PostDetail />} />
        <Route path="/create"         element={<PostEditor />} />
        <Route path="/edit/:id"       element={<PostEditor />} />
        <Route path="/profile/:username" element={<Profile />} />
        <Route path="*"               element={<NotFound />} />
      </Routes>
    </>
  );
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="text-center">
        <div style={{ fontSize: '4rem', marginBottom: 16 }}>🌿</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 8 }}>Page not found</h2>
        <p style={{ color: 'var(--text3)', marginBottom: 24 }}>This page doesn't exist or was moved.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Home</button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#fff',
              color: '#1a1a18',
              border: '1px solid rgba(0,0,0,0.08)',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: '0.875rem',
              fontWeight: 500,
            },
            success: { iconTheme: { primary: '#2d7d52', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#e05c6a', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
