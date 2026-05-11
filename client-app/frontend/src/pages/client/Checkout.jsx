import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Check } from 'lucide-react';
import clientService from '../../services/clientService';
import { useAuth } from '../../context/AuthContext';

const Checkout = () => {
    const [searchParams] = useSearchParams();
    const projectId = searchParams.get('project_id');
    const navigate = useNavigate();
    const { user } = useAuth();

    const [project, setProject] = useState(null);
    const [frameDetails, setFrameDetails] = useState({ frame: null, category: null });
    const [paymentMethod, setPaymentMethod] = useState('MTN');
    const [payerPhone, setPayerPhone] = useState(user?.phone_number || '');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            if (!projectId) {
                navigate('/dashboard');
                return;
            }
            try {
                // 1. Fetch project first
                const projData = await clientService.getProject(projectId);
                setProject(projData);

                // 2. Fetch specific frame and then its category
                if (projData && projData.frame_id) {
                    const foundFrame = await clientService.getFrame(projData.frame_id);
                    let foundCategory = null;
                    
                    if (foundFrame && foundFrame.category_id) {
                        foundCategory = await clientService.getCategory(foundFrame.category_id);
                    }
                    
                    setFrameDetails({ frame: foundFrame, category: foundCategory });
                }

            } catch (err) {
                console.error("Checkout data fetch error:", err);
                setError("Impossible de charger les détails de la commande.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [projectId, navigate]);

    const handlePlaceOrder = async () => {
        setSubmitting(true);
        setError('');
        if (['MTN', 'ORANGE'].includes(paymentMethod) && !payerPhone) {
            setError("Veuillez saisir votre numéro de téléphone pour le paiement.");
            return;
        }

        try {
            const orderRes = await clientService.placeOrder({
                project_id: project.id,
                total_amount: project.total_price || 0,
                payment_method: paymentMethod, // Exactly matches MeSomb codes ('MTN', 'ORANGE') or 'CASH'
                payer: payerPhone,
                shipping_address: 'Non spécifié', 
                shipping_zone_id: null 
            });
            navigate(`/orders/confirmation?order_id=${orderRes.order_id || orderRes.id}`);
        } catch (err) {
            setError("Erreur lors de la validation de la commande.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-soft)' }}>
            <div className="loader"></div>
        </div>
    );

    if (!project) return (
        <div className="checkout-page animate-fade-in" style={{ padding: '120px 20px', textAlign: 'center', minHeight: '100vh', background: '#f8fafc' }}>
             <h2 style={{ fontSize: '2rem', color: '#ef4444', marginBottom: '15px' }}>Oops!</h2>
             <p style={{ fontSize: '1.1rem', color: '#64748b' }}>{error || "Le projet demandé est introuvable."}</p>
             <button onClick={() => navigate(-1)} className="btn" style={{ marginTop: '30px', background: '#1e293b', color: '#fff', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                 Retour
             </button>
        </div>
    );

    const clientName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || user.email : 'Client';
    const clientCode = user?.unique_code || `FRAME-${project.id ? project.id.toString().padStart(4, '0') : 'XXXX'}X`;
    const categoryName = frameDetails.category ? frameDetails.category.name : 'Catégorie';
    const frameName = frameDetails.frame ? frameDetails.frame.name : 'Cadre';
    const framePrice = frameDetails.frame?.price || 0;
    const photoCount = project.photos ? project.photos.length : 0;
    const totalPrice = project.total_price || framePrice || 0;

    const paymentOptions = [
        { id: 'MTN', name: 'MTN Mobile Money', desc: 'Paiement mobile sécurisé', iconColor: '#eab308', iconBg: '#fef08a' },
        { id: 'ORANGE', name: 'Orange Money', desc: 'Paiement mobile sécurisé', iconColor: '#f97316', iconBg: '#ffedd5' },
        { id: 'CASH', name: 'Paiement en espèces', desc: 'Payer à la livraison', iconColor: '#22c55e', iconBg: '#dcfce7' }
    ];

    return (
        <div className="checkout-page animate-fade-in" style={{ padding: '60px 20px', background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', maxWidth: '1000px' }}>
                
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', textAlign: 'center', marginBottom: '40px' }}>
                    Finaliser la commande
                </h1>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                    
                    {/* LEFT: RECAPITULATIF */}
                    <div style={{ background: '#fff', borderRadius: '20px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', marginBottom: '35px' }}>
                            Récapitulatif
                        </h2>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <span style={{ color: '#64748b' }}>Client</span>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>{clientName}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <span style={{ color: '#64748b' }}>Code client</span>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>{clientCode}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <span style={{ color: '#64748b' }}>Catégorie</span>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>{categoryName}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <span style={{ color: '#64748b' }}>Cadre</span>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>{frameName}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <span style={{ color: '#64748b' }}>Prix du cadre</span>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>{(framePrice || 0).toLocaleString()} FCFA</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <span style={{ color: '#64748b' }}>Nombre de photos</span>
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>{photoCount}</span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', paddingTop: '10px' }}>
                                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1e293b' }}>Total</span>
                                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#2563eb' }}>{(totalPrice || 0).toLocaleString()} FCFA</span>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: PAIEMENT */}
                    <div style={{ background: '#fff', borderRadius: '20px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b', marginBottom: '35px' }}>
                            Mode de paiement
                        </h2>

                        <div style={{ display: 'grid', gap: '15px', flex: 1 }}>
                            {paymentOptions.map((method) => {
                                const isActive = paymentMethod === method.id;
                                return (
                                    <div 
                                        key={method.id}
                                        onClick={() => setPaymentMethod(method.id)}
                                        style={{
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '15px',
                                            padding: '20px', 
                                            borderRadius: '12px', 
                                            border: `2px solid ${isActive ? '#eab308' : '#f1f5f9'}`,
                                            background: isActive ? '#fefce8' : '#fff',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease-in-out'
                                        }}
                                    >
                                        <div style={{
                                            width: '22px', height: '22px', borderRadius: '50%', border: `2px solid ${isActive ? '#eab308' : '#cbd5e1'}`, 
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff'
                                        }}>
                                            {isActive && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#eab308' }} />}
                                        </div>
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '10px', background: method.iconBg,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${method.iconColor}33`
                                        }}>
                                            <div style={{ width: '16px', height: '22px', border: `2px solid ${method.iconColor}`, borderRadius: '4px', position: 'relative' }}>
                                                {method.id === 'CASH' ? (
                                                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '8px', height: '4px', background: method.iconColor, borderRadius: '50%' }} />
                                                ) : (
                                                    <div style={{ position: 'absolute', top: '15%', left: '50%', transform: 'translateX(-50%)', width: '6px', height: '6px', background: method.iconColor, borderRadius: '50%' }} />
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '1.05rem' }}>{method.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{method.desc}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        <div style={{ marginTop: '30px', padding: '20px', background: '#eff6ff', borderRadius: '12px', color: '#1e40af', fontSize: '0.95rem', lineHeight: '1.5' }}>
                            {['MTN', 'ORANGE'].includes(paymentMethod) ? (
                                <div>
                                    <label style={{ display: 'block', fontWeight: 700, marginBottom: '10px' }}>Numéro de téléphone {paymentMethod}</label>
                                    <input 
                                        type="text" 
                                        value={payerPhone}
                                        onChange={(e) => setPayerPhone(e.target.value)}
                                        placeholder="6XXXXXXXX"
                                        style={{ 
                                            width: '100%', padding: '12px', borderRadius: '8px', 
                                            border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none'
                                        }}
                                    />
                                    <p style={{ marginTop: '10px', fontSize: '0.85rem' }}>Vous recevrez une demande de confirmation sur votre téléphone.</p>
                                </div>
                            ) : (
                                <span>Vous réglerez votre commande en espèces lors de la livraison de votre colis.</span>
                            )}
                        </div>

                        {error && <div style={{ marginTop: '20px', padding: '15px', background: '#fee2e2', color: '#ef4444', borderRadius: '12px', fontWeight: 600, fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}
                        
                        <button 
                            onClick={handlePlaceOrder}
                            disabled={submitting}
                            style={{ 
                                marginTop: '20px', width: '100%', padding: '18px', 
                                background: '#1e293b', color: '#fff', 
                                borderRadius: '12px', fontWeight: 600, fontSize: '1.1rem', 
                                border: 'none', cursor: submitting ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                            }}
                        >
                            {submitting ? <Loader2 className="animate-spin" /> : <><Check size={20} /> Confirmer la commande</>}
                        </button>
                    </div>

                </div>
            </div>
            
            <style>{`
                .loader { border: 4px solid #f3f3f3; border-top: 4px solid #1e293b; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                
                @media (max-width: 768px) {
                    .checkout-page > div > div {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Checkout;
