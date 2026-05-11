import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Ticket, Plus, Edit2, Trash2, Calendar, Users, Percent } from 'lucide-react';
import Skeleton from '../components/Skeleton';

const AdminPromotions = () => {
    const { api } = useAuth();
    const [promos, setPromos] = useState(() => {
        const cached = localStorage.getItem('admin_promos');
        return cached ? JSON.parse(cached) : [];
    });
    const [loading, setLoading] = useState(!promos.length);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        const fetchPromos = async () => {
            if (!promos.length) setLoading(true);
            try {
                const res = await api.get('/admin/promos');
                if (Array.isArray(res.data)) {
                    setPromos(res.data);
                    localStorage.setItem('admin_promos', JSON.stringify(res.data));
                }
            } catch (err) {
                console.error("Error fetching promos:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPromos();
    }, [api]);

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Codes Promo & Offres</h2>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} style={{ marginRight: '8px' }} /> Nouveau Code
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '25px' }}>
                {loading && promos.length === 0 && (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="glass-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <Skeleton variant="text" className="w-24" />
                                <Skeleton variant="text" className="w-12" />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                                <Skeleton variant="circle" style={{ width: '50px', height: '50px' }} />
                                <div>
                                    <Skeleton variant="title" className="w-20" />
                                    <Skeleton variant="text" className="w-24" />
                                </div>
                            </div>
                            <Skeleton variant="text" style={{ height: '50px', borderRadius: '12px', marginBottom: '25px' }} />
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <Skeleton variant="text" className="flex-1" />
                                <Skeleton variant="text" className="flex-1" />
                            </div>
                        </div>
                    ))
                )}

                {promos.length > 0 && (
                    promos.map(promo => (
                        <div key={promo.id} className="glass-card" style={{ borderTop: '4px solid #3b82f6' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                <div>
                                    <span style={{ fontSize: '1.4rem', fontWeight: 900, letterSpacing: '1px', color: '#1e3a8a' }}>{promo.code}</span>
                                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>Expire le {new Date(promo.expiry_date).toLocaleDateString()}</p>
                                </div>
                                <span className={`badge ${promo.is_active ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                                    {promo.is_active ? 'ACTIF' : 'EXPIRÉ'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                                <div style={{ width: '50px', height: '50px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                                    <Percent size={24} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#1e3a8a' }}>
                                        {promo.discount_percent ? `-${promo.discount_percent}%` : `-${promo.discount_amount} FCFA`}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Réduction immédiate</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px', padding: '15px', background: '#f8fafc', borderRadius: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Users size={16} color="#94a3b8" />
                                    <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>{promo.used_count} Utilisés</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Calendar size={16} color="#94a3b8" />
                                    <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>{promo.usage_limit || 'Illimité'} Max</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button className="btn btn-ghost" style={{ flex: 1, fontSize: '0.85rem' }}>
                                    <Edit2 size={16} style={{ marginRight: '8px' }} /> Éditer
                                </button>
                                <button className="btn btn-ghost" style={{ flex: 1, fontSize: '0.85rem', color: '#ef4444' }}>
                                    <Trash2 size={16} style={{ marginRight: '8px' }} /> Supprimer
                                </button>
                            </div>
                        </div>
                    ))
                )}

                {promos.length === 0 && !loading && (
                    <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px 20px' }}>
                        <div style={{ width: '80px', height: '80px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px', color: '#94a3b8' }}>
                            <Ticket size={40} />
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '10px' }}>Aucune promotion active</h3>
                        <p style={{ color: '#64748b', marginBottom: '30px', maxWidth: '400px', margin: '0 auto 30px' }}>
                            Créez des codes promotionnels pour fidéliser vos clients et augmenter vos ventes saisonnières.
                        </p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            <Plus size={20} style={{ marginRight: '8px' }} /> Créer ma première promo
                        </button>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '600px' }}>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '30px' }}>Nouveau Code Promo</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label className="form-label">Code Promo</label>
                                <input className="form-input" placeholder="EX: SUMMER24" />
                            </div>
                            <div>
                                <label className="form-label">Type de réduction</label>
                                <select className="form-input">
                                    <option>Pourcentage (%)</option>
                                    <option>Montant Fixe (FCFA)</option>
                                </select>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                            <div>
                                <label className="form-label">Valeur</label>
                                <input className="form-input" type="number" placeholder="0" />
                            </div>
                            <div>
                                <label className="form-label">Limite d'utilisation</label>
                                <input className="form-input" type="number" placeholder="Illimité" />
                            </div>
                        </div>
                        <div style={{ marginBottom: '30px' }}>
                            <label className="form-label">Date d'expiration</label>
                            <input className="form-input" type="date" />
                        </div>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Annuler</button>
                            <button className="btn btn-primary" style={{ flex: 1 }}>Générer le code</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPromotions;
