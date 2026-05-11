import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    ShoppingBag,
    Package,
    DollarSign,
    Ticket,
    Settings as SettingsIcon,
    LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/',            label: 'Tableau de bord', icon: LayoutDashboard },
        { path: '/clients',     label: 'Clients',          icon: Users },
        { path: '/orders',      label: 'Commandes',        icon: ShoppingBag },
        { path: '/products',    label: 'Produits',         icon: Package },
        { path: '/payments',    label: 'Paiements',        icon: DollarSign },
        { path: '/promotions',  label: 'Promotions',       icon: Ticket },
        { path: '/settings',    label: 'Configuration',    icon: SettingsIcon },
    ];

    return (
        <aside>
            {/* Logo */}
            <div style={{ marginBottom: '32px', padding: '0 8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '34px', height: '34px',
                        background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontSize: '1rem', fontWeight: 800,
                        flexShrink: 0
                    }}>
                        F
                    </div>
                    <div>
                        <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#1e3a8a', lineHeight: 1.2 }}>
                            Admin Panel
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 500 }}>
                            Custom Frame
                        </div>
                    </div>
                </div>
            </div>

            {/* Label */}
            <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: '8px' }}>
                Navigation
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {navItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '9px 12px',
                            borderRadius: '10px',
                            textDecoration: 'none',
                            color: isActive ? '#ffffff' : '#64748b',
                            background: isActive ? '#1e3a8a' : 'transparent',
                            fontWeight: isActive ? 600 : 500,
                            fontSize: '0.875rem',
                            transition: 'all 0.15s ease',
                        })}
                        onMouseEnter={e => {
                            if (!e.currentTarget.classList.contains('active')) {
                                e.currentTarget.style.background = '#f1f5f9';
                                e.currentTarget.style.color = '#334155';
                            }
                        }}
                        onMouseLeave={e => {
                            if (e.currentTarget.getAttribute('aria-current') !== 'page') {
                                e.currentTarget.style.background = '';
                                e.currentTarget.style.color = '';
                            }
                        }}
                    >
                        <item.icon size={17} strokeWidth={1.8} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Divider */}
            <div style={{ borderTop: '1px solid #e2e8f0', margin: '20px 0 16px' }} />

            {/* User + Logout */}
            {user && (
                <div style={{ padding: '0 4px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', borderRadius: '10px', background: '#f8fafc' }}>
                        <div style={{
                            width: '32px', height: '32px', borderRadius: '50%',
                            background: '#eff6ff', color: '#1e3a8a',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: '0.8125rem', flexShrink: 0
                        }}>
                            {user.full_name ? user.full_name[0].toUpperCase() : 'A'}
                        </div>
                        <div style={{ overflow: 'hidden', flex: 1 }}>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {user.full_name || 'Administrateur'}
                            </div>
                            <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>Admin</div>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={handleLogout}
                style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    transition: 'all 0.15s ease',
                    fontFamily: 'inherit',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
            >
                <LogOut size={17} strokeWidth={1.8} />
                Déconnexion
            </button>
        </aside>
    );
};

export default AdminSidebar;
