import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Star } from 'lucide-react';

const HeroSection = () => {
    return (
        <section style={{ padding: '80px 0', minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '60px', alignItems: 'center' }}>
                <div className="hero-content">
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        background: 'var(--primary-light)', color: 'var(--primary)',
                        padding: '8px 16px', borderRadius: '50px', fontWeight: 700,
                        fontSize: '0.9rem', marginBottom: '24px'
                    }}>
                        <Camera size={18} /> Cadres Photos Personnalisés
                    </div>
                    <h1 style={{
                        fontSize: '4.5rem', fontWeight: 800, color: 'var(--primary)',
                        lineHeight: 1.1, marginBottom: '24px', letterSpacing: '-1.5px'
                    }}>
                        Saisissez le temps avec <span style={{ color: 'var(--secondary)' }}>YourPic</span>
                    </h1>
                    <p style={{
                        fontSize: '1.2rem', color: 'var(--text-muted)',
                        marginBottom: '40px', maxWidth: '550px', lineHeight: 1.6
                    }}>
                        Transformez vos plus beaux moments en œuvres d'art uniques. Créez des cadres photos personnalisés de qualité professionnelle qui raconteront votre histoire pour les années à venir.
                    </p>
                    <div style={{ display: 'flex', gap: '20px' }}>
                        <Link to="/register" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
                            Créer mon souvenir
                        </Link>
                        <Link to="/about" className="btn btn-outline" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
                            En savoir plus
                        </Link>
                    </div>
                </div>

                <div className="hero-image" style={{ position: 'relative' }}>
                    <div className="glass-card" style={{
                        padding: '10px', borderRadius: '30px', overflow: 'hidden',
                        boxShadow: '0 30px 60px rgba(15, 23, 42, 0.15)', transform: 'rotate(-2deg)'
                    }}>
                        <img src="https://images.unsplash.com/photo-1513519245088-0e12902e35ca?auto=format&fit=crop&q=80&w=800" alt="Hero Frame" style={{ width: '100%', height: '500px', objectFit: 'cover', borderRadius: '20px' }} />
                    </div>
                    {/* Premium Floating Card */}
                    <div className="glass-card" style={{
                        position: 'absolute', bottom: '-20px', left: '-30px',
                        padding: '20px 30px', borderRadius: '20px',
                        display: 'flex', alignItems: 'center', gap: '15px', transform: 'rotate(4deg)'
                    }}>
                        <div style={{
                            width: '48px', height: '48px', background: 'var(--primary-light)',
                            borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--primary)'
                        }}>
                            <Star fill="currentColor" size={24} />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>Qualité Premium</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Artisanat local</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
