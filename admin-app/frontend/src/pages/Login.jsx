import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    BarChart3,
    Lock,
    Mail,
    Eye,
    EyeOff,
    ArrowLeft,
    Camera,
    ShieldCheck,
    LayoutDashboard
} from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(formData.username, formData.password);
            navigate('/');
        } catch (err) {
            setError('Identifiants administrateur incorrects. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
            {/* LEFT SIDE - BRANDING & STATUS */}
            <div style={{
                flex: 1,
                background: 'linear-gradient(rgba(15, 23, 42, 0.9), rgba(30, 58, 138, 0.8)), url("https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000&auto=format&fit=crop")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '80px',
                color: '#fff',
                position: 'sticky',
                top: 0,
                height: '100vh'
            }}>
                <div style={{ marginBottom: '50px' }}>
                    <h1 style={{ fontSize: '4.5rem', fontWeight: 800, color: 'white', letterSpacing: '-2px', marginBottom: '10px' }}>
                        YOURPIC <span style={{ color: '#3b82f6' }}>Admin</span>
                    </h1>
                    <div style={{ width: '80px', height: '6px', background: '#3b82f6', borderRadius: '3px' }}></div>
                </div>

                <p style={{ fontSize: '1.4rem', opacity: 0.9, marginBottom: '50px', maxWidth: '500px', lineHeight: 1.6 }}>
                    Interface de pilotage pour la gestion des stocks, des commandes et des analyses financières de YourPic Studio.
                </p>

                <div style={{ display: 'grid', gap: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '50px', height: '50px', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                            <BarChart3 size={24} color="#3b82f6" />
                        </div>
                        <div>
                            <strong style={{ display: 'block', fontSize: '1.1rem' }}>Analyses en temps réel</strong>
                            <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>Suivez vos performances en direct</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '50px', height: '50px', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                            <ShieldCheck size={24} color="#3b82f6" />
                        </div>
                        <div>
                            <strong style={{ display: 'block', fontSize: '1.1rem' }}>Accès Sécurisé</strong>
                            <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>Protocoles de sécurité multi-niveaux</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE - FORM */}
            <div style={{ flex: 1, padding: '80px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#fff' }}>
                <div style={{ maxWidth: '450px', margin: '0 auto', width: '100%' }}>
                    <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                        <div style={{ width: '70px', height: '70px', background: '#eff6ff', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#1e3a8a', marginBottom: '20px' }}>
                            <LayoutDashboard size={32} />
                        </div>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '10px' }}>Connexion Admin</h2>
                        <p style={{ color: '#64748b' }}>Accédez à votre tableau de bord privilégié</p>
                    </div>

                    {error && (
                        <div style={{ padding: '16px', background: '#fef2f2', color: '#dc2626', borderRadius: '12px', marginBottom: '30px', fontWeight: 600, fontSize: '0.95rem', borderLeft: '4px solid #dc2626', textAlign: 'center' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 700, marginBottom: '10px', color: '#1e3a8a', fontSize: '0.95rem' }}>Email Administrateur</label>
                            <div style={{ position: 'relative' }}>
                                <Mail style={{ position: 'absolute', left: '16px', top: '15px', color: '#94a3b8' }} size={20} />
                                <input
                                    type="email"
                                    required
                                    value={formData.username}
                                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                                    placeholder="admin@yourpic.com"
                                    style={{ width: '100%', padding: '15px 15px 15px 48px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 700, marginBottom: '10px', color: '#1e3a8a', fontSize: '0.95rem' }}>Mot de passe</label>
                            <div style={{ position: 'relative' }}>
                                <Lock style={{ position: 'absolute', left: '16px', top: '15px', color: '#94a3b8' }} size={20} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="••••••••"
                                    style={{ width: '100%', padding: '15px 48px 15px 48px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', outline: 'none' }}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: '18px', background: '#1e3a8a', color: '#fff',
                                border: 'none', borderRadius: '12px', fontWeight: 700,
                                fontSize: '1.1rem', cursor: 'pointer', marginTop: '10px',
                                boxShadow: '0 4px 12px rgba(30, 58, 138, 0.25)',
                                transition: 'all 0.2s',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            {loading ? 'Connexion en cours...' : 'Accéder au Tableau de Bord'}
                        </button>
                    </form>

                    {/* DEMO ACCOUNTS BOX - MATCHING DESIGN PHOTO */}
                    <div style={{ background: '#f1f5f9', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', marginTop: '40px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', color: '#1e3a8a' }}>
                            <Camera size={20} />
                            <strong style={{ fontSize: '1.1rem' }}>Comptes de démonstration :</strong>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.95rem', color: '#475569' }}>
                            <div>
                                <strong style={{ color: '#1e3a8a' }}>Admin :</strong> admin@admin.com / admin123456
                            </div>
                            <div>
                                <strong style={{ color: '#1e3a8a' }}>Client :</strong> Créez un compte ou utilisez un compte existant
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
