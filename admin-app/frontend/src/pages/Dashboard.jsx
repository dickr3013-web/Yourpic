import React, { useState, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import Skeleton from '../components/Skeleton';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [period, setPeriod] = useState('all');
    const [stats, setStats] = useState({
        total_clients: 0, orders_count: 0,
        pending_orders: 0, revenue: 0,
        revenue_growth: 0, orders_growth: 0, clients_growth: 0,
        trends: { labels: [], orders: [], revenue: [] },
        recent_orders: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            try {
                const res = await api.get(`admin/stats?period=${period}`);
                if (res.data && typeof res.data === 'object') {
                    setStats(prev => ({ ...prev, ...res.data }));
                    localStorage.setItem('admin_stats', JSON.stringify(res.data));
                }
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [api, period]);

    // Safety for chart data
    const chartData = (stats?.trends?.labels || []).map((label, i) => ({
        name: label || '',
        orders: stats?.trends?.orders?.[i] || 0,
        revenue: stats?.trends?.revenue?.[i] || 0
    }));

    const handleExportOrders = async () => {
        try {
            const res = await api.get('admin/export/orders', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url;
            a.download = "export_commandes.csv";
            a.click();
        } catch (error) {
            console.error("Error exporting orders:", error);
        }
    };

    const handleExportClients = async () => {
        try {
            const res = await api.get('admin/export/clients', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url;
            a.download = "export_clients.csv";
            a.click();
        } catch (error) {
            console.error("Error exporting clients:", error);
        }
    };

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 className="brand" style={{ fontSize: '2.5rem' }}>Pilotage <span>Stratégique</span></h1>
                    <p style={{ color: 'var(--text-muted)' }}>Aujourd'hui : {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                </div>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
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
                    <button className="btn btn-primary" onClick={handleExportOrders}>Exporter Commandes (CSV)</button>
                    <button className="btn btn-primary" onClick={handleExportClients}>Exporter Clients (CSV)</button>
                </div>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '25px', marginBottom: '40px' }}>
                {[
                    { label: 'Chiffre d\'Affaires', val: stats?.revenue, growth: stats?.revenue_growth, unit: 'FCFA', color: '#1e3a8a', icon: '💰' },
                    { label: 'Commandes Totales', val: stats?.orders_count, growth: stats?.orders_growth, unit: 'Unités', color: '#1e3a8a', icon: '📦' },
                    { label: 'Clients Inscrits', val: stats?.total_clients, growth: stats?.clients_growth, unit: 'Membres', color: '#1e3a8a', icon: '👥' },
                    { label: 'En Cours Livraison', val: stats?.pending_orders, unit: 'Colis', color: '#1e3a8a', icon: '🚚' }
                ].map((kpi, i) => (
                    <div key={i} className="glass-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <span style={{ fontSize: '1.5rem' }}>{kpi.icon}</span>
                            {kpi.growth !== undefined && (
                                <span style={{ 
                                    padding: '4px 8px', 
                                    background: kpi.growth >= 0 ? '#ecfdf5' : '#fef2f2', 
                                    color: kpi.growth >= 0 ? '#10b981' : '#ef4444', 
                                    borderRadius: '8px', 
                                    fontSize: '0.75rem', 
                                    fontWeight: 800 
                                }}>
                                    {kpi.growth >= 0 ? '+' : ''}{kpi.growth}%
                                </span>
                            )}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>{kpi.label}</div>
                        {loading && (stats?.revenue === 0 || stats?.revenue === undefined) ? (
                            <Skeleton variant="title" className="w-24 mt-2" />
                        ) : (
                            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: kpi.color, marginTop: '5px' }}>
                                {(kpi.val || 0).toLocaleString()} <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{kpi.unit}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {/* Charts Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-card" style={{ height: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <h3 style={{ marginBottom: '20px', fontWeight: 800 }}>Évolution des Revenus</h3>
                    <div style={{ height: '400px', width: '100%', position: 'relative' }}>
                        {loading && (!stats?.trends?.revenue || stats?.trends?.revenue?.length === 0) ? (
                            <Skeleton variant="rect" height="100%" />
                        ) : chartData.length > 0 ? (
                            <div style={{ width: '100%', height: '350px', display: 'flex', alignItems: 'flex-end', gap: '8px', paddingBottom: '20px' }}>
                                {chartData.map((d, i) => {
                                    const maxRev = Math.max(...chartData.map(c => c.revenue), 1);
                                    let heightPct = (d.revenue / maxRev) * 100;
                                    if (heightPct < 5 && d.revenue > 0) heightPct = 5;
                                    if (d.revenue === 0) heightPct = 1;
                                    
                                    return (
                                        <div key={i} title={`${d.revenue.toLocaleString()} FCFA`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', cursor: 'pointer' }}>
                                            <div style={{
                                                width: '100%',
                                                maxWidth: '40px',
                                                background: 'linear-gradient(to top, rgba(30,58,138,0.2), rgba(30,58,138,0.9))',
                                                height: `${heightPct}%`,
                                                borderRadius: '6px 6px 0 0',
                                                transition: 'height 0.8s ease'
                                            }} />
                                            <span style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '10px', transform: 'rotate(-45deg)', whiteSpace: 'nowrap' }}>{d.name}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                                Pas de données de tendances
                            </div>
                        )}
                    </div>
                </div>

                <div className="glass-card" style={{ height: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <h3 style={{ marginBottom: '20px', fontWeight: 800 }}>Volume Commandes</h3>
                    <div style={{ height: '400px', width: '100%', position: 'relative' }}>
                        {loading && (!stats?.trends?.orders || stats?.trends?.orders?.length === 0) ? (
                            <Skeleton variant="rect" height="100%" />
                        ) : chartData.length > 0 ? (
                            <div style={{ width: '100%', height: '350px', display: 'flex', alignItems: 'flex-end', gap: '8px', paddingBottom: '20px' }}>
                                {chartData.map((d, i) => {
                                    const maxOrd = Math.max(...chartData.map(c => c.orders), 1);
                                    let heightPct = (d.orders / maxOrd) * 100;
                                    if (heightPct < 5 && d.orders > 0) heightPct = 5;
                                    if (d.orders === 0) heightPct = 1;
                                    
                                    return (
                                        <div key={i} title={`${d.orders} Commandes`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', cursor: 'pointer' }}>
                                            <div style={{
                                                width: '100%',
                                                maxWidth: '40px',
                                                backgroundColor: '#3b82f6',
                                                height: `${heightPct}%`,
                                                borderRadius: '6px 6px 0 0',
                                                transition: 'height 0.8s ease'
                                            }} />
                                            <span style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '10px', transform: 'rotate(-45deg)', whiteSpace: 'nowrap' }}>{d.name}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                                Pas de données de tendances
                            </div>
                        )}
                    </div>
                </div>
            </div>


            <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h3 style={{ fontWeight: 800 }}>Dernières Activités</h3>
                    <button className="btn btn-ghost" onClick={() => navigate('/orders')} style={{ fontSize: '0.85rem' }}>Voir tout</button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ padding: '12px 0', color: '#64748b', fontWeight: 600 }}>CODE</th>
                                <th style={{ padding: '12px 0', color: '#64748b', fontWeight: 600 }}>CLIENT</th>
                                <th style={{ padding: '12px 0', color: '#64748b', fontWeight: 600 }}>MONTANT</th>
                                <th style={{ padding: '12px 0', color: '#64748b', fontWeight: 600 }}>MODALITÉ</th>
                                <th style={{ padding: '12px 0', color: '#64748b', fontWeight: 600 }}>STATUT</th>
                                <th style={{ padding: '12px 0', color: '#64748b', fontWeight: 600 }}>ACTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (!stats?.recent_orders || stats?.recent_orders?.length === 0) ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '20px 0' }}><Skeleton variant="text" className="w-16" /></td>
                                        <td style={{ padding: '20px 0' }}><Skeleton variant="text" className="w-20" /></td>
                                        <td style={{ padding: '20px 0' }}><Skeleton variant="text" className="w-24" /></td>
                                        <td style={{ padding: '20px 0' }}><Skeleton variant="text" className="w-24" /></td>
                                        <td style={{ padding: '20px 0' }}><Skeleton variant="text" className="w-20" /></td>
                                        <td style={{ padding: '20px 0' }}><Skeleton variant="text" className="w-16" /></td>
                                    </tr>
                                ))
                            ) : (stats?.recent_orders || [])?.length > 0 ? (
                                stats.recent_orders.slice(0, 5).map(order => (
                                    <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '20px 0', fontWeight: 700 }}>{order.order_code}</td>
                                        <td style={{ padding: '20px 0', color: '#64748b' }}>#{order.user_id}</td>
                                        <td style={{ padding: '20px 0', fontWeight: 700, color: 'var(--primary)' }}>{(order.total_amount || 0).toLocaleString()} <span style={{ fontSize: '0.7rem' }}>FCFA</span></td>
                                        <td style={{ padding: '20px 0', color: '#64748b' }}>{order.payment_method}</td>
                                        <td style={{ padding: '20px 0' }}>
                                            <span className={`badge badge-${order.status === 'delivered' ? 'success' : order.status === 'pending' ? 'warning' : 'info'}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px 0' }}>
                                            <button onClick={() => navigate('/orders')} style={{ background: 'none', border: 'none', color: 'var(--secondary)', fontWeight: 700, cursor: 'pointer' }}>Gérer</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                                        Aucune activité récente.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
