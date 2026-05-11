import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userData = await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      console.error("Login Error:", err);
      const msg = err.response?.data?.detail || "Erreur de connexion. Veuillez vérifier vos identifiants.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <div className="auth-sidebar" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1544457070-4cd773b4d71e?q=80&w=2000&auto=format&fit=crop')` }}>
        <div className="auth-sidebar-content">
          <h1 className="brand" style={{ fontSize: '3rem', color: 'white', marginBottom: '10px' }}>Yourpic</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
            Chaque image mérite un cadre d'exception.<br />
            Accédez à votre espace créatif.
          </p>
        </div>
      </div>

      <div className="auth-form-container">
        <div className="auth-form-card fade-in">
          <div style={{ marginBottom: '40px' }}>
            <h2 className="section-title" style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Re-<span>bienvenue</span></h2>
            <p style={{ color: 'var(--text-secondary)' }}>Connectez-vous pour continuer vos projets.</p>
          </div>

          {error && (
            <div style={{ padding: '15px', background: '#fee2e2', color: '#dc2626', borderRadius: '12px', marginBottom: '25px', fontSize: '0.9rem', fontWeight: 600 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: 600, color: '#4a4a4a', fontSize: '0.9rem', marginBottom: '8px' }}>Email</label>
              <input
                type="email" required
                style={{ width: '100%', padding: '16px', borderRadius: '15px', border: '1.5px solid #f0e4d5', background: 'white', outline: 'none', fontSize: '1rem' }}
                placeholder="marie@email.com"
                value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: 600, color: '#4a4a4a', fontSize: '0.9rem' }}>Mot de passe</label>
                <a href="#" style={{ color: 'var(--accent)', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 600 }}>Oublié ?</a>
              </div>
              <input
                type="password" required
                style={{ width: '100%', padding: '16px', borderRadius: '15px', border: '1.5px solid #f0e4d5', background: 'white', outline: 'none', fontSize: '1rem' }}
                placeholder="••••••••"
                value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '18px', fontSize: '1.1rem' }}>
              {loading ? 'Connexion en cours...' : 'Accéder à mon atelier'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '40px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Pas encore membre ? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 800, textDecoration: 'none' }}>Créer un profil</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
