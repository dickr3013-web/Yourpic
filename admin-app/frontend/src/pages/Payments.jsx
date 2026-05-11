import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { DollarSign, CheckCircle2, Clock, Search } from 'lucide-react';

const AdminPayments = () => {
    const { api } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [timeFilter, setTimeFilter] = useState('all'); 
    const [statusFilter, setStatusFilter] = useState('all');
    const [methodFilter, setMethodFilter] = useState('all');

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const res = await api.get(`admin/orders?period=${timeFilter}`);
                if (Array.isArray(res.data)) {
                    setOrders(res.data);
                }
            } catch (err) {
                console.error("Error fetching payments/orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [api, timeFilter]);

    const updatePaymentStatus = async (orderId, newStatus) => {
        const url = `admin/orders/${orderId}/payment-status?payment_status=${newStatus}`;
        console.log(`Dispatching PATCH to: ${url}`);
        try {
            await api.patch(url);
            setOrders(orders.map(o => o.id === orderId ? { ...o, payment_status: newStatus } : o));
        } catch (err) {
            console.error("Error updating payment status:", err);
            alert("Erreur lors de la mise à jour du statut");
        }
    };

    // Filter Logic
    const filteredOrders = orders.filter(o => {
        // Search Term Filter
        const q = searchTerm.toLowerCase();
        const matchesSearch = (o.order_code && o.order_code.toLowerCase().includes(q)) || 
                              (o.user?.full_name && o.user.full_name.toLowerCase().includes(q));
        if (!matchesSearch) return false;

        // Status Filter
        if (statusFilter !== 'all') {
            const currentStatus = o.payment_status === 'confirmé' ? 'confirmé' : 'en attente';
            if (currentStatus !== statusFilter) return false;
        }

        // Method Filter
        if (methodFilter !== 'all') {
            if (methodFilter === 'Especes') {
                if (!o.payment_method || !o.payment_method.match(/(especes|espèces|cash)/i)) return false;
            } else {
                const methodRegex = new RegExp(methodFilter, 'i');
                if (!o.payment_method || !o.payment_method.match(methodRegex)) return false;
            }
        }

        return true;
    });

    // Derived state for the 3 top cards - Reactively updates based on filters
    const totalRevenus = filteredOrders
        .filter(o => o.payment_status === 'confirmé')
        .reduce((sum, o) => sum + o.total_amount, 0);

    const paiementsConfirmes = filteredOrders.filter(o => o.payment_status === 'confirmé').length;
    const paiementsAttente = filteredOrders.filter(o => o.payment_status !== 'confirmé').length;

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e3a8a' }}>Gestion des Paiements</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Total Revenus</div>
                        <DollarSign color="#10b981" />
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{totalRevenus.toLocaleString()} FCFA</div>
                </div>

                <div className="glass-card" style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Paiements Confirmés</div>
                        <CheckCircle2 color="#10b981" />
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1e3a8a' }}>{paiementsConfirmes}</div>
                </div>

                <div className="glass-card" style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600 }}>Paiements en Attente</div>
                        <Clock color="#f59e0b" />
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1e3a8a' }}>{paiementsAttente}</div>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '25px' }}>
                
                {/* Advanced Filters */}
                <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                        <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input 
                            type="text" 
                            placeholder="Rechercher par code ou client..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="form-input"
                            style={{ paddingLeft: '45px', background: '#f8fafc', border: '1px solid #f1f5f9', width: '100%', maxWidth: '100%' }}
                        />
                    </div>
                    <select 
                        value={timeFilter} 
                        onChange={(e) => setTimeFilter(e.target.value)}
                        className="form-input focus-ring" 
                        style={{ width: 'auto', background: '#f8fafc', border: '1px solid #f1f5f9', fontWeight: 600, color: '#475569', cursor: 'pointer' }}
                    >
                        <option value="all">Toute période</option>
                        <option value="day">Aujourd'hui</option>
                        <option value="week">Cette semaine</option>
                        <option value="month">Ce mois-ci</option>
                        <option value="year">Cette année</option>
                    </select>
                    <select 
                        value={statusFilter} 
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="form-input focus-ring" 
                        style={{ width: 'auto', background: '#f8fafc', border: '1px solid #f1f5f9', fontWeight: 600, color: '#475569', cursor: 'pointer' }}
                    >
                        <option value="all">Tous statuts</option>
                        <option value="en attente">En attente</option>
                        <option value="confirmé">Confirmé</option>
                    </select>
                    <select 
                        value={methodFilter} 
                        onChange={(e) => setMethodFilter(e.target.value)}
                        className="form-input focus-ring" 
                        style={{ width: 'auto', background: '#f8fafc', border: '1px solid #f1f5f9', fontWeight: 600, color: '#475569', cursor: 'pointer' }}
                    >
                        <option value="all">Tous paiements</option>
                        <option value="Orange">Orange Money</option>
                        <option value="MTN">MTN Momo</option>
                        <option value="Especes">Cash / Espèces</option>
                    </select>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '10px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Code Commande</th>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Client</th>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Montant</th>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Mode de paiement</th>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Statut</th>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Date</th>
                                <th style={{ padding: '15px 10px', fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Chargement...</td>
                                </tr>
                            ) : filteredOrders.length > 0 ? (
                                filteredOrders.map(order => (
                                    <tr key={order.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '15px 10px', fontWeight: 700, fontSize: '0.9rem' }}>#{order.order_code}</td>
                                        <td style={{ padding: '15px 10px', fontSize: '0.9rem' }}>{order.user?.full_name || 'N/A'}</td>
                                        <td style={{ padding: '15px 10px', fontSize: '0.9rem', fontWeight: 700, color: '#10b981' }}>{order.total_amount.toLocaleString()} FCFA</td>
                                        <td style={{ padding: '15px 10px', fontSize: '0.9rem' }}>
                                            <span style={{ 
                                                padding: '4px 8px', 
                                                background: '#eff6ff', 
                                                color: '#3b82f6', 
                                                borderRadius: '6px', 
                                                fontWeight: 600,
                                                fontSize: '0.75rem' 
                                            }}>
                                                {order.payment_method || 'Non specifié'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '13px 10px' }}>
                                            {(() => {
                                                const isCash = /(especes|espèces|cash)/i.test(order.payment_method || '');
                                                const isConfirmed = order.payment_status === 'confirmé';

                                                if (isCash) {
                                                    // Admin can manually toggle
                                                    return (
                                                        <select
                                                            value={isConfirmed ? 'confirmé' : 'en attente'}
                                                            onChange={(e) => updatePaymentStatus(order.id, e.target.value)}
                                                            style={{
                                                                padding: '5px 10px',
                                                                fontSize: '0.75rem',
                                                                fontWeight: 700,
                                                                color: isConfirmed ? '#065f46' : '#92400e',
                                                                background: isConfirmed ? '#d1fae5' : '#fef3c7',
                                                                border: 'none',
                                                                borderRadius: '100px',
                                                                cursor: 'pointer',
                                                                outline: 'none',
                                                            }}
                                                        >
                                                            <option value="en attente">En attente</option>
                                                            <option value="confirmé">Confirmé</option>
                                                        </select>
                                                    );
                                                } else {
                                                    // MTN/Orange — status set automatically by operator confirmation
                                                    return (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                            <span style={{
                                                                display: 'inline-block',
                                                                padding: '5px 10px',
                                                                fontSize: '0.75rem',
                                                                fontWeight: 700,
                                                                color: isConfirmed ? '#065f46' : '#92400e',
                                                                background: isConfirmed ? '#d1fae5' : '#fef3c7',
                                                                borderRadius: '100px',
                                                            }}>
                                                                {isConfirmed ? 'Confirmé' : 'En attente'}
                                                            </span>
                                                            {!isConfirmed && (
                                                                <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontStyle: 'italic' }}>
                                                                    En attente confirmation opérateur
                                                                </span>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                            })()}
                                        </td>
                                        <td style={{ padding: '15px 10px', fontSize: '0.9rem', color: '#64748b' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                                        <td style={{ padding: '15px 10px', fontSize: '0.9rem' }}>-</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '60px 40px', color: '#64748b' }}>Aucun paiement trouvé pour ces filtres</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{ marginTop: '20px', fontSize: '0.85rem', color: '#64748b', padding: '10px' }}>
                    Total: {filteredOrders.length} transaction{filteredOrders.length !== 1 ? 's' : ''}
                </div>
            </div>
        </div>
    );
};

export default AdminPayments;
