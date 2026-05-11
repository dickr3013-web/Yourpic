import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHourglassHalf,
    faCameraRetro,
    faImages,
    faCloudUploadAlt,
    faMagic,
    faGift,
    faPrint,
    faTableCellsLarge,
    faBook,
    faStar,
    faUser,
    faArrowRight,
    faHistory,
    faPlusCircle,
    faCheckCircle,
    faTasks
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faInstagram, faFacebook } from '@fortawesome/free-brands-svg-icons';
import API_BASE_URL from '../../config';
import ProjectSimulation from '../../components/ProjectSimulation';

const Dashboard = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [latestProject, setLatestProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/v1/projects/`);
                if (response.data.length > 0) {
                    const sorted = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                    setLatestProject(sorted[0]);
                }
            } catch (err) {
                console.error('Erreur lors de la récupération du dernier projet');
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
        <div className="landing-page" style={{ background: 'var(--bg-primary)' }}>
            <header className="container" style={{ position: 'relative', zIndex: 10 }}>
                <nav className="navbar" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '30px 0',
                }}>
                    <div className="logo" style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: 'var(--text-main)',
                        letterSpacing: '-1px'
                    }}>
                        Yourpic<span style={{ color: 'var(--brand-primary)' }}>.</span>
                    </div>

                    <div className="nav-links" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{user?.full_name || user?.email}</span>
                        <button onClick={logout} className="btn btn-outline" style={{ padding: '8px 25px', fontSize: '0.9rem' }}>
                            Déconnexion
                        </button>
                    </div>
                </nav>
            </header>

            {/* HERO SECTION */}
            <section className="hero" style={{
                minHeight: '85vh',
                display: 'flex',
                alignItems: 'center',
                position: 'relative',
                marginTop: '-100px',
                paddingTop: '100px'
            }}>
                <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '60px', flexWrap: 'wrap' }}>
                    <div className="hero-text animate-fade-in" style={{ flex: '1 1 500px' }}>
                        <div className="signature" style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'white',
                            padding: '8px 20px',
                            borderRadius: '30px',
                            color: 'var(--brand-primary)',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                            marginBottom: '30px'
                        }}>
                            <FontAwesomeIcon icon={faHourglassHalf} /> Saisissez le temps.
                        </div>
                        <h1 style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1, marginBottom: '25px', color: 'var(--text-main)' }}>
                            Vos photos,<br />
                            <span style={{ color: 'var(--brand-primary)' }}>vos trésors.</span>
                        </h1>
                        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '40px', maxWidth: '550px' }}>
                            Ne laissez plus vos souvenirs dormir dans votre téléphone. Transformez-les en objets d'art tangibles en quelques clics.
                        </p>
                        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                            <Link to="/user-space" className="btn" style={{ fontSize: '1.1rem', padding: '18px 40px' }}>
                                Créer mon souvenir <FontAwesomeIcon icon={faArrowRight} />
                            </Link>
                            <Link to="/user-space" className="btn btn-outline" style={{ border: 'none', background: 'white' }}>
                                <FontAwesomeIcon icon={faPlusCircle} /> Commencer maintenant
                            </Link>
                            <a href="https://wa.me/237600000000" target="_blank" rel="noreferrer" className="btn btn-outline" style={{ border: 'none', background: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FontAwesomeIcon icon={faWhatsapp} /> WhatsApp Admin
                            </a>
                        </div>
                    </div>

                    <div className="hero-visual animate-fade-in" style={{ flex: '1 1 400px', perspective: '1000px' }}>
                        <div style={{
                            background: 'var(--hero-gradient)',
                            borderRadius: '50px',
                            padding: '40px',
                            transform: 'rotateY(-5deg) rotateX(10deg)',
                            boxShadow: 'var(--shadow-medium)',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ position: 'relative', zIndex: 2 }}>
                                <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                                    <div style={{ width: '40%', height: '120px', background: 'rgba(255,255,255,0.8)', borderRadius: '15px' }}></div>
                                    <div style={{ width: '60%', height: '120px', background: 'rgba(255,255,255,0.4)', borderRadius: '15px' }}></div>
                                </div>
                                <div style={{ width: '100%', height: '200px', background: 'rgba(255,255,255,0.9)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FontAwesomeIcon icon={faImages} style={{ fontSize: '4rem', color: 'var(--brand-primary)' }} />
                                </div>
                            </div>
                            <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'var(--brand-primary)', opacity: '0.1', borderRadius: '50%' }}></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ESPACE CLIENT / DERNIERE COMMANDE */}
            <section style={{ padding: '80px 0', background: 'var(--bg-light)' }}>
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                        <h2 style={{ fontSize: '2.5rem' }}>Espace Client</h2>
                        <Link to="/user-space" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FontAwesomeIcon icon={faHistory} /> Accéder à mon compte
                        </Link>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>Chargement de vos souvenirs...</div>
                    ) : latestProject ? (
                        <div className="glass-card" style={{ padding: '40px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                                <h3 style={{ margin: 0 }}>Dernière commande : <strong>{latestProject.name}</strong></h3>
                                <span className="badge" style={{ padding: '8px 20px', background: 'var(--brand-primary)', color: 'white', borderRadius: '20px' }}>{latestProject.status}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center' }} className="responsive-stack">
                                <ProjectSimulation
                                    type={latestProject.type}
                                    model={models[latestProject.model_id]}
                                    photos={latestProject.photos.map(p => ({
                                        ...p,
                                        preview: `${API_BASE_URL}/${p.file_path.replace(/\\/g, '/')}`
                                    }))}
                                />
                                <div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#4caf50' }} />
                                            <span>Format: {models[latestProject.model_id]?.name || 'Standard'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <FontAwesomeIcon icon={faTasks} style={{ color: 'var(--brand-primary)' }} />
                                            <span>Photos: {latestProject.photos.length} clichés intégrés</span>
                                        </div>
                                    </div>
                                    <Link to="/orders" className="btn" style={{ width: '100%', textAlign: 'center' }}>
                                        Voir l'historique complet
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                            <FontAwesomeIcon icon={faPlusCircle} style={{ fontSize: '4rem', color: 'var(--brand-light)', marginBottom: '20px' }} />
                            <h3>Aucune commande pour le moment</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>Commencez votre premier projet pour voir votre historique ici.</p>
                            <Link to="/user-space" className="btn">Démarrer un projet</Link>
                        </div>
                    )}
                </div>
            </section>

            {/* PRODUCTS SECTION */}
            <section style={{ padding: '100px 0', background: 'white' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '15px' }}>Nos Produits Phares</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Découvrez ce que vous pouvez créer aujourd'hui</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
                        {[
                            { icon: faPrint, title: 'Tirages Classiques', desc: 'Le charme intemporel du papier photo haute densité.', price: '0,29€' },
                            { icon: faTableCellsLarge, title: 'Types Bois', desc: 'Mettez en valeur vos murs avec nos types artisanaux.', price: '12,90€' },
                            { icon: faBook, title: 'Albums Souvenirs', desc: 'Un livre d\'histoires à feuilleter pour la vie.', price: '24,90€' }
                        ].map((p, i) => (
                            <div key={i} className="glass-card" style={{ padding: '40px', transition: 'all 0.3s' }}>
                                <FontAwesomeIcon icon={p.icon} style={{ fontSize: '2.5rem', color: 'var(--brand-primary)', marginBottom: '25px' }} />
                                <h3 style={{ marginBottom: '15px' }}>{p.title}</h3>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '0.95rem' }}>{p.desc}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                    <span style={{ fontWeight: 800, color: 'var(--brand-secondary)' }}>Dès {p.price}</span>
                                    <FontAwesomeIcon icon={faStar} style={{ color: 'rgba(0,0,0,0.05)' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer style={{ padding: '60px 0', borderTop: '1px solid var(--accent-soft)' }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ fontWeight: 800 }}>Yourpic. <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>Saisissez le temps.</span></div>
                    <div style={{ display: 'flex', gap: '30px' }}>
                        <a href="#" style={{ color: 'var(--brand-primary)' }}><FontAwesomeIcon icon={faInstagram} size="lg" /></a>
                        <a href="#" style={{ color: 'var(--brand-primary)' }}><FontAwesomeIcon icon={faFacebook} size="lg" /></a>
                        <a href="#" style={{ color: 'var(--brand-primary)' }}><FontAwesomeIcon icon={faWhatsapp} size="lg" /></a>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>© 2026 Yourpic Studio. Tous droits réservés.</div>
                </div>
            </footer>
        </div>
    );
};

export default Dashboard;
