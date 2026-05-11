import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUser,
    faEnvelope,
    faLock,
    faPhone,
    faHourglassHalf,
    faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(email, password, fullName, phoneNumber);
            navigate('/login');
        } catch (err) {
            let errorMessage = 'Erreur lors de l\'inscription. Veuillez réessayer.';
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
        <div className="register-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="register-container glass-card" style={{
                maxWidth: '500px',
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

                <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Créer mon compte</h2>

                {error && (
                    <div style={{ padding: '15px', background: '#fae1d8', color: '#b5825e', borderRadius: '15px', marginBottom: '20px', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }}>Nom complet</label>
                        <div style={{ position: 'relative' }}>
                            <FontAwesomeIcon icon={faUser} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--brand-primary)' }} />
                            <input
                                type="text"
                                required
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Jean Dupont"
                                style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '15px', border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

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
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }}>Téléphone (WhatsApp)</label>
                        <div style={{ position: 'relative' }}>
                            <FontAwesomeIcon icon={faWhatsapp} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--brand-primary)' }} />
                            <input
                                type="tel"
                                required
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="+237 6xx xxx xxx"
                                style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '15px', border: '1px solid #ddd', outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }}>Mot de passe</label>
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
                        {loading ? 'Création...' : 'Créer mon souvenir'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-muted)' }}>
                    Déjà un compte ? <Link to="/login" style={{ color: 'var(--brand-primary)', fontWeight: 700, textDecoration: 'none' }}>Connectez-vous</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
