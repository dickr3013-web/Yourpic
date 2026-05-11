import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    faUserPlus,
    faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faInstagram, faFacebook } from '@fortawesome/free-brands-svg-icons';

const Landing = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            navigate('/dashboard');
        }
    }, [token, navigate]);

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
                        <Link to="/login" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 600, fontSize: '0.95rem' }}>
                            Connexion
                        </Link>
                        <Link to="/register" className="btn" style={{ padding: '10px 25px', fontSize: '0.9rem' }}>
                            S'inscrire
                        </Link>
                    </div>
                </nav>
            </header>

            {/* HERO SECTION - REINVENTED */}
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
                            <Link to="/register" className="btn" style={{ fontSize: '1.1rem', padding: '18px 40px' }}>
                                Créer mon souvenir <FontAwesomeIcon icon={faArrowRight} />
                            </Link>
                            <a href="https://wa.me/237600000000" target="_blank" rel="noreferrer" className="btn btn-outline" style={{ border: 'none', background: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FontAwesomeIcon icon={faWhatsapp} /> Support Direct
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
                            {/* Decorative bubbles */}
                            <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '150px', height: '150px', background: 'var(--brand-primary)', opacity: '0.1', borderRadius: '50%' }}></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* PRODUCTS SECTION */}
            <section style={{ padding: '100px 0', background: 'white' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '15px' }}>Choisissez votre support</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Qualité premium garantie pour chaque impression</p>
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

            {/* TRUST & EMOTION */}
            <section style={{ padding: '100px 0', textAlign: 'center' }}>
                <div className="container">
                    <div style={{
                        background: 'var(--text-main)',
                        color: 'white',
                        padding: '100px 40px',
                        borderRadius: '60px',
                        backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(212, 163, 115, 0.1) 0%, transparent 40%)'
                    }}>
                        <h2 style={{ fontSize: '3.5rem', fontWeight: 300, marginBottom: '10px' }}>Le temps passe.</h2>
                        <h2 style={{ fontSize: '3.5rem', color: 'var(--brand-primary)' }}>Vos souvenirs méritent mieux qu'un cloud.</h2>
                        <Link to="/register" className="btn" style={{ marginTop: '50px' }}>
                            Commencer l'aventure
                        </Link>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '50px', marginTop: '60px', opacity: 0.6, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FontAwesomeIcon icon={faMagic} /> Montage Auto</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FontAwesomeIcon icon={faGift} /> Emballage Cadeau</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FontAwesomeIcon icon={faWhatsapp} /> Support 24/7</div>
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

export default Landing;
