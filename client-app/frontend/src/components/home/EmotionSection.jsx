import React from 'react';
import { Heart } from 'lucide-react';

const EmotionSection = () => {
    return (
        <section style={{ padding: '120px 0', background: 'linear-gradient(135deg, var(--primary) 0%, #1e3a8a 100%)', color: '#fff', borderRadius: '60px', margin: '0 24px', textAlign: 'center' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <div style={{ marginBottom: '32px' }}>
                    <Heart size={64} fill="rgba(255,255,255,0.2)" strokeWidth={1.5} />
                </div>
                <h2 style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '24px', lineHeight: 1.2 }}>
                    Plus qu'un cadre, <br /><span style={{ color: 'var(--secondary)' }}>une émotion</span> suspendue.
                </h2>
                <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '48px', lineHeight: 1.6 }}>
                    Yourpic a été conçu pour ceux qui croient que les souvenirs disparus dans nos téléphones méritent de briller sur nos murs. Nous mettons tout notre cœur dans chaque impression.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', opacity: 0.8 }}>
                    <div>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>2000+</div>
                        <div style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Souvenirs Créés</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>100%</div>
                        <div style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Satisfait</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>72h</div>
                        <div style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Délai Moyen</div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EmotionSection;
