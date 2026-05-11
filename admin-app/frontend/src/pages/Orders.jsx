import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, ChevronRight, Filter, Download } from 'lucide-react';
import Skeleton from '../components/Skeleton';
import { API_BASE_URL } from '../config';

const AdminOrders = () => {
    const { api } = useAuth();
    const [allOrders, setAllOrders] = useState(() => {
        const cached = localStorage.getItem('admin_orders');
        return cached ? JSON.parse(cached) : [];
    });
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('all');
    const [period, setPeriod] = useState('all');
    const [loading, setLoading] = useState(true);
    
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [orderDetails, setOrderDetails] = useState({});
    const [loadingDetails, setLoadingDetails] = useState(false);

    const toggleOrderDetails = async (orderId) => {
        if (expandedOrderId === orderId) {
            setExpandedOrderId(null);
            return;
        }
        setExpandedOrderId(orderId);
        if (!orderDetails[orderId]) {
            setLoadingDetails(true);
            try {
                const res = await api.get(`/admin/orders/${orderId}`);
                setOrderDetails(prev => ({ ...prev, [orderId]: res.data }));
            } catch (err) {
                console.error("Error fetching order details:", err);
            } finally {
                setLoadingDetails(false);
            }
        }
    };

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/admin/orders?period=${period}`);
                if (Array.isArray(res.data)) {
                    setAllOrders(res.data);
                    localStorage.setItem('admin_orders', JSON.stringify(res.data));
                }
            } catch (err) {
                console.error("Error fetching orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [api, period]);

    useEffect(() => {
        if (filter === 'all') setOrders(allOrders);
        else setOrders(allOrders.filter(o => o.status === filter));
    }, [filter, allOrders]);

    const updateStatus = async (orderId, status) => {
        try {
            await api.patch(`/admin/orders/${orderId}/status?status=${status}`);
            setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
        } catch (err) {
            console.error("Error updating status:", err);
        }
    };

    const updatePaymentStatus = async (orderId, payment_status) => {
        try {
            await api.patch(`/admin/orders/${orderId}/payment-status?payment_status=${payment_status}`);
            setOrders(orders.map(o => o.id === orderId ? { ...o, payment_status } : o));
        } catch (err) {
            console.error("Error updating payment status:", err);
        }
    };

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Gestion des Commandes</h2>

                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <select 
                        value={period} 
                        onChange={(e) => setPeriod(e.target.value)}
                        className="form-input"
                        style={{ width: 'auto', minWidth: '150px', background: 'white', fontWeight: 600 }}
                    >
                        <option value="all">Toute Période</option>
                        <option value="day">Aujourd'hui</option>
                        <option value="week">Cette Semaine</option>
                        <option value="month">Ce Mois</option>
                        <option value="year">Cette Année</option>
                    </select>

                    <div className="tabs-container">
                        {['all', 'en cours', 'livrée', 'annulée'].map(s => (
                            <button
                                key={s}
                                onClick={() => setFilter(s)}
                                className={`tab-item ${filter === s ? 'active' : ''}`}
                            >
                                {s === 'all' ? 'Toutes' : s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="glass-card">
                <table>
                    <thead>
                        <tr>
                            <th>CODE</th>
                            <th>CLIENT</th>
                            <th>MONTANT</th>
                            <th>DATE</th>
                            <th>STATUT</th>
                            <th>PAIEMENT</th>
                            <th>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && allOrders.length === 0 ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i}>
                                    <td><Skeleton variant="text" className="w-16" /></td>
                                    <td>
                                        <Skeleton variant="title" className="w-32" />
                                        <Skeleton variant="text" className="w-20" />
                                    </td>
                                    <td><Skeleton variant="text" className="w-24" /></td>
                                    <td><Skeleton variant="text" className="w-20" /></td>
                                    <td><Skeleton variant="text" className="w-24" /></td>
                                    <td><Skeleton variant="text" className="w-24" /></td>
                                    <td><Skeleton variant="circle" style={{ width: '32px', height: '32px' }} /></td>
                                </tr>
                            ))
                        ) : (
                            orders.map(order => (
                                <React.Fragment key={order.id}>
                                <tr style={{ backgroundColor: expandedOrderId === order.id ? '#f8fafc' : 'transparent' }}>
                                    <td style={{ fontWeight: 800 }}>#{order.order_code}</td>
                                    <td>
                                        <div style={{ fontWeight: 700 }}>{order.user?.full_name}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{order.user?.unique_code}</div>
                                    </td>
                                    <td style={{ fontWeight: 800, color: '#1e3a8a' }}>{order.total_amount.toLocaleString()} FCFA</td>
                                    <td style={{ color: '#64748b' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <select
                                            value={order.status}
                                            onChange={(e) => updateStatus(order.id, e.target.value)}
                                            className="form-input"
                                            style={{ width: 'auto', padding: '8px 12px', fontSize: '0.85rem', fontWeight: 600 }}
                                        >
                                            <option value="en cours">En cours</option>
                                            <option value="livrée">Livrée</option>
                                            <option value="annulée">Annulée</option>
                                        </select>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                                                {order.payment_method || 'N/A'}
                                            </div>
                                            <div style={{ 
                                                fontSize: '0.75rem', 
                                                fontWeight: 800, 
                                                color: order.payment_status === 'confirmé' ? '#10b981' : '#f59e0b',
                                                textTransform: 'uppercase'
                                            }}>
                                                {order.payment_status === 'confirmé' ? 'Confirmé' : 'Non confirmé'}
                                            </div>
                                            {order.payment_method === 'Especes' && order.payment_status !== 'confirmé' && (
                                                <button 
                                                    onClick={() => updatePaymentStatus(order.id, 'confirmé')}
                                                    className="btn" 
                                                    style={{ padding: '4px 8px', fontSize: '0.7rem', marginTop: '5px' }}
                                                >
                                                    Confirmer
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button 
                                                className="btn" 
                                                style={{ padding: '8px', backgroundColor: '#e2e8f0', color: '#1e293b' }}
                                                title="Télécharger les photos"
                                                onClick={() => {
                                                    api.get(`/admin/orders/${order.id}/photos/download`, { responseType: 'blob' })
                                                        .then(response => {
                                                            const href = URL.createObjectURL(response.data);
                                                            const link = document.createElement('a');
                                                            link.href = href;
                                                            link.setAttribute('download', `order_${order.order_code}_photos.zip`);
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            document.body.removeChild(link);
                                                            URL.revokeObjectURL(href);
                                                        })
                                                        .catch(err => {
                                                            console.error("Erreur lors du téléchargement:", err);
                                                            alert("Erreur: Aucune photo trouvée pour cette commande ou problème serveur.");
                                                        });
                                                }}
                                            >
                                                <Download size={18} />
                                            </button>
                                            <button 
                                                className="btn btn-ghost" 
                                                style={{ 
                                                    padding: '8px',
                                                    transform: expandedOrderId === order.id ? 'rotate(90deg)' : 'rotate(0deg)',
                                                    transition: 'transform 0.2s'
                                                }}
                                                onClick={() => toggleOrderDetails(order.id)}
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                {expandedOrderId === order.id && (
                                    <tr>
                                        <td colSpan="7" style={{ padding: 0, backgroundColor: '#f8fafc' }}>
                                            <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                                                {loadingDetails && !orderDetails[order.id] ? (
                                                    <div style={{ padding: '20px', textAlign: 'center' }}>Chargement des détails...</div>
                                                ) : orderDetails[order.id] ? (
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                                                        <div>
                                                            <h4 style={{ fontWeight: 800, marginBottom: '15px' }}>Articles ({orderDetails[order.id].items?.length || 0})</h4>
                                                            {orderDetails[order.id].items?.map(item => (
                                                                <div key={item.id} style={{ display: 'flex', gap: '15px', marginBottom: '15px', padding: '10px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                                                                    <div style={{ width: '60px', height: '60px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                                                                        {item.frame?.simulation_urls ? (
                                                                            <img src={`${API_BASE_URL.replace('/api/v1/', '')}${JSON.parse(item.frame.simulation_urls)[0]}`} alt={item.frame?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                        ) : (
                                                                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>Img</div>
                                                                        )}
                                                                    </div>
                                                                    <div style={{ flex: 1 }}>
                                                                        <div style={{ fontWeight: 700 }}>{item.frame?.name || 'Cadre inconnu'}</div>
                                                                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Quantité: {item.quantity}</div>
                                                                        <div style={{ fontWeight: 800, color: '#1e3a8a', marginTop: '5px' }}>{item.price_at_purchase.toLocaleString()} FCFA</div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <div>
                                                            <h4 style={{ fontWeight: 800, marginBottom: '15px' }}>Informations Supplémentaires</h4>
                                                            <div style={{ padding: '15px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                                                                <div style={{ marginBottom: '10px' }}><span style={{ color: '#64748b', fontSize: '0.85rem' }}>Zone de livraison:</span><br/><strong>{orderDetails[order.id].delivery_zone || 'Non spécifiée'}</strong></div>
                                                                <div style={{ marginBottom: '10px' }}><span style={{ color: '#64748b', fontSize: '0.85rem' }}>Méthode de paiement:</span><br/><strong>{orderDetails[order.id].payment_method || 'Non spécifiée'}</strong></div>
                                                                <div><span style={{ color: '#64748b', fontSize: '0.85rem' }}>Statut du paiement:</span><br/><strong>{orderDetails[order.id].payment_status || 'Non spécifié'}</strong></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div style={{ padding: '20px', textAlign: 'center', color: '#ef4444' }}>Erreur de chargement des détails.</div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                </React.Fragment>
                            ))
                        )}
                    </tbody>
                </table>
                {orders.length === 0 && !loading && (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                        Aucune commande trouvée.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminOrders;
