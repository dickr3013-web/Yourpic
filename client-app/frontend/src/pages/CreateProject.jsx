import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import FrameSimulator from '../components/FrameSimulator';

const CreateProject = () => {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [frames, setFrames] = useState([]);
    const [selectedFrame, setSelectedFrame] = useState(null);
    const [projectPhotos, setProjectPhotos] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('Especes');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSimulationComplete = (photos, edits) => {
        setProjectPhotos(photos.map((p, i) => ({
            file: p.file,
            preview: p.preview,
            ...edits[i]
        })));
        nextStep();
    };

    const handleSaveDraft = async (photos, edits) => {
        try {
            const res = await api.post('/client/projects', {
                product_id: selectedFrame.id,
                model_id: null,
                status: "draft"
            });
            const projectId = res.data.id;

            // Upload photos to this project
            for (const photo of photos) {
                const formData = new FormData();
                formData.append('image', photo.file);
                await api.post(`/client/projects/${projectId}/photos`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            alert("Brouillon sauvegardé !");
            navigate('/dashboard');
        } catch (err) {
            alert("Erreur lors de la sauvegarde.");
        }
    };

    const handleConfirmOrder = async () => {
        setIsSubmitting(true);
        try {
            // 1. Create Project and Upload Photos (if not already done via simulation/draft)
            const projRes = await api.post('/client/projects', {
                product_id: selectedFrame.id,
                status: "pending_payment"
            });
            const projectId = projRes.data.id;

            for (const photo of projectPhotos) {
                const formData = new FormData();
                formData.append('image', photo.file);
                await api.post(`/client/projects/${projectId}/photos`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            // 2. Generate Preview
            await api.post(`/client/projects/${projectId}/preview`);

            // 3. Place Order
            const orderRes = await api.post('/client/orders', {
                project_id: projectId,
                total_amount: selectedFrame.price,
                shipping_address: "Adresse par défaut", // Should ideally be collected
                shipping_zone_id: 1, // Placeholder
                payment_method: paymentMethod === 'Especes' ? 'cod' : 'mobile_money'
            });

            if (orderRes.data.payment_result && orderRes.data.payment_result.message) {
                alert(orderRes.data.payment_result.message);
            } else {
                alert("Commande réussie !");
            }
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            alert("Erreur lors de la commande: " + (err.response?.data?.detail || err.message));
        } finally {
            setIsSubmitting(false);
        }
    };


    useEffect(() => {
        const fetchCategories = async () => {
            const res = await api.get('/client/categories');
            setCategories(res.data);
        };
        fetchCategories();
    }, []);

    const fetchFrames = async (catId) => {
        const res = await api.get(`/client/products?category_id=${catId}`);
        setFrames(res.data);
    };


    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    const handleCategorySelect = (cat) => {
        setSelectedCategory(cat);
        fetchFrames(cat.id);
        nextStep();
    };

    return (
        <div className="container fade-in" style={{ padding: '60px 20px' }}>
            {/* Multi-step Header */}
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-around', padding: '30px', marginBottom: '60px' }}>
                {['Catégorie', 'Modèle', 'Simulation', 'Validation'].map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: step >= i + 1 ? 1 : 0.3 }}>
                        <div style={{
                            width: '35px', height: '35px', borderRadius: '50%', background: step >= i + 1 ? 'var(--accent)' : '#eee',
                            color: step >= i + 1 ? '#fff' : '#4a4a4a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800
                        }}>{i + 1}</div>
                        <span style={{ fontWeight: 700, color: step >= i + 1 ? '#4a4a4a' : '#999' }}>{s}</span>
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="fade-in">
                    <h2 className="section-title">Choisissez un <span>univers</span></h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
                        {categories.map(cat => (
                            <div key={cat.id} className="glass-card" style={{ cursor: 'pointer', transition: 'transform 0.3s' }} onClick={() => handleCategorySelect(cat)}>
                                <h3 style={{ marginBottom: '10px' }}>{cat.name}</h3>
                                <p style={{ color: '#6b705c', marginBottom: '20px' }}>{cat.description}</p>
                                <span style={{ color: 'var(--accent)', fontWeight: 800 }}>Découvrir →</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="fade-in">
                    <h2 className="section-title">Sélectionnez votre <span>cadre</span></h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
                        {frames.map(frame => (
                            <div
                                key={frame.id}
                                className="glass-card"
                                style={{ cursor: 'pointer', border: selectedFrame?.id === frame.id ? '3px solid var(--accent)' : '1px solid #f0e4d5' }}
                                onClick={() => setSelectedFrame(frame)}
                            >
                                <div style={{ height: '200px', background: '#faf7f5', borderRadius: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>🖼️</div>
                                <h3>{frame.name}</h3>
                                <p style={{ color: '#6b705c', fontSize: '0.9rem', marginBottom: '15px' }}>{frame.slots_count} Emplacement(s)</p>
                                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent)' }}>{frame.price} FCFA</div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'space-between' }}>
                        <button className="btn btn-outline" onClick={prevStep}>Retour</button>
                        <button className="btn btn-primary" disabled={!selectedFrame} onClick={nextStep}>Passer à la simulation</button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="fade-in">
                    <h2 className="section-title" style={{ textAlign: 'center', marginBottom: '50px' }}>Créez votre <span>composition</span></h2>
                    <FrameSimulator
                        frame={selectedFrame}
                        onComplete={handleSimulationComplete}
                        onSaveDraft={handleSaveDraft}
                    />

                    <div style={{ marginTop: '40px' }}>
                        <button className="btn btn-outline" onClick={prevStep}>Changer de modèle</button>
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
                    <div className="glass-card">
                        <h2 className="section-title">Dernière <span>étape</span></h2>
                        <div style={{ background: '#faf7f5', padding: '30px', borderRadius: '20px', marginBottom: '40px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span>Modèle sélectionné</span>
                                <span style={{ fontWeight: 800 }}>{selectedFrame.name}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span>Nombre de photos</span>
                                <span style={{ fontWeight: 800 }}>{selectedFrame.slots_count}</span>
                            </div>
                            <hr style={{ border: 'none', borderTop: '1.5px dashed #f0e4d5', margin: '20px 0' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', color: 'var(--accent)' }}>
                                <strong>Total à régler</strong>
                                <strong>{selectedFrame.price} FCFA</strong>
                            </div>
                        </div>

                        <h3 style={{ marginBottom: '20px' }}>Mode de paiement</h3>
                        <div style={{ display: 'grid', gap: '15px', marginBottom: '40px' }}>
                            {[
                                { id: 'MTN', name: 'MTN Mobile Money' },
                                { id: 'Orange', name: 'Orange Money' },
                                { id: 'Especes', name: 'Paiement à la livraison' },
                                { id: 'WhatsApp', name: 'Commander via WhatsApp' }
                            ].map((m) => (
                                <label key={m.id} className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', cursor: 'pointer', border: paymentMethod === m.id ? '2px solid var(--accent)' : 'none' }}>
                                    <input type="radio" name="payment" checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} style={{ transform: 'scale(1.5)' }} />
                                    <span style={{ fontWeight: 600 }}>{m.name}</span>
                                </label>
                            ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <button className="btn btn-outline" onClick={prevStep} disabled={isSubmitting}>Retour au studio</button>
                            <button
                                className="btn btn-primary"
                                style={{ padding: '18px 50px' }}
                                disabled={isSubmitting}
                                onClick={handleConfirmOrder}
                            >
                                {isSubmitting ? 'Traitement...' : 'Confirmer la commande'}
                            </button>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateProject;
