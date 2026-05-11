import React from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';

const FinalCTA = () => {
    return (
        <section style={{ padding: '100px 0', textAlign: 'center' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <h2 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '24px' }}>
                    Prêt à sublimer <span style={{ color: 'var(--secondary)' }}>votre intérieur</span> ?
                </h2>
                <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '48px' }}>
                    Rejoignez des milliers de clients qui font confiance à Yourpic pour immortaliser leurs plus beaux instants. La création ne prend que quelques minutes.
                </p>
                <Link to="/register" className="btn btn-primary" style={{ padding: '18px 48px', fontSize: '1.2rem' }}>
                    Saisir le temps maintenant
                </Link>
                
                <div style={{ marginTop: '60px', display: 'flex', justifyContent: 'center', gap: '32px', opacity: 0.6 }}>
                    <span style={{ fontWeight: 600 }}>💳 Paiement Sécurisé</span>
                    <span style={{ fontWeight: 600 }}>🚚 Livraison Partout</span>
                    <span style={{ fontWeight: 600 }}>⭐ Qualité Garantie</span>
                </div>
            </div>
        </section>
    );
};

export default FinalCTA;
