import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, ShoppingBag } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      padding: '15px 0', background: '#fff', borderBottom: '1px solid #f1f5f9',
      position: 'sticky', top: 0, zIndex: 1000
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px', height: '28px', background: 'var(--primary)',
            borderRadius: '4px', display: 'flex', justifyContent: 'center',
            alignItems: 'center', color: '#fff', padding: '2px'
          }}>
            <ShoppingBag size={18} />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.5px' }}>
            yourpic
          </span>
        </Link>

        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
          <Link to="/about" style={{ fontWeight: 500, color: 'var(--text-main)', textDecoration: 'none', fontSize: '1rem' }}>À propos</Link>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <Link to="/orders" style={{ fontWeight: 500, color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShoppingBag size={18} /> Mes Commandes
              </Link>
              <Link to="/settings" style={{ fontWeight: 500, color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={18} /> Paramètres
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '10px', paddingLeft: '20px', borderLeft: '1px solid #f1f5f9' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary)' }}>{user.full_name.split(' ')[0]}</span>
                <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, fontSize: '0.9rem' }}>
                  <LogOut size={18} /> Quitter
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <Link to="/register" style={{
                padding: '10px 25px', borderRadius: '10px', border: '1px solid var(--secondary)',
                color: 'var(--secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem'
              }}>
                S'inscrire
              </Link>
              <Link to="/login" style={{
                padding: '10px 25px', borderRadius: '10px', background: 'var(--primary)',
                color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem'
              }}>
                Se connecter
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
