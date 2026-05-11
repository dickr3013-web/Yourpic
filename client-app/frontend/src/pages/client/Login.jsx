import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowLeft,
    Camera,
    LogIn
} from 'lucide-react';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(location.state?.message || '');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);
        try {
            await login(email, password);
            const destination = location.state?.from || '/dashboard';
            navigate(destination);
        } catch (err) {
            console.error('Login error:', err);
            setError(err.response?.data?.detail || 'Identifiants invalides.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ display: 'flex', minHeight: '100vh', background: 'var(--white)' }}>
            {/* LEFT SIDE - BRANDING & IMAGE */}
            <div className="hide-mobile" style={{
                flex: 1.2,
                background: 'linear-gradient(rgba(30, 58, 138, 0.85), rgba(30, 58, 138, 0.95)), url("https://images.unsplash.com/photo-1542038784456-1ea8e935640e?q=80&w=1000&auto=format&fit=crop")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'var(--white)',
                padding: '60px',
                textAlign: 'center',
                position: 'relative'
            }}>
                <div style={{ position: 'absolute', top: '40px', left: '40px' }} className="logo">
                    <span style={{ color: 'white' }}>YourPic</span><span style={{ color: 'var(--secondary)' }}>.</span>
                </div>

                <div style={{
                    width: '100px', height: '100px', background: 'rgba(255,255,255,0.1)',
                    borderRadius: '24px', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', marginBottom: '40px', backdropFilter: 'blur(10px)'
                }}>
                    <Camera size={50} strokeWidth={1.5} />
                </div>

                <h1 style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '24px', lineHeight: 1, letterSpacing: '-2px' }}>
                    Saisissez <br /><span style={{ color: 'var(--secondary)' }}>le temps.</span>
                </h1>
                <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '400px', lineHeight: 1.6, margin: '0 auto' }}>
                    Connectez-vous pour continuer votre voyage créatif et gérer vos cadres personnalisés.
                </p>

                <div style={{ position: 'absolute', bottom: '40px', display: 'flex', gap: '20px', opacity: 0.6, fontSize: '0.8rem', fontWeight: 700 }}>
                    <span>QUALITÉ PREMIUM</span>
                    <span>•</span>
                    <span>LIVRAISON RAPIDE</span>
                    <span>•</span>
                    <span>DESIGN UNIQUE</span>
                </div>
            </div>

            {/* RIGHT SIDE - FORM */}
            <div style={{ flex: 1, padding: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-soft)' }}>
                <div className="glass-card" style={{ maxWidth: '480px', width: '100%', padding: '50px', background: 'var(--white)' }}>
                    <div style={{ marginBottom: '40px', textAlign: 'center' }}>
                        <div style={{ width: '48px', height: '48px', background: 'var(--primary-light)', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: '16px' }}>
                            <LogIn size={24} />
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>Espace Client</h2>
                        <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Ravis de vous revoir !</p>
                    </div>

                    {successMessage && (
                        <div className="badge badge-success" style={{ width: '100%', marginBottom: '24px', padding: '12px', textTransform: 'none', textAlign: 'center' }}>
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '12px', marginBottom: '24px', fontSize: '0.9rem', fontWeight: 700, textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '24px' }}>
                        <div>
                            <label className="form-label">EMAIL OU NUMÉRO DE TÉLÉPHONE</label>
                            <div style={{ position: 'relative' }}>
                                <Mail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="jean@exemple.com ou 6XXXXXXXX"
                                    required
                                    style={{ paddingLeft: '48px' }}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <label className="form-label" style={{ margin: 0 }}>MOT DE PASSE</label>
                                <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 800 }}>Oublié ?</Link>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <Lock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-input"
                                    placeholder="••••••••"
                                    required
                                    style={{ paddingLeft: '48px', paddingRight: '48px' }}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '16px', borderRadius: '16px' }}>
                            {loading ? 'Authentification...' : 'Se connecter'}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '32px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Nouveau ici ? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 800, textDecoration: 'none' }}>Créer un compte</Link>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #f1f5f9' }}>
                        <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                            <ArrowLeft size={16} /> Retour à l'accueil
                        </Link>
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 1024px) {
                    .hide-mobile { display: none !important; }
                }
            `}</style>
        </div>
    );
};

export default Login;
