import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import clientService from '../../services/clientService';
import {
    Plus, Settings as SettingsIcon, Package, CheckCircle, Clock,
    ChevronRight, ShoppingBag, Camera, X, ArrowRight, Aperture,
    LogOut, Bell, Image, Star, Layers, Inbox, Info
} from 'lucide-react';

/* ─────────────────────────────────────────────
   STATUS HELPERS
───────────────────────────────────────────── */
const statusLabel = (status) => {
    const map = {
        draft: 'Brouillon', pending_approval: 'En attente', confirmed: 'Confirmée',
        'en cours': 'En cours', 'en attente de validation': 'En attente',
        livrée: 'Livrée', delivered: 'Livrée', annulée: 'Annulée', cancelled: 'Annulée'
    };
    return map[status] || status;
};

const statusColor = (status) => {
    if (['livrée', 'delivered', 'confirmed'].includes(status)) return { bg: '#d1fae5', color: '#059669' };
    if (['annulée', 'cancelled'].includes(status)) return { bg: '#fee2e2', color: '#dc2626' };
    if (['en cours', 'pending_approval', 'en attente de validation'].includes(status)) return { bg: '#dbeafe', color: '#2563eb' };
    return { bg: '#f1f5f9', color: '#64748b' };
};

/* ─────────────────────────────────────────────
   SLIDE PANEL COMPONENT
───────────────────────────────────────────── */
const SlidePanel = ({ open, onClose, title, icon, accentColor, children }) => {
    useEffect(() => {
        if (open) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    return (
        <>
            {/* Overlay */}
            <div
                onClick={onClose}
                style={{
                    position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
                    backdropFilter: 'blur(4px)', zIndex: 2000,
                    opacity: open ? 1 : 0, pointerEvents: open ? 'all' : 'none',
                    transition: 'opacity 0.3s ease'
                }}
            />
            {/* Panel */}
            <div style={{
                position: 'fixed', top: 0, right: 0, bottom: 0,
                width: 'min(480px, 100vw)',
                background: '#fff',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.15)',
                zIndex: 2001,
                transform: open ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.35s cubic-bezier(0.32,0.72,0,1)',
                display: 'flex', flexDirection: 'column', borderRadius: '20px 0 0 20px',
                overflow: 'hidden'
            }}>
                {/* Panel header */}
                <div style={{
                    padding: '28px 32px 24px',
                    background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
                    color: '#fff', position: 'relative'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '8px', backdropFilter: 'blur(10px)' }}>
                            {icon}
                        </div>
                        <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.5px' }}>{title}</h2>
                    </div>
                    <button onClick={onClose} style={{
                        position: 'absolute', top: '20px', right: '20px',
                        background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff',
                        borderRadius: '10px', width: '36px', height: '36px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.2s', backdropFilter: 'blur(10px)'
                    }}>
                        <X size={18} />
                    </button>
                </div>
                {/* Scrollable content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px 24px 32px' }}>
                    {children}
                </div>
            </div>
        </>
    );
};

/* ─────────────────────────────────────────────
   STAT CARD COMPONENT
───────────────────────────────────────────── */
const StatCard = ({ label, value, icon, bg, color, onClick }) => (
    <button onClick={onClick} style={{
        background: '#fff', border: 'none', borderRadius: '24px',
        padding: '28px', cursor: 'pointer', textAlign: 'left', width: '100%',
        boxShadow: '0 2px 16px rgba(0,0,0,0.06)',
        transition: 'all 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        position: 'relative', overflow: 'hidden'
    }}
        onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
            e.currentTarget.style.boxShadow = `0 16px 40px ${color}30`;
        }}
        onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,0.06)';
        }}
    >
        {/* Colored blob bg */}
        <div style={{
            position: 'absolute', top: '-20px', right: '-20px',
            width: '100px', height: '100px', borderRadius: '50%',
            background: `${color}15`, pointerEvents: 'none'
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>{label}</div>
                <div style={{ fontSize: '2.8rem', fontWeight: 900, color, lineHeight: 1, letterSpacing: '-1.5px' }}>{value}</div>
            </div>
            <div style={{ padding: '14px', background: bg, borderRadius: '18px', color, flexShrink: 0 }}>{icon}</div>
        </div>
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 700, color }}>
            Voir les détails <ChevronRight size={14} />
        </div>
    </button>
);

/* ─────────────────────────────────────────────
   PROJECT CARD (for panel)
───────────────────────────────────────────── */
const ProjectPanelCard = ({ project, navigate }) => {
    const sc = statusColor(project.status);
    return (
        <div style={{
            background: '#f8fafc', borderRadius: '16px', padding: '18px 20px',
            marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '16px',
            border: '1px solid #e2e8f0', transition: 'all 0.2s'
        }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = 'var(--primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
        >
            <div style={{ width: '52px', height: '52px', background: 'var(--primary-light)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Image size={22} color="var(--primary)" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.95rem', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Projet #{project.id?.toString().substring(0, 8) || 'N/A'}
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', background: sc.bg, color: sc.color }}>
                    {statusLabel(project.status)}
                </span>
            </div>
            <button
                onClick={() => navigate(`/edit-project/${project.id}`)}
                style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '12px', padding: '8px 14px', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
            >
                Continuer <ArrowRight size={13} />
            </button>
        </div>
    );
};

/* ─────────────────────────────────────────────
   ORDER PANEL CARD
───────────────────────────────────────────── */
const OrderPanelCard = ({ order }) => {
    const sc = statusColor(order.status);
    return (
        <div style={{
            background: '#f8fafc', borderRadius: '16px', padding: '18px 20px',
            marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '16px',
            border: '1px solid #e2e8f0'
        }}>
            <div style={{ width: '52px', height: '52px', background: sc.bg, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Package size={22} color={sc.color} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.95rem', marginBottom: '4px' }}>
                    Commande #{order.id?.toString().substring(0, 8) || 'N/A'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', background: sc.bg, color: sc.color }}>
                        {statusLabel(order.status)}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR') : 'N/A'}
                    </span>
                </div>
            </div>
            <div style={{ fontWeight: 900, color: sc.color, fontSize: '1rem', textAlign: 'right', flexShrink: 0 }}>
                {order.total_amount?.toLocaleString() || 0}<br />
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8' }}>FCFA</span>
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────
   MAIN DASHBOARD
───────────────────────────────────────────── */
const Dashboard = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [projects, setProjects] = useState([]);
    const [orders, setOrders] = useState([]);
    const [summary, setSummary] = useState({ stats: { ongoing: 0, completed: 0, pending: 0 }, recent_activity: [] });
    const [loading, setLoading] = useState(true);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [activePanel, setActivePanel] = useState(null); // 'ongoing' | 'completed' | 'pending'
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (location.state?.toast) {
            setToast(location.state.toast);
            // Clear location state to prevent toast on refresh
            window.history.replaceState({}, document.title);
            
            const timer = setTimeout(() => setToast(null), 6000);
            return () => clearTimeout(timer);
        }
    }, [location]);
    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const data = await clientService.getDashboardSummary();
                setSummary(data);
            } catch (err) {
                console.error("Dashboard summary fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, []);

    const fetchFullData = async () => {
        if (projects.length > 0 && orders.length > 0) return; // Already loaded
        setLoadingDetails(true);
        try {
            const [projRes, orderRes] = await Promise.all([
                clientService.getProjects(),
                clientService.getOrders()
            ]);
            setProjects(projRes);
            setOrders(orderRes);
        } catch (err) {
            console.error("Dashboard full fetch error:", err);
        } finally {
            setLoadingDetails(false);
        }
    };

    const handleOpenPanel = (type) => {
        setActivePanel(type);
        fetchFullData();
    };

    const ongoingProjects = projects.length > 0 
        ? projects.filter(p => ['draft', 'pending_approval'].includes(p.status))
        : [];
    const completedOrders = orders.length > 0 
        ? orders.filter(o => ['livrée', 'delivered'].includes(o.status))
        : [];
    const pendingOrders = orders.length > 0 
        ? orders.filter(o => ['en cours', 'en attente de validation'].includes(o.status))
        : [];

    const stats = summary.stats;

    const firstName = user?.full_name ? user.full_name.split(' ')[0] : (user?.email ? user.email.split('@')[0] : 'Sarah');
    const initial = firstName.charAt(0).toUpperCase();

    const recentActivity = summary.recent_activity;

    if (loading) return (
        <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', border: '3px solid #e2e8f0', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>Chargement de l'atelier…</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
                * { box-sizing: border-box; }
                ::-webkit-scrollbar { width: 6px; }
                ::-webkit-scrollbar-track { background: #f1f5f9; }
                ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
                .dash-nav-link { text-decoration: none; color: #64748b; font-weight: 600; font-size: 0.9rem; padding: 8px 14px; border-radius: 10px; transition: all 0.2s; }
                .dash-nav-link:hover { background: #f1f5f9; color: var(--primary); }
                .fade-in { animation: fadeIn 0.5s ease; }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
                .panel-scroll::-webkit-scrollbar { width: 4px; }
            `}</style>

            {/* ── HEADER ── */}
            <header style={{
                height: '72px', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(226,232,240,0.8)', display: 'flex', alignItems: 'center',
                position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 20px rgba(0,0,0,0.04)'
            }}>
                <div style={{ width: '92%', maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/')}>
                        <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, var(--primary), #4f46e5)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Aperture size={20} color="#fff" />
                        </div>
                        <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px' }}>
                            yourpic<span style={{ color: 'var(--primary)' }}>.studio</span>
                        </span>
                    </div>

                    {/* Nav */}
                    <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Link to="/orders" className="dash-nav-link">Mes Commandes</Link>
                        <Link to="/settings" className="dash-nav-link">Paramètres</Link>
                    </nav>

                    {/* User */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f1f5f9', borderRadius: '14px', padding: '6px 14px 6px 6px' }}>
                            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, var(--primary), #4f46e5)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1rem' }}>
                                {initial}
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e293b', lineHeight: 1.2 }}>{firstName}</div>
                                <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>{user?.unique_code || 'ID'}</div>
                            </div>
                        </div>
                        <button onClick={logout} title="Déconnexion" style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', transition: 'all 0.2s' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.color = '#ef4444'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#94a3b8'; }}>
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </header>

            {/* ── MAIN ── */}
            <main style={{ width: '92%', maxWidth: '1280px', margin: '0 auto', paddingTop: '40px', paddingBottom: '80px' }}>

                {/* ── HERO BANNER ── */}
                <div className="fade-in" style={{
                    background: 'linear-gradient(135deg, var(--primary) 0%, #1e3a8a 60%, #312e81 100%)',
                    borderRadius: '28px', padding: '48px 52px', marginBottom: '32px',
                    color: '#fff', position: 'relative', overflow: 'hidden'
                }}>
                    {/* Decorative circles */}
                    <div style={{ position: 'absolute', top: '-60px', right: '200px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: '-80px', right: '-40px', width: '280px', height: '280px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', top: '20px', right: '60px', opacity: 0.08, pointerEvents: 'none' }}>
                        <Camera size={180} />
                    </div>

                    <div style={{ position: 'relative', zIndex: 1, maxWidth: '560px' }}>
                        {/* Eyebrow */}
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.15)', borderRadius: '20px', padding: '5px 14px', marginBottom: '20px', backdropFilter: 'blur(10px)' }}>
                            <Star size={12} fill="#fbbf24" color="#fbbf24" />
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.05em' }}>VOTRE ESPACE CRÉATIF</span>
                        </div>
                        <h1 style={{ fontSize: '2.6rem', fontWeight: 900, margin: '0 0 12px', letterSpacing: '-1.5px', lineHeight: 1.1 }}>
                            Bonjour, {firstName} 👋
                        </h1>
                        <p style={{ fontSize: '1.05rem', opacity: 0.8, lineHeight: 1.6, margin: '0 0 32px', fontWeight: 400 }}>
                            Vos moments capturés, encadrés pour l'éternité.
                        </p>
                        <Link to="/new-project" style={{
                            display: 'inline-flex', alignItems: 'center', gap: '10px',
                            background: '#fff', color: 'var(--primary)',
                            padding: '14px 28px', borderRadius: '16px',
                            fontWeight: 800, fontSize: '0.95rem', textDecoration: 'none',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                            transition: 'all 0.2s'
                        }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 32px rgba(0,0,0,0.2)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; }}
                        >
                            <Plus size={20} strokeWidth={2.5} /> Nouveau Projet
                        </Link>
                    </div>
                </div>

                {/* ── STAT CARDS ── */}
                <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                    <StatCard
                        label="Projets en cours"
                        value={stats.ongoing}
                        icon={<Image size={28} />}
                        bg="var(--primary-light)"
                        color="var(--primary)"
                        onClick={() => handleOpenPanel('ongoing')}
                    />
                    <StatCard
                        label="Commandes livrées"
                        value={stats.completed}
                        icon={<CheckCircle size={28} />}
                        bg="#d1fae5"
                        color="#059669"
                        onClick={() => handleOpenPanel('completed')}
                    />
                    <StatCard
                        label="En attente"
                        value={stats.pending}
                        icon={<Clock size={28} />}
                        bg="#fef3c7"
                        color="#d97706"
                        onClick={() => handleOpenPanel('pending')}
                    />
                </div>

                {/* ── TWO-COLUMN SECTION ── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '28px' }}>

                    {/* ── ACTIVITÉ RÉCENTE ── */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.25rem', color: '#1e293b', letterSpacing: '-0.5px' }}>Activité Récente</h2>
                            <Link to="/orders" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary)', fontWeight: 700, textDecoration: 'none', fontSize: '0.85rem' }}>
                                Tout voir <ArrowRight size={14} />
                            </Link>
                        </div>

                        {/* Latest order featured */}
                        {orders.length > 0 && (
                            <div style={{
                                background: '#fff', borderRadius: '20px', padding: '24px', marginBottom: '16px',
                                boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', color: '#94a3b8' }}>DERNIÈRE COMMANDE</span>
                                    <span style={{
                                        padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                                        ...(() => { const sc = statusColor(orders[0].payment_status === 'confirmé' ? 'confirmed' : 'pending'); return { background: sc.bg, color: sc.color }; })()
                                    }}>
                                        {orders[0].payment_status === 'confirmé' ? '✓ Payée' : '⏳ Paiement en attente'}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div style={{ width: '72px', height: '72px', background: 'linear-gradient(135deg, var(--primary-light), #dbeafe)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Package size={28} color="var(--primary)" />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '1.05rem' }}>Commande #{orders[0].id?.toString().substring(0, 8) || 'N/A'}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                                            Statut : <strong style={{ color: statusColor(orders[0].status).color }}>{statusLabel(orders[0].status)}</strong>
                                            {orders[0].created_at && <> · {new Date(orders[0].created_at).toLocaleDateString('fr-FR')}</>}
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                        <div style={{ fontWeight: 900, fontSize: '1.3rem', color: '#1e293b' }}>{orders[0].total_amount?.toLocaleString() || 0}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>FCFA</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Project tiles */}
                        {recentActivity.length === 0 ? (
                            <div style={{ background: '#fff', borderRadius: '20px', padding: '56px', textAlign: 'center', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
                                <Layers size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                                <p style={{ color: '#94a3b8', margin: 0, fontWeight: 600 }}>Aucune activité récente.</p>
                                <Link to="/new-project" style={{ display: 'inline-block', marginTop: '16px', padding: '10px 22px', background: 'var(--primary)', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem' }}>Commencer ici</Link>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: '12px' }}>
                                {recentActivity.map((item, i) => (
                                    <div key={i} style={{
                                        background: '#fff', borderRadius: '18px', padding: '18px 22px',
                                        display: 'flex', alignItems: 'center', gap: '16px',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9',
                                        transition: 'all 0.2s'
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'; e.currentTarget.style.transform = 'translateX(0)'; }}
                                    >
                                        <div style={{ width: '44px', height: '44px', background: item.type === 'project' ? 'var(--primary-light)' : '#d1fae5', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            {item.type === 'project' ? <Image size={20} color="var(--primary)" /> : <Package size={20} color="#059669" />}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.95rem' }}>{item.title}</div>
                                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8' }}>
                                                {new Date(item.date).toLocaleDateString('fr-FR')} • <span style={{ color: statusColor(item.status).color }}>{statusLabel(item.status)}</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => item.type === 'project' ? navigate(`/edit-project/${item.id}`) : navigate('/orders')}
                                            style={{ background: 'var(--primary)', color: '#fff', padding: '8px 16px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', flexShrink: 0 }}
                                        >
                                            {item.type === 'project' ? 'Continuer' : 'Détails'} <ArrowRight size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── HISTORIQUE DE COMMANDES ── */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.25rem', color: '#1e293b', letterSpacing: '-0.5px' }}>Historique</h2>
                            <Link to="/orders" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary)', fontWeight: 700, textDecoration: 'none', fontSize: '0.85rem' }}>
                                Tout voir <ArrowRight size={14} />
                            </Link>
                        </div>

                        <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                            {orders.length === 0 ? (
                                <div style={{ padding: '48px', textAlign: 'center' }}>
                                    <ShoppingBag size={40} style={{ color: '#cbd5e1', marginBottom: '12px' }} />
                                    <p style={{ color: '#94a3b8', margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>Aucune commande.</p>
                                </div>
                            ) : (
                                <>
                                    {orders.slice(0, 4).map((order, i) => {
                                        const sc = statusColor(order.status);
                                        return (
                                            <div key={order.id} style={{
                                                padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                borderBottom: i < Math.min(orders.length, 4) - 1 ? '1px solid #f8fafc' : 'none',
                                                transition: 'background 0.15s'
                                            }}
                                                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div style={{ width: '38px', height: '38px', background: sc.bg, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                        <Package size={18} color={sc.color} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.88rem' }}>{statusLabel(order.status).toUpperCase()}</div>
                                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                                            {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR') : 'N/A'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight: 800, color: sc.color, fontSize: '0.95rem' }}>
                                                    {order.total_amount?.toLocaleString() || 0} <span style={{ fontSize: '0.7rem', fontWeight: 600 }}>FCFA</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <Link to="/orders" style={{
                                        padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                        background: '#f8fafc', color: 'var(--primary)', textDecoration: 'none',
                                        fontWeight: 700, fontSize: '0.85rem', borderTop: '1px solid #f1f5f9',
                                        transition: 'background 0.2s'
                                    }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-light)'}
                                        onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}
                                    >
                                        Voir l'historique complet <ChevronRight size={15} />
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* ── SLIDE PANELS ── */}

            <SlidePanel
                open={!!activePanel}
                onClose={() => setActivePanel(null)}
                title={activePanel === 'ongoing' ? "Projets en cours" : activePanel === 'completed' ? "Commandes livrées" : "Commandes en attente"}
                icon={activePanel === 'ongoing' ? <Clock size={20} color="#fff" /> : activePanel === 'completed' ? <CheckCircle size={20} color="#fff" /> : <Package size={20} color="#fff" />}
                accentColor={activePanel === 'ongoing' ? "var(--primary)" : activePanel === 'completed' ? "#059669" : "#d97706"}
            >
                {loadingDetails ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <div style={{ width: '32px', height: '32px', border: '3px solid #f1f5f9', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
                        <p style={{ color: '#94a3b8', fontWeight: 600 }}>Chargement des détails…</p>
                    </div>
                ) : (
                    <>
                        {activePanel === 'ongoing' && (
                            ongoingProjects.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                                    <Image size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                                    <p style={{ color: '#94a3b8', fontWeight: 600 }}>Aucun projet en cours.</p>
                                    <Link to="/new-project" onClick={() => setActivePanel(null)} style={{ display: 'inline-block', marginTop: '16px', padding: '12px 24px', background: 'var(--primary)', color: '#fff', borderRadius: '14px', textDecoration: 'none', fontWeight: 700 }}>
                                        Créer un projet
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <p style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.85rem', marginBottom: '16px' }}>{ongoingProjects.length} projet{ongoingProjects.length > 1 ? 's' : ''} trouvé{ongoingProjects.length > 1 ? 's' : ''}</p>
                                    {ongoingProjects.map(p => <ProjectPanelCard key={p.id} project={p} navigate={navigate} />)}
                                </>
                            )
                        )}

                        {activePanel === 'completed' && (
                            completedOrders.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                                    <CheckCircle size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                                    <p style={{ color: '#94a3b8', fontWeight: 600 }}>Aucune commande livrée.</p>
                                </div>
                            ) : (
                                <>
                                    <p style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.85rem', marginBottom: '16px' }}>{completedOrders.length} commande{completedOrders.length > 1 ? 's' : ''} livrée{completedOrders.length > 1 ? 's' : ''}</p>
                                    {completedOrders.map(o => <OrderPanelCard key={o.id} order={o} />)}
                                </>
                            )
                        )}

                        {activePanel === 'pending' && (
                            pendingOrders.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                                    <Inbox size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                                    <p style={{ color: '#94a3b8', fontWeight: 600 }}>Aucune commande en attente.</p>
                                </div>
                            ) : (
                                <>
                                    <p style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.85rem', marginBottom: '16px' }}>{pendingOrders.length} commande{pendingOrders.length > 1 ? 's' : ''} en attente</p>
                                    {pendingOrders.map(o => <OrderPanelCard key={o.id} order={o} />)}
                                </>
                            )
                        )}
                    </>
                )}
            </SlidePanel>
        </div>
    );
};

export default Dashboard;
