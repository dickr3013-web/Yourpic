import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faChartLine,
    faBoxOpen,
    faUsers,
    faClock,
    faEdit,
    faPrint,
    faTruck,
    faCheckCircle,
    faEnvelope,
    faPhone,
    faFilePdf,
    faSearch,
    faChevronRight,
    faFilter,
    faSignOutAlt,
    faCog,
    faBoxes,
    faMapMarkedAlt,
    faFileAlt,
    faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import API_BASE_URL from '../../config';
import { useAuth } from '../../context/AuthContext';

const Admin = () => {
    const { logout } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [period, setPeriod] = useState('day');
    const [stats, setStats] = useState({
        orders_count: 0,
        revenue: 0,
        total_users: 0,
        late_orders: 0
    });
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [zones, setZones] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
        fetchOrders();
        fetchProducts();
        fetchZones();
        fetchClients();
    }, [period]);

    const fetchStats = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/admin/stats?period=${period}`);
            setStats(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchOrders = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/admin/orders`);
            setOrders(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/products/`);
            setProducts(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchZones = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/admin/zones`);
            setZones(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchClients = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/admin/clients`);
            setClients(res.data);
        } catch (err) { console.error(err); }
    };

    const updateStatus = async (orderId, newStatus) => {
        try {
            await axios.patch(`${API_BASE_URL}/admin/orders/${orderId}/status?status=${newStatus}`, {}, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
            fetchOrders();
            fetchStats();
        } catch (err) { alert('Erreur'); }
    };

    const confirmPayment = async (orderId) => {
        try {
            if (!window.confirm("Confirmer la réception du paiement pour cette commande ?")) return;
            await axios.patch(`${API_BASE_URL}/admin/orders/${orderId}/confirm-payment`, {}, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
            fetchOrders();
            fetchStats();
        } catch (err) { alert('Erreur lors de la confirmation du paiement'); }
    };

    const SidebarItem = ({ id, icon, label }) => (
        <div
            onClick={() => setActiveTab(id)}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                padding: '15px 20px',
                cursor: 'pointer',
                borderRadius: '15px',
                background: activeTab === id ? 'var(--brand-primary)' : 'transparent',
                color: activeTab === id ? 'white' : 'var(--text-main)',
                transition: 'all 0.3s',
                marginBottom: '5px'
            }}
        >
            <FontAwesomeIcon icon={icon} />
            <span style={{ fontWeight: 600 }}>{label}</span>
        </div>
    );

    return (
        <div className="admin-layout" style={{ display: 'flex', minHeight: '100vh', background: '#f5efeb' }}>
            {/* Sidebar */}
            <aside style={{ width: '280px', background: 'white', padding: '30px 20px', boxShadow: '5px 0 15px rgba(0,0,0,0.02)', position: 'sticky', top: 0, height: '100vh' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '40px', padding: '0 10px' }}>
                    Yourpic<span style={{ color: 'var(--brand-primary)' }}>.</span> Admin
                </div>

                <nav>
                    <SidebarItem id="dashboard" icon={faChartLine} label="Tableau de bord" />
                    <SidebarItem id="orders" icon={faBoxOpen} label="Commandes" />
                    <SidebarItem id="products" icon={faBoxes} label="Produits / Tarifs" />
                    <SidebarItem id="logistics" icon={faMapMarkedAlt} label="Zones livraison" />
                    <SidebarItem id="clients" icon={faUsers} label="Clients" />
                    <SidebarItem id="reports" icon={faFileAlt} label="Rapports" />
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '40px' }}>
                    <button onClick={logout} className="btn-outline" style={{ width: '100%', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '40px' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>
                        {activeTab === 'dashboard' && 'Aperçu général'}
                        {activeTab === 'orders' && 'Gestion Commandes'}
                        {activeTab === 'products' && 'Catalogue & Prix'}
                        {activeTab === 'logistics' && 'Zones & Tarifs'}
                        {activeTab === 'clients' && 'Base Clients'}
                        {activeTab === 'reports' && 'Rapports de ventes'}
                    </h1>

                    {activeTab === 'dashboard' && (
                        <div style={{ display: 'flex', background: 'white', padding: '5px', borderRadius: '15px', boxShadow: 'var(--shadow-soft)' }}>
                            {['day', 'week', 'month', 'year'].map(p => (
                                <button
                                    key={p}
                                    onClick={() => setPeriod(p)}
                                    style={{
                                        padding: '8px 15px',
                                        border: 'none',
                                        background: period === p ? 'var(--brand-primary)' : 'transparent',
                                        color: period === p ? 'white' : 'var(--text-muted)',
                                        borderRadius: '10px',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {p === 'day' ? 'Aujourd\'hui' : p}
                                </button>
                            ))}
                        </div>
                    )}
                </header>

                {/* Dashboard View */}
                {activeTab === 'dashboard' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                            <div className="glass-card" style={{ padding: '25px', background: 'white' }}>
                                <div style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>Commandes</div>
                                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.orders_count}</div>
                            </div>
                            <div className="glass-card" style={{ padding: '25px', background: 'white' }}>
                                <div style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>Chiffre d'affaires</div>
                                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.revenue?.toFixed(2)}€</div>
                            </div>
                            <div className="glass-card" style={{ padding: '25px', background: 'white', color: stats.late_orders > 0 ? '#b5825e' : 'inherit' }}>
                                <div style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>En retard</div>
                                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.late_orders}</div>
                            </div>
                            <div className="glass-card" style={{ padding: '25px', background: 'white' }}>
                                <div style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>Clients total</div>
                                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.total_users}</div>
                            </div>
                        </div>

                        <div className="glass-card" style={{ background: 'white', padding: '30px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h3 style={{ margin: 0 }}>Commandes récentes</h3>
                                <button onClick={() => setActiveTab('orders')} style={{ color: 'var(--brand-primary)', border: 'none', background: 'none', fontWeight: 600, cursor: 'pointer' }}>Voir tout</button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {orders.slice(0, 5).map(o => (
                                    <div key={o.id} style={{ display: 'flex', alignItems: 'center', padding: '15px', background: '#fcfaf9', borderRadius: '15px', border: '1px solid #eee' }}>
                                        <div style={{ width: '80px', fontWeight: 800, color: 'var(--brand-primary)' }}>#{o.id}</div>
                                        <div style={{ flex: 1, fontWeight: 600 }}>{o.user?.full_name || 'Client'}</div>
                                        <div style={{ width: '150px', color: 'var(--text-muted)' }}>{o.total_amount.toFixed(2)}€</div>
                                        <div style={{ width: '120px' }}><span className="badge" style={{ background: o.status === 'pending' ? '#fff3e0' : '#e8f5e9' }}>{o.status}</span></div>
                                        <FontAwesomeIcon icon={faChevronRight} style={{ color: '#ccc' }} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Orders View */}
                {activeTab === 'orders' && (
                    <div className="glass-card animate-fade-in" style={{ background: 'white', padding: '30px' }}>
                        <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
                            <div style={{ flex: 1, position: 'relative' }}>
                                <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
                                <input type="text" placeholder="Rechercher une commande..." style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '15px', border: '1px solid #eee' }} />
                            </div>
                            <button className="btn-outline" style={{ borderRadius: '15px' }}><FontAwesomeIcon icon={faFilter} /> Filtres</button>
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #eee', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>ID</th>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Client</th>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Date</th>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Total</th>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Paiement</th>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Statut</th>
                                    <th style={{ textAlign: 'center', padding: '15px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(o => (
                                    <tr key={o.id} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '15px', fontWeight: 800 }}>#{o.id}</td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ fontWeight: 600 }}>{o.user?.full_name || 'Client'}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#999' }}>{o.user?.email}</div>
                                        </td>
                                        <td style={{ padding: '15px', color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                                        <td style={{ padding: '15px', fontWeight: 700 }}>{o.total_amount.toLocaleString()} FCFA</td>
                                        <td style={{ padding: '15px' }}>
                                            <span style={{ 
                                                fontSize: '0.75rem', fontWeight: 800, padding: '4px 10px', borderRadius: '10px',
                                                background: o.payment_status === 'confirmé' ? '#dcfce7' : '#fee2e2',
                                                color: o.payment_status === 'confirmé' ? '#10b981' : '#ef4444'
                                            }}>
                                                {o.payment_status === 'confirmé' ? 'PAYÉ' : 'NON PAYÉ'}
                                            </span>
                                            <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '4px' }}>{o.payment_method}</div>
                                        </td>
                                        <td style={{ padding: '15px' }}><span className="badge">{o.status}</span></td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                                {o.payment_method === 'Especes' && o.payment_status !== 'confirmé' && (
                                                    <button onClick={() => confirmPayment(o.id)} className="action-btn" title="Confirmer Paiement" style={{ background: '#dcfce7', borderColor: '#10b981', color: '#10b981' }}>
                                                        <FontAwesomeIcon icon={faCheckCircle} />
                                                    </button>
                                                )}
                                                <button onClick={() => updateStatus(o.id, 'en cours')} className="action-btn" title="Mettre en cours"><FontAwesomeIcon icon={faClock} /></button>
                                                <button onClick={() => updateStatus(o.id, 'shipped')} className="action-btn" title="Expédition"><FontAwesomeIcon icon={faTruck} /></button>
                                                <button onClick={() => updateStatus(o.id, 'livrée')} className="action-btn" title="Livrée"><FontAwesomeIcon icon={faCheckCircle} /></button>
                                                <a href={`${API_BASE_URL}/admin/orders/${o.id}/pdf`} target="_blank" className="action-btn" title="PDF"><FontAwesomeIcon icon={faFilePdf} /></a>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Products View */}
                {activeTab === 'products' && (
                    <div className="glass-card animate-fade-in" style={{ background: 'white', padding: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Catalogue Produits</h2>
                            <button className="btn" style={{ fontSize: '0.9rem', padding: '10px 20px' }}>+ Nouveau Produit</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                            {products.map(p => (
                                <div key={p.id} style={{ padding: '20px', border: '1px solid #eee', borderRadius: '20px', display: 'flex', gap: '15px' }}>
                                    <div style={{ width: '60px', height: '60px', background: '#f5f5f5', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <FontAwesomeIcon icon={faBoxes} style={{ color: 'var(--brand-primary)' }} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{p.category}</div>
                                        <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontWeight: 800 }}>{p.price.toFixed(2)}€</span>
                                            <button style={{ border: 'none', background: 'none', color: 'var(--brand-primary)', cursor: 'pointer' }}><FontAwesomeIcon icon={faEdit} /></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Logistics View */}
                {activeTab === 'logistics' && (
                    <div className="glass-card animate-fade-in" style={{ background: 'white', padding: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Zones de Livraison</h2>
                            <button className="btn" style={{ fontSize: '0.9rem', padding: '10px 20px' }}>+ Ajouter une zone</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                            {zones.map(z => (
                                <div key={z.id} style={{ padding: '20px', border: '1px solid #eee', borderRadius: '20px', textAlign: 'center' }}>
                                    <FontAwesomeIcon icon={faMapMarkedAlt} style={{ fontSize: '2rem', color: 'var(--brand-primary)', marginBottom: '15px' }} />
                                    <div style={{ fontWeight: 700 }}>{z.name}</div>
                                    <div style={{ color: 'var(--text-muted)' }}>{z.city}</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '10px' }}>{z.fee.toFixed(2)}€</div>
                                </div>
                            ))}
                            {zones.length === 0 && <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '40px', color: '#999' }}>Aucune zone configurée.</div>}
                        </div>
                    </div>
                )}

                {/* Clients View */}
                {activeTab === 'clients' && (
                    <div className="glass-card animate-fade-in" style={{ background: 'white', padding: '30px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #eee', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Client</th>
                                    <th style={{ textAlign: 'left', padding: '15px' }}>Email</th>
                                    <th style={{ textAlign: 'center', padding: '15px' }}>Commandes</th>
                                    <th style={{ textAlign: 'center', padding: '15px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clients.map(c => (
                                    <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '15px', fontWeight: 600 }}>{c.full_name || 'Sans nom'}</td>
                                        <td style={{ padding: '15px' }}>{c.email}</td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}><span className="badge" style={{ background: 'var(--brand-light)' }}>{c.order_count}</span></td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <button className="action-btn" title="Contacter"><FontAwesomeIcon icon={faWhatsapp} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Reports View */}
                {activeTab === 'reports' && (
                    <div className="animate-fade-in" style={{ textAlign: 'center', padding: '100px 40px', background: 'white', borderRadius: '30px' }}>
                        <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '4rem', color: 'var(--brand-light)', marginBottom: '20px' }} />
                        <h3>Module de rapports avancé</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Ce module est en cours de déploiement. Il permettra d'analyser les marges et les performances par ville.</p>
                    </div>
                )}
            </main>

            <style>{`
                .action-btn {
                    padding: 8px 12px;
                    border: 1px solid #eee;
                    background: white;
                    border-radius: 10px;
                    cursor: pointer;
                    color: var(--text-main);
                    transition: all 0.2s;
                }
                .action-btn:hover {
                    background: var(--brand-primary);
                    color: white;
                    border-color: var(--brand-primary);
                }
                .badge {
                    padding: 5px 12px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                    font-weight: 700;
                    text-transform: uppercase;
                }
            `}</style>
        </div>
    );
};

export default Admin;
