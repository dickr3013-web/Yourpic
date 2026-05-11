import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [formData, setFormData] = useState({ full_name: '', email: '', phone_number: '', password: '' });
    const [operator, setOperator] = useState(null);
    const [loading, setLoading] = useState(false);
    const [successCode, setSuccessCode] = useState(null);
    const [error, setError] = useState('');

    const detectOperator = (val) => {
        if (!val) return null;
        if (val.startsWith('67') || ['650', '651', '652', '653', '654'].some(p => val.startsWith(p))) return 'MTN';
        if (val.startsWith('69') || ['655', '656', '657', '658', '659'].some(p => val.startsWith(p))) return 'Orange';
        return null;
    };

    const handlePhoneChange = (e) => {
        const val = e.target.value;
        setFormData({ ...formData, phone_number: val });
        setOperator(detectOperator(val));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const data = await register(formData);
            setSuccessCode(data.unique_code);
        } catch (err) {
            console.error("Registration Error:", err);
            const msg = err.response?.data?.detail || "Erreur lors de l'inscription. L'email est peut-être déjà utilisé.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    if (successCode) {
        return (
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                <div className="glass-card fade-in" style={{ textAlign: 'center', maxWidth: '500px' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🎉</div>
                    <h2 className="section-title">Bienvenue <span>Artiste</span> !</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
                        Votre compte a été créé avec succès. Voici votre code unique de membre :
                    </p>
                    <div style={{ background: '#2e2e2e', color: 'var(--accent)', padding: '20px', borderRadius: '15px', fontSize: '1.8rem', fontWeight: 900, letterSpacing: '2px', marginBottom: '40px' }}>
                        {successCode}
                    </div>
                    <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ width: '100%', padding: '16px' }}>
                        Se connecter et créer mon premier cadre
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-split-wrapper">
            <div className="auth-sidebar" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=2000&auto=format&fit=crop')` }}>
                <div className="auth-sidebar-content">
                    <h1 className="brand" style={{ fontSize: '3rem', color: 'white', marginBottom: '10px' }}>Yourpic</h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
                        Rejoignez la communauté et transformez vos souvenirs en œuvres d'art durables.
                    </p>
                </div>
            </div>

            <div className="auth-form-container">
                <div className="auth-form-card fade-in">
                    <div style={{ marginBottom: '30px' }}>
                        <h2 className="section-title" style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Devenir <span>Membre</span></h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Créez votre profil pour commencer l'aventure.</p>
                    </div>

                    {error && (
                        <div style={{ padding: '15px', background: '#fee2e2', color: '#dc2626', borderRadius: '12px', marginBottom: '25px', fontSize: '0.9rem', fontWeight: 600 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, color: '#4a4a4a', fontSize: '0.85rem', marginBottom: '8px' }}>Nom complet</label>
                                <input
                                    type="text" required
                                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1.5px solid #f0e4d5', background: 'white' }}
                                    placeholder="Jean Dupont"
                                    value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 600, color: '#4a4a4a', fontSize: '0.85rem', marginBottom: '8px' }}>Email</label>
                                <input
                                    type="email" required
                                    style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1.5px solid #f0e4d5', background: 'white' }}
                                    placeholder="jean@email.com"
                                    value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px', position: 'relative' }}>
                            <label style={{ display: 'block', fontWeight: 600, color: '#4a4a4a', fontSize: '0.85rem', marginBottom: '8px' }}>Téléphone</label>
                            <input
                                type="text" required
                                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1.5px solid #f0e4d5', background: 'white' }}
                                placeholder="6..."
                                value={formData.phone_number} onChange={handlePhoneChange}
                            />
                            {operator && (
                                <div style={{
                                    position: 'absolute', right: '12px', top: '38px',
                                    background: operator === 'MTN' ? '#ffcc00' : '#ff6600',
                                    color: operator === 'MTN' ? '#000' : '#fff',
                                    padding: '4px 10px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 900
                                }}>
                                    {operator}
                                </div>
                            )}
                        </div>

                        <div style={{ marginBottom: '35px' }}>
                            <label style={{ display: 'block', fontWeight: 600, color: '#4a4a4a', fontSize: '0.85rem', marginBottom: '8px' }}>Mot de passe</label>
                            <input
                                type="password" required
                                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1.5px solid #f0e4d5', background: 'white' }}
                                placeholder="Min. 8 caractères"
                                value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '18px', fontSize: '1.1rem' }}>
                            {loading ? 'Création...' : 'Créer mon profil'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '30px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Déjà membre ? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 800, textDecoration: 'none' }}>Se connecter</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
