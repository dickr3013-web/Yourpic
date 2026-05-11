import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell } from 'lucide-react';

const pageTitles = {
    '/':           'Tableau de bord',
    '/clients':    'Clients',
    '/orders':     'Commandes',
    '/products':   'Produits',
    '/payments':   'Paiements',
    '/promotions': 'Promotions',
    '/settings':   'Configuration',
};

const Topbar = () => {
    const { user } = useAuth();
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'Admin Panel';
    const initial = user?.full_name ? user.full_name[0].toUpperCase() : 'A';

    return (
        <header style={{
            height: '60px',
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            width: '100%',
        }}>
            {/* Page title */}
            <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a' }}>
                {title}
            </div>

            {/* Right side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* Bell */}
                <button style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: '#94a3b8', position: 'relative', padding: '6px',
                    borderRadius: '8px', display: 'flex', alignItems: 'center',
                    transition: 'all 0.15s'
                }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#94a3b8'; }}
                >
                    <Bell size={18} strokeWidth={1.8} />
                    <span style={{
                        position: 'absolute', top: '4px', right: '4px',
                        width: '7px', height: '7px',
                        background: '#ef4444', borderRadius: '50%',
                        border: '1.5px solid #fff'
                    }} />
                </button>

                {/* Separator */}
                <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />

                {/* User info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.3 }}>
                            {user?.full_name || 'Administrateur'}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                            {user?.role || 'Admin'}
                        </div>
                    </div>
                    {/* Avatar */}
                    <div style={{
                        width: '34px', height: '34px',
                        background: '#eff6ff',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#1e3a8a', fontWeight: 700, fontSize: '0.875rem',
                        border: '1px solid #bfdbfe'
                    }}>
                        {initial}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
