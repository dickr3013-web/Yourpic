import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHistory,
    faPlusCircle,
    faDownload,
    faCheckCircle,
    faSignOutAlt,
    faExclamationTriangle,
    faTasks
} from '@fortawesome/free-solid-svg-icons';
import API_BASE_URL from '../../config';
import ProjectSimulation from '../../components/ProjectSimulation';

const Home = () => {
    const { logout, user } = useAuth();
    const [latestProject, setLatestProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/projects/`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('client_token')}` }
                });
                if (response.data.length > 0) {
                    // Sort by date to find the absolute latest one
                    const sorted = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                    setLatestProject(sorted[0]);
                }
            } catch (err) {
                console.error('Erreur récupération projets:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const models = {
        1: { name: 'Carré 20x20cm', price: 24.90, maxPhotos: 50 },
        2: { name: 'Grand 30x30cm', price: 39.90, maxPhotos: 80 },
        3: { name: 'Standard 10x15cm', price: 12.90, maxPhotos: 1 },
        4: { name: 'A4 (21x29.7cm)', price: 19.90, maxPhotos: 1 },
        5: { name: 'Style Polaroid x10', price: 9.90, maxPhotos: 10 },
        6: { name: 'Classique 10x15 x20', price: 5.90, maxPhotos: 20 },
    };

    return (
        <div className="dashboard-page" style={{ padding: '60px 0' }}>
            <div className="container">
                <div className="header-flex" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h1 className="section-title">Espace Client</h1>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <span style={{ background: 'var(--brand-light)', padding: '8px 20px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
                            {user?.full_name || user?.email}
                        </span>
                        <button onClick={logout} className="btn btn-outline" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>
                            <FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion
                        </button>
                    </div>
                </div>

                <div className="quick-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                    <Link to="/orders" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '20px', textDecoration: 'none', color: 'inherit' }}>
                        <FontAwesomeIcon icon={faHistory} style={{ color: 'var(--brand-primary)', fontSize: '1.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Historique commandes</span>
                    </Link>
                    <Link to="/new-order" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '20px', textDecoration: 'none', color: 'inherit' }}>
                        <FontAwesomeIcon icon={faPlusCircle} style={{ color: 'var(--brand-primary)', fontSize: '1.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Créer un projet</span>
                    </Link>
                </div>

                <hr style={{ border: 'none', borderTop: '2px dashed rgba(212, 163, 115, 0.4)', margin: '40px 0' }} />

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>Synchronisation de vos souvenirs...</div>
                ) : error ? (
                    <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: '#b5825e' }}>
                        <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '2rem', marginBottom: '15px' }} />
                        <p>{error}</p>
                    </div>
                ) : latestProject ? (
                    <div className="active-project animate-fade-in">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                            <h2 style={{ fontSize: '1.5rem', margin: 0 }}><strong>Dernière commande :</strong> {latestProject.name}</h2>
                            <span className="badge" style={{ padding: '8px 20px', textTransform: 'uppercase' }}>{latestProject.status}</span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center' }} className="responsive-stack">
                            <div className="simulation-preview">
                                <ProjectSimulation
                                    type={latestProject.type}
                                    model={models[latestProject.model_id]}
                                    photos={latestProject.photos.map(p => ({
                                        ...p,
                                        preview: `${API_BASE_URL}/${p.file_path.replace(/\\/g, '/')}`
                                    }))}
                                />
                            </div>
                            <div className="project-details" style={{ padding: '20px' }}>
                                <div className="glass-card" style={{ padding: '30px' }}>
                                    <h3 style={{ marginBottom: '15px' }}>État du montage</h3>
                                    <div style={{ background: '#f0f0f0', borderRadius: '10px', height: '10px', width: '100%', marginBottom: '25px', overflow: 'hidden' }}>
                                        <div style={{
                                            background: 'var(--brand-primary)',
                                            height: '100%',
                                            width: latestProject.status === 'draft' ? '40%' : '100%',
                                            borderRadius: '10px',
                                            transition: 'width 1s ease-in-out'
                                        }}></div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#4caf50' }} />
                                            <span>Format: {models[latestProject.model_id]?.name || 'Standard'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <FontAwesomeIcon icon={faTasks} style={{ color: 'var(--brand-primary)' }} />
                                            <span>Photos: {latestProject.photos.length} clichés intégrés</span>
                                        </div>
                                    </div>
                                    <Link to="/orders" className="btn" style={{ width: '100%', marginTop: '30px', textAlign: 'center' }}>
                                        Détails de la commande
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '40px', boxShadow: 'var(--shadow-soft)' }}>
                        <FontAwesomeIcon icon={faPlusCircle} style={{ fontSize: '4rem', color: 'var(--brand-light)', marginBottom: '20px' }} />
                        <h2>Pas de projet pour le moment</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Votre espace est prêt. Commencez votre premier projet de cadre ou d'album en quelques clics.</p>
                        <Link to="/new-order" className="btn" style={{ padding: '15px 40px' }}>Commencer un nouveau projet</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
