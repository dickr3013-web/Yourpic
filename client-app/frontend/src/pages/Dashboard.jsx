import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user, api } = useAuth();
    const [activeTab, setActiveTab] = useState('ongoing'); // ongoing, drafts, completed
    const [orders, setOrders] = useState([]);
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ordersRes, projectsRes] = await Promise.all([
                    api.get('/client/orders'),
                    api.get('/client/projects')
                ]);
                setOrders(ordersRes.data);
                setProjects(projectsRes.data);
            } catch (err) { console.error(err); }
        };
        fetchData();
    }, []);

    const filteredContent = () => {
        if (activeTab === 'ongoing') return orders.filter(o => o.status === 'pending' || o.status === 'processing');
        if (activeTab === 'completed') return orders.filter(o => o.status === 'delivered');
        if (activeTab === 'drafts') return projects;
        return [];
    };

    return (
        <div className="container fade-in" style={{ padding: '60px 20px' }}>
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '50px', padding: '35px 50px' }}>
                <div>
                    <h1 className="section-title" style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Bonjour, <span>{user?.full_name}</span></h1>
                    <p style={{ color: '#6b705c' }}>Votre code membre : <span className="badge" style={{ fontSize: '1rem' }}>{user?.unique_code}</span></p>
                </div>
                <Link to="/create-project" className="btn btn-primary" style={{ padding: '18px 45px' }}>Démarrer un cadre</Link>
            </div>

            <div style={{ display: 'flex', gap: '40px', marginBottom: '40px', borderBottom: '2px solid #f0e4d5' }}>
                <button onClick={() => setActiveTab('ongoing')}
                    style={{
                        background: 'none', border: 'none', padding: '15px 5px', fontSize: '1.1rem', fontWeight: 600, cursor: 'pointer',
                        color: activeTab === 'ongoing' ? '#d4a373' : '#6b705c',
                        borderBottom: activeTab === 'ongoing' ? '4px solid #d4a373' : '4px solid transparent'
                    }}>
                    En préparation ({orders.filter(o => o.status === 'pending' || o.status === 'processing').length})
                </button>
                <button onClick={() => setActiveTab('drafts')}
                    style={{
                        background: 'none', border: 'none', padding: '15px 5px', fontSize: '1.1rem', fontWeight: 600, cursor: 'pointer',
                        color: activeTab === 'drafts' ? '#d4a373' : '#6b705c',
                        borderBottom: activeTab === 'drafts' ? '4px solid #d4a373' : '4px solid transparent'
                    }}>
                    Brouillons ({projects.length})
                </button>
                <button onClick={() => setActiveTab('completed')}
                    style={{
                        background: 'none', border: 'none', padding: '15px 5px', fontSize: '1.1rem', fontWeight: 600, cursor: 'pointer',
                        color: activeTab === 'completed' ? '#d4a373' : '#6b705c',
                        borderBottom: activeTab === 'completed' ? '4px solid #d4a373' : '4px solid transparent'
                    }}>
                    Projets Terminés ({orders.filter(o => o.status === 'delivered').length})
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
                {filteredContent().length > 0 ? (
                    filteredContent().map(item => (
                        <div key={item.id} className="glass-card" style={{ padding: '30px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <span className="badge" style={{
                                    background: activeTab === 'drafts' ? '#f0f9ff' : item.status === 'delivered' ? '#dcfce7' : '#fae1d8',
                                    color: activeTab === 'drafts' ? '#0369a1' : item.status === 'delivered' ? '#166534' : '#b5825e'
                                }}>
                                    {activeTab === 'drafts' ? 'Brouillon' : item.status}
                                </span>
                                <span style={{ fontSize: '0.85rem', color: '#6b705c' }}>{new Date(item.created_at).toLocaleDateString()}</span>
                            </div>
                            <h3 style={{ marginBottom: '10px' }}>{activeTab === 'drafts' ? 'Projet de cadre' : `Commande #${item.code}`}</h3>
                            {activeTab !== 'drafts' && (
                                <div style={{ color: 'var(--accent)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '25px' }}>{item.total_amount.toLocaleString()} FCFA</div>
                            )}
                            <Link to={activeTab === 'drafts' ? `/create-project?resume=${item.id}` : `/order/${item.id}`}
                                className="btn btn-outline" style={{ width: '100%', fontSize: '0.9rem' }}>
                                {activeTab === 'drafts' ? 'Reprendre mon œuvre' : 'Voir les détails'}
                            </Link>
                        </div>
                    ))
                ) : (
                    <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px', background: '#fff' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '20px' }}>✨</div>
                        <h3 style={{ marginBottom: '15px' }}>Aucun projet ici</h3>
                        <p style={{ color: '#6b705c', marginBottom: '30px' }}>Vos plus beaux souvenirs n'attendent que d'être encadrés.</p>
                        <Link to="/create-project" className="btn btn-primary">Démarrer un cadre</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
