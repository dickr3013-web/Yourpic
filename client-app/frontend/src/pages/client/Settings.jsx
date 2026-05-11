import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import {
    User, Lock, Eye, EyeOff, Info, ArrowLeft,
    CheckCircle, Shield, Aperture, Phone, Mail,
    Hash, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../../config';

const Settings = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [showPass, setShowPass] = useState({ current: false, next: false, confirm: false });
    const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const toggleShow = (field) => setShowPass(p => ({ ...p, [field]: !p[field] }));

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passwords.next !== passwords.confirm) {
            setMessage({ text: 'Les nouveaux mots de passe ne correspondent pas.', type: 'error' });
            return;
        }
        if (passwords.next.length < 6) {
            setMessage({ text: 'Le nouveau mot de passe doit contenir au moins 6 caractères.', type: 'error' });
            return;
        }
        setLoading(true);
        try {
            await axios.post(`${API_BASE_URL}/client/profile/password`, passwords, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setMessage({ text: 'Mot de passe mis à jour avec succès !', type: 'success' });
            setPasswords({ current: '', next: '', confirm: '' });
        } catch (err) {
            setMessage({ text: err.response?.data?.detail || 'Erreur lors de la mise à jour.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'Utilisateur';
    const initial = firstName.charAt(0).toUpperCase();

    const PasswordField = ({ label, field }) => (
        <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '0.78rem', color: '#64748b', marginBottom: '8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {label}
            </label>
            <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
                <input
                    type={showPass[field] ? 'text' : 'password'}
                    required
                    value={passwords[field]}
                    onChange={e => setPasswords({ ...passwords, [field]: e.target.value })}
                    placeholder="••••••••"
                    style={{
                        width: '100%', padding: '13px 44px', borderRadius: '12px',
                        border: '1.5px solid #e2e8f0', outline: 'none',
                        fontFamily: 'inherit', fontSize: '0.95rem',
                        background: '#f8fafc', transition: 'all 0.2s'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = '#fff'; e.target.style.boxShadow = '0 0 0 3px rgba(30,58,138,0.08)'; }}
                    onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.background = '#f8fafc'; e.target.style.boxShadow = 'none'; }}
                />
                <button type="button" onClick={() => toggleShow(field)} style={{
                    position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px'
                }}>
                    {showPass[field] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>
        </div>
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');`}</style>

            {/* ── HEADER ── */}
            <header style={{
                background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(226,232,240,0.8)',
                height: '68px', display: 'flex', alignItems: 'center',
                position: 'sticky', top: 0, zIndex: 100
            }}>
                <div style={{ width: '92%', maxWidth: '760px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <button onClick={() => navigate('/dashboard')} style={{
                        background: '#f1f5f9', border: 'none', borderRadius: '12px',
                        width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', color: '#64748b', transition: 'all 0.2s'
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#64748b'; }}
                    ><ArrowLeft size={18} /></button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--primary), #4f46e5)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Aperture size={17} color="#fff" />
                        </div>
                        <span style={{ fontWeight: 900, fontSize: '1.1rem', color: '#0f172a' }}>Paramètres</span>
                    </div>
                </div>
            </header>

            <main style={{ width: '92%', maxWidth: '760px', margin: '0 auto', paddingTop: '40px', paddingBottom: '80px' }}>

                {/* Notification */}
                {message.text && (
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
                        borderRadius: '16px', marginBottom: '28px', fontWeight: 600,
                        background: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                        color: message.type === 'success' ? '#166534' : '#dc2626',
                        border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`
                    }}>
                        {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        {message.text}
                    </div>
                )}

                {/* Profile card */}
                <div style={{ background: '#fff', borderRadius: '24px', overflow: 'hidden', marginBottom: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                    {/* Banner */}
                    <div style={{
                        background: 'linear-gradient(135deg, var(--primary) 0%, #1e3a8a 60%, #312e81 100%)',
                        height: '100px', position: 'relative'
                    }}>
                        <div style={{
                            position: 'absolute', bottom: '-32px', left: '32px',
                            width: '72px', height: '72px',
                            background: 'linear-gradient(135deg, var(--primary), #4f46e5)',
                            borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontWeight: 900, fontSize: '1.8rem',
                            border: '4px solid #fff', boxShadow: '0 8px 20px rgba(30,58,138,0.3)'
                        }}>{initial}</div>
                    </div>

                    <div style={{ padding: '48px 32px 32px' }}>
                        <div style={{ marginBottom: '8px' }}>
                            <h2 style={{ margin: 0, fontWeight: 900, fontSize: '1.4rem', color: '#1e293b', letterSpacing: '-0.5px' }}>{user?.full_name || 'Utilisateur'}</h2>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '8px', padding: '3px 10px', fontSize: '0.78rem', fontWeight: 800, marginTop: '6px' }}>
                                <Hash size={11} /> {user?.unique_code || 'ID'}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '24px' }}>
                            {[
                                { Icon: Mail, label: 'Email', value: user?.email },
                                { Icon: Phone, label: 'Téléphone', value: user?.phone || '—' },
                            ].map(({ Icon, label, value }) => (
                                <div key={label} style={{ background: '#f8fafc', borderRadius: '14px', padding: '16px 18px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                        <Icon size={14} color="#94a3b8" />
                                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</span>
                                    </div>
                                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem', wordBreak: 'break-all' }}>{value}</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '20px', padding: '12px 16px', background: '#fffbeb', borderRadius: '12px', border: '1px solid #fde68a' }}>
                            <Info size={14} color="#d97706" />
                            <span style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>Ces informations ne peuvent être modifiées que par l'administration.</span>
                        </div>
                    </div>
                </div>

                {/* Security card */}
                <div style={{ background: '#fff', borderRadius: '24px', padding: '32px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px', paddingBottom: '20px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ width: '44px', height: '44px', background: '#eff6ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Shield size={22} color="var(--primary)" />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontWeight: 800, fontSize: '1.15rem', color: '#1e293b' }}>Sécurité du compte</h2>
                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8', marginTop: '2px' }}>Changez votre mot de passe</p>
                        </div>
                    </div>

                    <form onSubmit={handleUpdatePassword} style={{ display: 'grid', gap: '20px', maxWidth: '420px' }}>
                        <PasswordField label="Mot de passe actuel" field="current" />
                        <PasswordField label="Nouveau mot de passe" field="next" />
                        <PasswordField label="Confirmer le nouveau" field="confirm" />

                        <button type="submit" disabled={loading} style={{
                            marginTop: '8px', padding: '14px 28px',
                            background: loading ? '#94a3b8' : 'var(--primary)',
                            color: '#fff', border: 'none', borderRadius: '14px',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            fontWeight: 800, fontSize: '0.95rem', width: '100%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(30,58,138,0.2)'
                        }}
                            onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow = '0 8px 24px rgba(30,58,138,0.35)'; }}
                            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 14px rgba(30,58,138,0.2)'; }}
                        >
                            <Lock size={16} /> {loading ? 'Mise à jour…' : 'Changer le mot de passe'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default Settings;
