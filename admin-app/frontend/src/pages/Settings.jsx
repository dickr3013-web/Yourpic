import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Globe, Shield, CreditCard, Mail, Phone, Save, Image as ImageIcon, Monitor } from 'lucide-react';
import Skeleton from '../components/Skeleton';

const AdminSettings = () => {
    const { api } = useAuth();
    const [settings, setSettings] = useState(() => {
        const cached = localStorage.getItem('admin_settings');
        return cached ? JSON.parse(cached) : {
            site_name: 'Yourpic',
            contact_email: '',
            contact_phone: '',
            delivery_fee: 0,
            maintenance_mode: false
        };
    });
    const [loading, setLoading] = useState(!settings.contact_email);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            if (!settings.contact_email) setLoading(true);
            try {
                const res = await api.get('/admin/settings');
                setSettings(res.data);
                localStorage.setItem('admin_settings', JSON.stringify(res.data));
            } catch (err) {
                console.error("Error fetching settings:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, [api]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings({ ...settings, [name]: type === 'checkbox' ? checked : value });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await api.post('/admin/settings', settings);
            // Show success notification logic could go here
        } catch (err) {
            console.error("Error saving settings:", err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Configuration Système</h2>
                    <p style={{ color: '#64748b' }}>Gérez les paramètres globaux et l'identité de votre plateforme</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={handleSave}
                    disabled={isSaving}
                    style={{ padding: '12px 30px' }}
                >
                    <Save size={20} style={{ marginRight: '8px' }} />
                    {isSaving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                {/* Configuration Générale */}
                <div className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#eff6ff', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                            <Settings size={20} />
                        </div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Configuration Générale</h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label className="form-label">Nom de la plateforme</label>
                            {loading && !settings.site_name ? (
                                <Skeleton variant="text" className="h-10 w-full" />
                            ) : (
                                <input name="site_name" className="form-input" value={settings.site_name} onChange={handleChange} />
                            )}
                        </div>
                        <div>
                            <label className="form-label">Frais de livraison par défaut (FCFA)</label>
                            {loading && !settings.delivery_fee ? (
                                <Skeleton variant="text" className="h-10 w-full" />
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    <CreditCard style={{ position: 'absolute', left: '16px', top: '12px', color: '#94a3b8' }} size={20} />
                                    <input name="delivery_fee" type="number" className="form-input" style={{ paddingLeft: '48px' }} value={settings.delivery_fee} onChange={handleChange} />
                                </div>
                            )}
                        </div>

                        <div style={{ padding: '20px', background: settings.maintenance_mode ? '#fff1f2' : '#f8fafc', borderRadius: '16px', marginTop: '10px', transition: 'all 0.3s' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontWeight: 800, color: settings.maintenance_mode ? '#e11d48' : '#1e3a8a' }}>Mode Maintenance</div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Rendre le site inaccessible aux clients</div>
                                </div>
                                <label className="switch">
                                    <input
                                        name="maintenance_mode"
                                        type="checkbox"
                                        checked={settings.maintenance_mode}
                                        onChange={handleChange}
                                    />
                                    <span className="slider round"></span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Identité Visuelle */}
                <div className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#fef3c7', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d97706' }}>
                            <ImageIcon size={20} />
                        </div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Identité Visuelle</h3>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                        <div style={{ border: '2px dashed #e2e8f0', borderRadius: '16px', padding: '25px', textAlign: 'center', transition: 'all 0.3s' }}>
                            <Monitor size={32} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                            <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: '4px' }}>Logo Principal</div>
                            <button className="btn btn-ghost" style={{ fontSize: '0.75rem', height: 'auto', padding: '4px 12px' }}>Changer</button>
                        </div>
                        <div style={{ border: '2px dashed #e2e8f0', borderRadius: '16px', padding: '25px', textAlign: 'center' }}>
                            <Globe size={32} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                            <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: '4px' }}>Favicon</div>
                            <button className="btn btn-ghost" style={{ fontSize: '0.75rem', height: 'auto', padding: '4px 12px' }}>Changer</button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#ecfdf5', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669' }}>
                            <Shield size={20} />
                        </div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Contact & Support</h3>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px' }}>
                        <div>
                            <label className="form-label">Email de Support</label>
                            {loading && !settings.contact_email ? (
                                <Skeleton variant="text" className="h-10 w-full" />
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    <Mail style={{ position: 'absolute', left: '16px', top: '12px', color: '#94a3b8' }} size={20} />
                                    <input name="contact_email" className="form-input" style={{ paddingLeft: '48px' }} value={settings.contact_email} onChange={handleChange} />
                                </div>
                            )}
                        </div>
                        <div>
                            <label className="form-label">Téléphone de Support</label>
                            {loading && !settings.contact_phone ? (
                                <Skeleton variant="text" className="h-10 w-full" />
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    <Phone style={{ position: 'absolute', left: '16px', top: '12px', color: '#94a3b8' }} size={20} />
                                    <input name="contact_phone" className="form-input" style={{ paddingLeft: '48px' }} value={settings.contact_phone} onChange={handleChange} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .switch {
                    position: relative;
                    display: inline-block;
                    width: 50px;
                    height: 26px;
                }
                .switch input {
                    opacity: 0;
                    width: 0;
                    height: 0;
                }
                .slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: #cbd5e1;
                    transition: .4s;
                }
                .slider:before {
                    position: absolute;
                    content: "";
                    height: 18px;
                    width: 18px;
                    left: 4px;
                    bottom: 4px;
                    background-color: white;
                    transition: .4s;
                }
                input:checked + .slider {
                    background-color: #3b82f6;
                }
                input:checked + .slider:before {
                    transform: translateX(24px);
                }
                .slider.round {
                    border-radius: 34px;
                }
                .slider.round:before {
                    border-radius: 50%;
                }
            `}</style>
        </div>
    );
};

export default AdminSettings;
