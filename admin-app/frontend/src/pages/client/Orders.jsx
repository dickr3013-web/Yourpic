import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArrowLeft,
    faHistory,
    faEye,
    faRedo,
    faClock,
    faCheckCircle,
    faExclamationTriangle,
    faTimes,
    faTruck,
    faCalendarAlt,
    faTag
} from '@fortawesome/free-solid-svg-icons';
import API_BASE_URL from '../../config';

const Orders = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedProject, setSelectedProject] = useState(null);
    const navigate = useNavigate();

    const models = {
        1: { name: 'Carré 20x20cm', price: 24.90 },
        2: { name: 'Grand 30x30cm', price: 39.90 },
        3: { name: 'Standard 10x15cm', price: 12.90 },
        4: { name: 'A4 (21x29.7cm)', price: 19.90 },
        5: { name: 'Style Polaroid x10', price: 9.90 },
        6: { name: 'Classique 10x15 x20', price: 5.90 },
    };

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/v1/projects/`);
                // Sort by date descending
                const sorted = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                setProjects(sorted);
            } catch (err) {
                setError('Impossible de charger l\'historique.');
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const calculateDeliveryDate = (dateString) => {
        const date = new Date(dateString);
        date.setDate(date.getDate() + 7); // 7 days delivery time
        return date.toLocaleDateString();
    };

    const getStatusStyle = (status) => {
        switch (status.toLowerCase()) {
            case 'completed': return { background: '#e8f5e9', color: '#2e7d32' };
            case 'draft': return { background: '#fff3e0', color: '#ef6c00' };
            case 'ordered': return { background: '#e3f2fd', color: '#1565c0' };
            default: return { background: '#f5f5f5', color: '#757575' };
        }
    };

    return (
        <div className="orders-page" style={{ padding: '60px 0' }}>
            <div className="container" style={{ maxWidth: '900px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                    <button onClick={() => navigate('/dashboard')} className="btn-outline" style={{ borderRadius: '50%', width: '45px', height: '45px', padding: 0 }}>
                        <FontAwesomeIcon icon={faArrowLeft} />
                    </button>
                    <h1 style={{ margin: 0, fontSize: '2.2rem' }}>Mon Historique</h1>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>Chargement de vos souvenirs...</div>
                ) : error ? (
                    <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: '#b5825e' }}>
                        <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '2rem', marginBottom: '15px' }} />
                        <p>{error}</p>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                        <FontAwesomeIcon icon={faHistory} style={{ fontSize: '4rem', color: 'var(--brand-light)', marginBottom: '20px' }} />
                        <h2>Aucun projet pour le moment</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Commencez à créer votre premier souvenir aujourd'hui !</p>
                        <Link to="/new-order" className="btn">Créer un projet</Link>
                    </div>
                ) : (
                    <div className="orders-list" style={{ display: 'grid', gap: '20px' }}>
                        {projects.map(project => (
                            <div key={project.id} className="glass-card animate-fade-in" style={{ padding: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                    <div style={{ width: '60px', height: '60px', background: 'var(--brand-light)', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <FontAwesomeIcon icon={faClock} style={{ color: 'var(--brand-primary)', fontSize: '1.5rem' }} />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: '0 0 5px 0' }}>{project.name}</h3>
                                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            <span>{new Date(project.created_at).toLocaleDateString()}</span>
                                            <span style={{
                                                padding: '3px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                ...getStatusStyle(project.status)
                                            }}>
                                                {project.status === 'draft' ? 'Brouillon' : project.status}
                                            </span>
                                            <span>{project.photos?.length || 0} photos</span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => setSelectedProject(project)} className="btn btn-outline" style={{ padding: '8px 15px', fontSize: '0.85rem' }}>
                                        <FontAwesomeIcon icon={faEye} style={{ marginRight: '5px' }} /> Détails
                                    </button>
                                    <button className="btn" style={{ padding: '8px 15px', fontSize: '0.85rem' }}>
                                        <FontAwesomeIcon icon={faRedo} style={{ marginRight: '5px' }} /> Re-commander
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* DETAILS MODAL */}
                {selectedProject && (
                    <div style={{
                        position: 'fixed',
                        top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        backdropFilter: 'blur(5px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }} onClick={() => setSelectedProject(null)}>
                        <div className="glass-card animate-scale-in" style={{
                            maxWidth: '600px',
                            width: '100%',
                            background: 'white',
                            padding: '40px',
                            position: 'relative'
                        }} onClick={e => e.stopPropagation()}>
                            <button onClick={() => setSelectedProject(null)} style={{
                                position: 'absolute',
                                top: '20px', right: '20px',
                                border: 'none', background: 'none',
                                cursor: 'pointer', fontSize: '1.2rem'
                            }}>
                                <FontAwesomeIcon icon={faTimes} />
                            </button>

                            <h2 style={{ marginBottom: '30px' }}>Détails de la commande</h2>

                            <div style={{ display: 'grid', gap: '25px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Code Commande:</span>
                                    <strong>#CF-{selectedProject.id.toString().padStart(5, '0')}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Projet:</span>
                                    <strong>{selectedProject.name}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Type/Modèle:</span>
                                    <strong>{models[selectedProject.model_id]?.name || selectedProject.type}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Prix Total:</span>
                                    <strong style={{ color: 'var(--brand-primary)', fontSize: '1.2rem' }}>
                                        {models[selectedProject.model_id]?.price || 0} €
                                    </strong>
                                </div>

                                <div className="delivery-info" style={{ background: 'var(--accent-soft)', padding: '20px', borderRadius: '15px', marginTop: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                                        <FontAwesomeIcon icon={faCalendarAlt} style={{ color: 'var(--brand-primary)' }} />
                                        <div>
                                            <span style={{ fontSize: '0.8rem', display: 'block', color: 'var(--text-muted)' }}>Date de création</span>
                                            <strong>{new Date(selectedProject.created_at).toLocaleDateString()}</strong>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                                        <FontAwesomeIcon icon={faTruck} style={{ color: 'var(--brand-primary)' }} />
                                        <div>
                                            <span style={{ fontSize: '0.8rem', display: 'block', color: 'var(--text-muted)' }}>Délai de livraison estimé</span>
                                            <strong>5 à 7 jours ouvrés</strong>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#4caf50' }} />
                                        <div>
                                            <span style={{ fontSize: '0.8rem', display: 'block', color: 'var(--text-muted)' }}>Date de livraison prévue</span>
                                            <strong style={{ color: '#2e7d32' }}>{calculateDeliveryDate(selectedProject.created_at)}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '35px', display: 'flex', gap: '15px' }}>
                                <button className="btn" style={{ flex: 1 }}>
                                    Suivre mon colis
                                </button>
                                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setSelectedProject(null)}>
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
