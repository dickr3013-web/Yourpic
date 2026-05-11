import React, { useState, useEffect } from 'react';
import { GOOGLE_CLIENT_ID } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faEnvelope,
    faLock,
    faHourglassHalf,
    faArrowLeft,
    faSignInAlt
} from '@fortawesome/free-solid-svg-icons';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        /* global google */
        if (window.google) {
            google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleGoogleResponse
            });
            google.accounts.id.renderButton(
                document.getElementById("googleBtn"),
                { theme: "outline", size: "large", width: "100%" }
            );
        }
    }, []);

    const handleGoogleResponse = async (response) => {
        setLoading(true);
        setError('');
        try {
            await loginWithGoogle(response.credential);
            navigate('/dashboard');
        } catch (err) {
            setError('Erreur lors de la connexion avec Google.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            let errorMessage = 'Identifiants invalides. Veuillez vérifier votre e-mail et votre mot de passe.';
            if (err.response?.data?.detail) {
                const detail = err.response.data.detail;
                if (Array.isArray(detail)) {
                    errorMessage = detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(' | ');
                } else if (typeof detail === 'string') {
                    errorMessage = detail;
                }
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="login-container glass-card" style={{
                maxWidth: '450px',
                width: '100%',
                padding: '40px',
                boxShadow: 'var(--shadow-medium)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <Link to="/" style={{ textDecoration: 'none', color: 'var(--brand-primary)', display: 'block', marginBottom: '10px' }}>
                        <FontAwesomeIcon icon={faArrowLeft} /> Retour à l'accueil
                    </Link>
                    <div style={{ fontSize: '2rem', fontWeight: 700 }}>Yourpic<span style={{ color: 'var(--brand-primary)' }}>.</span></div>
                    <p style={{ fontStyle: 'italic', color: 'var(--brand-accent)' }}>
                        <FontAwesomeIcon icon={faHourglassHalf} /> Saisissez le temps.
                    </p>
                </div>

                <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Connexion</h2>

                {error && (
                    <div style={{ padding: '15px', background: '#fae1d8', color: '#b5825e', borderRadius: '15px', marginBottom: '20px', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }}>E-mail</label>
                        <div style={{ position: 'relative' }}>
                            <FontAwesomeIcon icon={faEnvelope} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--brand-primary)' }} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="jean.dupont@exemple.com"
                                style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '15px', border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: 600 }}>Mot de passe</label>
                            <a href="#" style={{ fontSize: '0.75rem', color: 'var(--brand-primary)', textDecoration: 'none' }}>Oublié ?</a>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <FontAwesomeIcon icon={faLock} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--brand-primary)' }} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '15px', border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn" style={{ width: '100%', marginTop: '10px' }}>
                        <FontAwesomeIcon icon={faSignInAlt} style={{ marginRight: '10px' }} />
                        {loading ? 'Connexion...' : 'Se connecter'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', margin: '15px 0', gap: '10px' }}>
                        <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ddd' }} />
                        <span style={{ fontSize: '0.8rem', color: '#999' }}>OU</span>
                        <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ddd' }} />
                    </div>

                    <div id="googleBtn" style={{ width: '100%' }}></div>
                </form>

                <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-muted)' }}>
                    Pas encore de compte ? <Link to="/register" style={{ color: 'var(--brand-primary)', fontWeight: 700, textDecoration: 'none' }}>Inscrivez-vous</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
