import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    XCircle,
    ArrowLeft,
    Camera,
    Sparkles,
    Check
} from 'lucide-react';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        confirm_password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const validatePassword = (pass) => {
        return {
            length: pass.length >= 8,
            upper: /[A-Z]/.test(pass),
            lower: /[a-z]/.test(pass),
            number: /[0-9]/.test(pass),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
        };
    };

    const passwordRules = validatePassword(formData.password);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirm_password) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        if (!acceptedTerms) {
            setError('Veuillez accepter les conditions.');
            return;
        }

        const rules = validatePassword(formData.password);
        if (!Object.values(rules).every(Boolean)) {
            setError('Critères de mot de passe non respectés.');
            return;
        }

        setLoading(true);
        try {
            const response = await register({
                full_name: formData.full_name,
                email: formData.email,
                password: formData.password,
                phone: formData.phone
            });
            navigate('/login', { state: { message: `Inscription réussie ! Votre code d'identification unique est : ${response.unique_code}. Gardez-le précieusement.` } });
        } catch (err) {
            setError(err.response?.data?.detail || "Erreur lors de l'inscription.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ display: 'flex', minHeight: '100vh', background: 'var(--white)' }}>
            {/* LEFT SIDE - BRANDING & IMAGE */}
            <div className="hide-mobile" style={{
                flex: 1,
                background: 'linear-gradient(rgba(30, 58, 138, 0.9), rgba(30, 58, 138, 0.8)), url("https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?q=80&w=1000&auto=format&fit=crop")',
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
                    <Sparkles size={50} />
                </div>

                <h1 style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '24px', lineHeight: 1, letterSpacing: '-2px' }}>
                    Commencez <br /><span style={{ color: 'var(--secondary)' }}>l'aventure.</span>
                </h1>
                <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '400px', lineHeight: 1.6, margin: '0 auto' }}>
                    Rejoignez des milliers de clients satisfaits et commencez à immortaliser vos moments.
                </p>
            </div>

            {/* RIGHT SIDE - FORM */}
            <div style={{ flex: 1.2, padding: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-soft)', overflowY: 'auto' }}>
                <div className="glass-card" style={{ maxWidth: '550px', width: '100%', padding: '50px', background: 'var(--white)' }}>
                    <div style={{ marginBottom: '32px' }}>
                        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: 0 }}>Créer un compte</h2>
                        <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Gratuit et rapide, rejoignez l'atelier YourPic.</p>
                    </div>

                    {error && (
                        <div style={{ padding: '12px', background: '#fef2f2', color: '#dc2626', borderRadius: '12px', marginBottom: '24px', fontSize: '0.9rem', fontWeight: 700 }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div>
                                <label className="form-label">NOM COMPLET</label>
                                <div style={{ position: 'relative' }}>
                                    <User style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Jean Dupont"
                                        required
                                        style={{ paddingLeft: '44px' }}
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="form-label">TÉLÉPHONE</label>
                                <div style={{ position: 'relative' }}>
                                    <Phone style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input
                                        type="tel"
                                        className="form-input"
                                        placeholder="6XX XX XX XX"
                                        required
                                        style={{ paddingLeft: '44px' }}
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="form-label">ADRESSE EMAIL</label>
                            <div style={{ position: 'relative' }}>
                                <Mail style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                <input
                                    type="email"
                                    className="form-input"
                                    placeholder="jean@exemple.com"
                                    required
                                    style={{ paddingLeft: '44px' }}
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div>
                                <label className="form-label">MOT DE PASSE</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className="form-input"
                                        placeholder="••••••••"
                                        required
                                        style={{ paddingLeft: '44px', paddingRight: '44px' }}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="form-label">CONFIRMATION</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
                                    <input
                                        type="password"
                                        className="form-input"
                                        placeholder="••••••••"
                                        required
                                        style={{ paddingLeft: '44px' }}
                                        value={formData.confirm_password}
                                        onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={{ background: 'var(--primary-light)', padding: '16px', borderRadius: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Check size={12} style={{ opacity: passwordRules.length ? 1 : 0.2 }} /> 8+ caractères
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Check size={12} style={{ opacity: passwordRules.upper ? 1 : 0.2 }} /> 1 Majuscule
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Check size={12} style={{ opacity: passwordRules.number ? 1 : 0.2 }} /> 1 Chiffre
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Check size={12} style={{ opacity: passwordRules.special ? 1 : 0.2 }} /> 1 Symbole
                            </div>
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>
                            <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                            <span>J'accepte les <Link to="/terms" style={{ color: 'var(--secondary)', fontWeight: 800 }}>Conditions de Vente</Link></span>
                        </label>

                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '16px', marginTop: '10px', borderRadius: '16px' }}>
                            {loading ? 'Création...' : "S'inscrire"}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Déjà inscrit ? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 800, textDecoration: 'none' }}>Se connecter</Link>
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

export default Register;
