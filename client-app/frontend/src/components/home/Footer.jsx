import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

const Footer = () => {
    return (
        <footer style={{ padding: '80px 0', background: 'var(--primary)', color: '#fff' }}>
            <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: '60px', marginBottom: '60px' }}>
                    <div className="footer-brand">
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '20px', letterSpacing: '-1px' }}>
                            Yourpic<span style={{ color: 'var(--secondary)' }}>.</span>
                        </div>
                        <p style={{ opacity: 0.7, lineHeight: 1.6, maxWidth: '300px' }}>
                            Saisissez le temps. Transformez vos moments numériques en trésors physiques avec nos cadres et albums artisanaux.
                        </p>
                        <a href="https://wa.me/237600000000" style={{ 
                            display: 'inline-flex', alignItems: 'center', gap: '8px', 
                            background: '#25D366', color: '#fff', padding: '12px 24px', 
                            borderRadius: '50px', textDecoration: 'none', fontWeight: 700,
                            marginTop: '24px'
                        }}>
                            <MessageCircle size={20} /> Support WhatsApp
                        </a>
                    </div>

                    <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>Produits</h4>
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <li><Link to="/products/frames" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>Nos Cadres</Link></li>
                            <li><Link to="/products/albums" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>Albums Photos</Link></li>
                            <li><Link to="/products/prints" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>Tirages d'Art</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>Compte</h4>
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <li><Link to="/login" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>Se connecter</Link></li>
                            <li><Link to="/register" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>S'inscrire</Link></li>
                            <li><Link to="/dashboard" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>Mes Commandes</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>Légal</h4>
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <li><Link to="/legal/cgu" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>CGU</Link></li>
                            <li><Link to="/legal/privacy" style={{ color: '#fff', opacity: 0.7, textDecoration: 'none' }}>Confidentialité</Link></li>
                        </ul>
                    </div>
                </div>

                <div style={{ 
                    paddingTop: '40px', borderTop: '1px solid rgba(255,255,255,0.1)', 
                    textAlign: 'center', opacity: 0.5, fontSize: '0.9rem' 
                }}>
                    © 2026 Yourpic. Tous droits réservés. Design Premium par Unig.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
