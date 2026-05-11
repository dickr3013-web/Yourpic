import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
    CheckCircle, 
    Home, 
    Package, 
    ArrowRight,
    Download
} from 'lucide-react';

const Confirmation = () => {
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('order_id');
    const navigate = useNavigate();

    return (
        <div className="confirmation-page animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', background: 'var(--bg-soft)', padding: '40px' }}>
            <div className="glass-card" style={{ maxWidth: '600px', width: '100%', padding: '60px', textAlign: 'center' }}>
                <div style={{ width: '100px', height: '100px', background: 'var(--secondary-light)', borderRadius: '50%', margin: '0 auto 30px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)' }}>
                    <CheckCircle size={60} />
                </div>
                
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '15px' }}>Merci pour votre confiance !</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '40px' }}>
                    Votre commande <strong style={{color: 'var(--primary)'}}>#{orderId?.toString().substring(0, 8).toUpperCase() || 'SUCCESS'}</strong> est enregistrée.
                    Nous commençons le traitement dès maintenant.
                </p>

                <div style={{ display: 'grid', gap: '15px' }}>
                    <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={{ width: '100%', padding: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <Home size={20} /> Retour au Dashboard
                    </button>
                    <button onClick={() => navigate('/orders')} className="btn btn-outline" style={{ width: '100%', padding: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <Package size={20} /> Suivre ma commande
                    </button>
                </div>

                <div style={{ marginTop: '40px', padding: '20px', background: 'var(--primary-light)', borderRadius: '20px', color: 'var(--primary)', fontSize: '0.9rem', fontWeight: 600 }}>
                    Un email de confirmation vous a été envoyé.
                </div>
            </div>
        </div>
    );
};

export default Confirmation;
