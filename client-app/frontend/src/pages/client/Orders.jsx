import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    ArrowLeft, Clock, CheckCircle, X, Package, Calendar,
    Play, Eye, Aperture, ChevronRight, Image, Inbox,
    AlertCircle, Truck, CircleDot, Ban
} from 'lucide-react';
import API_BASE_URL from '../../config';
import clientService from '../../services/clientService';

/* ── helpers ── */
const statusMeta = (status) => {
    const map = {
        draft:                    { label: 'Brouillon',    bg: '#dbeafe', color: '#1d4ed8', Icon: CircleDot },
        pending_approval:         { label: 'En attente',   bg: '#fef3c7', color: '#d97706', Icon: Clock },
        'en attente de validation':{ label: 'À valider',   bg: '#fef3c7', color: '#d97706', Icon: Clock },
        'en cours':               { label: 'En cours',     bg: '#dbeafe', color: '#2563eb', Icon: Package },
        preparing:                { label: 'Préparation',  bg: '#ede9fe', color: '#7c3aed', Icon: Package },
        shipped:                  { label: 'Expédiée',     bg: '#cffafe', color: '#0891b2', Icon: Truck },
        delivered:                { label: 'Livrée',       bg: '#d1fae5', color: '#059669', Icon: CheckCircle },
        livrée:                   { label: 'Livrée',       bg: '#d1fae5', color: '#059669', Icon: CheckCircle },
        cancelled:                { label: 'Annulée',      bg: '#fee2e2', color: '#dc2626', Icon: Ban },
        annulée:                  { label: 'Annulée',      bg: '#fee2e2', color: '#dc2626', Icon: Ban },
    };
    return map[status] || { label: status, bg: '#f1f5f9', color: '#64748b', Icon: Package };
};

/* ── status badge ── */
const StatusBadge = ({ status }) => {
    const m = statusMeta(status);
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '4px 12px', borderRadius: '20px',
            fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.04em',
            background: m.bg, color: m.color, whiteSpace: 'nowrap'
        }}>
            <m.Icon size={11} /> {m.label.toUpperCase()}
        </span>
    );
};

/* ── detail slide panel ── */
const DetailPanel = ({ item, onClose, onCancel, cancelling }) => {
    useEffect(() => {
        if (item) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [item]);

    const m = item ? statusMeta(item.status) : {};

    return (
        <>
            <div onClick={onClose} style={{
                position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)',
                backdropFilter: 'blur(4px)', zIndex: 2000,
                opacity: item ? 1 : 0, pointerEvents: item ? 'all' : 'none',
                transition: 'opacity 0.3s'
            }} />
            <div style={{
                position: 'fixed', top: 0, right: 0, bottom: 0,
                width: 'min(460px, 100vw)', background: '#fff',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.15)',
                zIndex: 2001, display: 'flex', flexDirection: 'column',
                borderRadius: '20px 0 0 20px', overflow: 'hidden',
                transform: item ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.35s cubic-bezier(0.32,0.72,0,1)'
            }}>
                {item && (
                    <>
                        {/* Panel Header */}
                        <div style={{
                            background: `linear-gradient(135deg, ${m.color} 0%, ${m.color}bb 100%)`,
                            padding: '28px 28px 24px', color: '#fff', position: 'relative'
                        }}>
                            <button onClick={onClose} style={{
                                position: 'absolute', top: '18px', right: '18px',
                                background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff',
                                borderRadius: '10px', width: '34px', height: '34px',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}><X size={16} /></button>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '10px' }}>
                                    <m.Icon size={22} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 700, opacity: 0.8, letterSpacing: '0.06em' }}>DÉTAILS DE LA COMMANDE</div>
                                    <h2 style={{ margin: 0, fontWeight: 900, fontSize: '1.3rem', letterSpacing: '-0.5px' }}>
                                        #{item.order_code || item.id?.toString().substring(0, 10)}
                                    </h2>
                                </div>
                            </div>
                        </div>

                        {/* Panel Body */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '28px' }}>
                            {/* Info rows */}
                            {[
                                { label: 'Statut', value: <StatusBadge status={item.status} /> },
                                { label: 'Date de création', value: item.created_at ? new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A' },
                                item.total_amount && { label: 'Montant total', value: <span style={{ fontWeight: 900, fontSize: '1.2rem', color: m.color }}>{item.total_amount.toLocaleString()} FCFA</span> },
                                item.payment_status && { label: 'Paiement', value: <span style={{ fontWeight: 700 }}>{item.payment_status}</span> },
                            ].filter(Boolean).map((row, i) => (
                                <div key={i} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    padding: '16px 0', borderBottom: '1px solid #f1f5f9'
                                }}>
                                    <span style={{ color: '#64748b', fontWeight: 600, fontSize: '0.9rem' }}>{row.label}</span>
                                    <span style={{ fontWeight: 700 }}>{row.value}</span>
                                </div>
                            ))}

                            {/* Actions */}
                            <div style={{ display: 'grid', gap: '12px', marginTop: '28px' }}>
                                {!['delivered', 'livrée', 'cancelled', 'annulée'].includes(item.status) && item.type === 'order' && (
                                    <button onClick={() => onCancel(item.id)} disabled={cancelling} style={{
                                        padding: '14px', borderRadius: '14px', border: '2px solid #fca5a5',
                                        background: '#fff', color: '#dc2626', cursor: 'pointer',
                                        fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', gap: '8px', transition: 'all 0.2s'
                                    }}>
                                        <Ban size={16} /> {cancelling ? 'Annulation…' : 'Annuler cette commande'}
                                    </button>
                                )}
                                <button onClick={onClose} style={{
                                    padding: '14px', borderRadius: '14px', background: 'var(--primary)',
                                    color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem'
                                }}>Fermer</button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

/* ── Order Card ── */
const OrderCard = ({ item, onView, onResume }) => {
    const m = statusMeta(item.status);
    return (
        <div style={{
            background: '#fff', borderRadius: '20px', padding: '20px 24px',
            display: 'flex', alignItems: 'center', gap: '18px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9',
            transition: 'all 0.2s', cursor: 'default'
        }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
            {/* Icon */}
            <div style={{ width: '56px', height: '56px', background: m.bg, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <m.Icon size={24} color={m.color} />
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.95rem' }}>
                        {item.type === 'project'
                            ? `Projet #${item.id?.toString().substring(0, 8)}`
                            : `Commande #${item.order_code || item.id?.toString().substring(0, 10)}`}
                    </span>
                    <StatusBadge status={item.status} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.82rem', color: '#94a3b8' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} /> {item.created_at ? new Date(item.created_at).toLocaleDateString('fr-FR') : 'N/A'}
                    </span>
                    {item.total_amount && (
                        <span style={{ fontWeight: 800, color: m.color }}>
                            {item.total_amount.toLocaleString()} FCFA
                        </span>
                    )}
                </div>
            </div>

            {/* Action */}
            <div style={{ flexShrink: 0 }}>
                {item.status === 'draft' ? (
                    <button onClick={() => onResume(item.id)} style={{
                        background: 'var(--primary)', color: '#fff', border: 'none',
                        borderRadius: '12px', padding: '10px 18px', cursor: 'pointer',
                        fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px'
                    }}>
                        <Play size={14} fill="white" /> Reprendre
                    </button>
                ) : (
                    <button onClick={() => onView(item)} style={{
                        background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0',
                        borderRadius: '12px', padding: '10px 18px', cursor: 'pointer',
                        fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px',
                        transition: 'all 0.2s'
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--primary)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                    >
                        <Eye size={14} /> Détails
                    </button>
                )}
            </div>
        </div>
    );
};

/* ── MAIN ── */
const Orders = () => {
    const { token, loading: authLoading } = useAuth();
    const [activeTab, setActiveTab] = useState('en-cours');
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedItem, setSelectedItem] = useState(null);
    const [cancelling, setCancelling] = useState(false);
    const navigate = useNavigate();

    const fetchData = async () => {
        setLoading(true);
        try {
            const orderRes = await axios.get(`${API_BASE_URL}/client/orders/my-orders`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setOrders(orderRes.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
        } catch (err) {
            console.error('Fetch history failed:', err);
            setError('Impossible de charger votre historique.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authLoading) return;
        if (!token) { navigate('/login'); return; }
        fetchData();
    }, [navigate, authLoading, token]);

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Êtes-vous sûr de vouloir annuler cette commande ?")) return;
        setCancelling(true);
        try {
            await clientService.cancelOrder(orderId);
            setSelectedItem(null);
            await fetchData();
        } catch (err) {
            alert("Erreur lors de l'annulation.");
        } finally {
            setCancelling(false);
        }
    };

    const ongoingItems = orders
        .filter(o => ['pending', 'preparing', 'shipped', 'en cours', 'en attente de validation'].includes(o.status))
        .map(o => ({ ...o, type: 'order' }));

    const finishedItems = orders
        .filter(o => ['delivered', 'livrée', 'cancelled', 'annulée'].includes(o.status))
        .map(o => ({ ...o, type: 'order' }));

    const displayItems = activeTab === 'en-cours' ? ongoingItems : finishedItems;

    const tabs = [
        { id: 'en-cours', label: 'En cours', count: ongoingItems.length, color: '#2563eb' },
        { id: 'termine',  label: 'Terminé',  count: finishedItems.length, color: '#059669' },
    ];

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');`}</style>

            {/* ── HEADER ── */}
            <header style={{
                background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(226,232,240,0.8)', position: 'sticky', top: 0, zIndex: 100,
                height: '68px', display: 'flex', alignItems: 'center'
            }}>
                <div style={{ width: '92%', maxWidth: '900px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button onClick={() => navigate('/dashboard')} style={{
                        background: '#f1f5f9', border: 'none', borderRadius: '12px',
                        width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', color: '#64748b', transition: 'all 0.2s', flexShrink: 0
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#64748b'; }}
                    ><ArrowLeft size={18} /></button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--primary), #4f46e5)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Aperture size={17} color="#fff" />
                        </div>
                        <span style={{ fontWeight: 900, fontSize: '1.1rem', color: '#0f172a', letterSpacing: '-0.3px' }}>
                            Mes Commandes
                        </span>
                    </div>
                </div>
            </header>

            <main style={{ width: '92%', maxWidth: '900px', margin: '0 auto', paddingTop: '40px', paddingBottom: '80px' }}>

                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                    {tabs.map(tab => (
                        <div key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                            background: activeTab === tab.id ? tab.color : '#fff',
                            borderRadius: '18px', padding: '20px 24px', cursor: 'pointer',
                            boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '2px solid',
                            borderColor: activeTab === tab.id ? tab.color : '#f1f5f9',
                            transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em', color: activeTab === tab.id ? 'rgba(255,255,255,0.8)' : '#94a3b8', marginBottom: '4px' }}>
                                    {tab.label.toUpperCase()}
                                </div>
                                <div style={{ fontSize: '2rem', fontWeight: 900, color: activeTab === tab.id ? '#fff' : tab.color, lineHeight: 1 }}>
                                    {tab.count}
                                </div>
                            </div>
                            <ChevronRight size={20} color={activeTab === tab.id ? 'rgba(255,255,255,0.7)' : tab.color} />
                        </div>
                    ))}
                </div>

                {error && (
                    <div style={{ background: '#fef2f2', color: '#dc2626', borderRadius: '14px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600 }}>
                        <AlertCircle size={18} /> {error}
                    </div>
                )}

                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px', gap: '16px' }}>
                        <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        <span style={{ color: '#94a3b8', fontWeight: 600 }}>Chargement…</span>
                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    </div>
                ) : displayItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                        <div style={{ width: '80px', height: '80px', background: '#f1f5f9', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <Inbox size={36} color="#94a3b8" />
                        </div>
                        <h3 style={{ fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>Aucune commande ici</h3>
                        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
                            {activeTab === 'en-cours' ? 'Pas de commande en cours pour le moment.' : 'Pas encore de commande terminée.'}
                        </p>
                        <button onClick={() => navigate('/new-project')} style={{
                            background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '14px',
                            padding: '12px 24px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem'
                        }}>Créer un projet</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '14px' }}>
                        {displayItems.map(item => (
                            <OrderCard
                                key={`${item.type}-${item.id}`}
                                item={item}
                                onView={setSelectedItem}
                                onResume={(id) => navigate(`/new-order?resume=${id}`)}
                            />
                        ))}
                    </div>
                )}
            </main>

            <DetailPanel
                item={selectedItem}
                onClose={() => setSelectedItem(null)}
                onCancel={handleCancelOrder}
                cancelling={cancelling}
            />
        </div>
    );
};

export default Orders;
