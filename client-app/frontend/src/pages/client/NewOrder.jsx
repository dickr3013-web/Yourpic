import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft, Image as ImageIcon, Loader2, Layers, ShoppingCart,
    Save, Camera, Aperture, Check, Upload, X, ChevronRight, Trash2
} from 'lucide-react';
import clientService from '../../services/clientService';
import ProjectSimulation from '../../components/ProjectSimulation';
import FrameThumbnail from '../../components/FrameThumbnail';
import { useAuth } from '../../context/AuthContext';

/* ── Step indicator ── */
const StepBar = ({ current }) => {
    const steps = [
        { id: 1, label: 'Catégorie', icon: Layers },
        { id: 2, label: 'Cadre', icon: Camera },
        { id: 3, label: 'Photos', icon: Upload },
    ];
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
            {steps.map((s, i) => (
                <React.Fragment key={s.id}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: current > s.id ? '#10b981' : current === s.id ? 'var(--primary)' : '#e2e8f0',
                            color: current >= s.id ? '#fff' : '#94a3b8',
                            transition: 'all 0.3s', fontSize: '0.8rem', fontWeight: 800, flexShrink: 0
                        }}>
                            {current > s.id ? <Check size={14} /> : s.id}
                        </div>
                        <span style={{
                            fontSize: '0.82rem', fontWeight: 700,
                            color: current === s.id ? 'var(--primary)' : current > s.id ? '#10b981' : '#94a3b8'
                        }}>{s.label}</span>
                    </div>
                    {i < steps.length - 1 && (
                        <div style={{ flex: 1, height: '2px', margin: '0 10px', background: current > s.id ? '#10b981' : '#e2e8f0', transition: 'background 0.3s', minWidth: '20px' }} />
                    )}
                </React.Fragment>
            ))}
        </div>
    );
};

const extractData = (r) => Array.isArray(r) ? r : Array.isArray(r?.data) ? r.data : [];

const NewOrder = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const resumeId = searchParams.get('resume');
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [products, setProducts] = useState([]);
    const [models, setModels] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedModel, setSelectedModel] = useState(null);
    const [project, setProject] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [error, setError] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const [deletingOrphan, setDeletingOrphan] = useState(false);

    useEffect(() => {
        const init = async () => {
            try {
                // Step 1: Load categories (shown as "products" in UI - step 1 of wizard)
                const categoriesData = extractData(await clientService.getCategories());
                setProducts(categoriesData);

                if (resumeId) {
                    try {
                        // Step 2: Load the project
                        // getProject already returns res.data from axios, so projRes IS the project object.
                        // Do NOT do projRes.data — the project has a 'data' field (JSON string) which is truthy!
                        const projectData = await clientService.getProject(resumeId);
                        setProject(projectData);

                        // Step 3: Load the specific frame to get its category_id
                        // (Project only stores frame_id, not category_id directly)
                        // Same: getFrame already returns res.data, so frameData IS the frame object directly.
                        const frame = await clientService.getFrame(projectData.frame_id);

                        if (!frame) {
                            // Frame doesn't exist → treat as orphan
                            setDeletingOrphan(true);
                            try { await clientService.deleteProject(resumeId, true); } catch (_) {}
                            navigate('/dashboard', {
                                replace: true,
                                state: { toast: 'Le projet était lié à un cadre supprimé et a été retiré automatiquement.' }
                            });
                            return;
                        }

                        // Step 4: Find the matching category from our list
                        const category = categoriesData.find(c => c.id === frame.category_id);

                        if (!category) {
                            // Category deleted → orphan cleanup
                            setDeletingOrphan(true);
                            try { await clientService.deleteProject(resumeId, true); } catch (_) {}
                            navigate('/dashboard', {
                                replace: true,
                                state: { toast: 'Le projet était lié à une catégorie supprimée et a été retiré automatiquement.' }
                            });
                            return;
                        }

                        // Step 5: Set all state and jump directly to step 3 (photos)
                        setSelectedProduct(category);
                        const framesData = extractData(await clientService.getProductModels(category.id));
                        setModels(framesData);
                        setSelectedModel(framesData.find(m => m.id === projectData.frame_id) || frame);
                        setPhotos(projectData.photos || []);
                        setStep(3);

                    } catch (projErr) {
                        if (projErr.response?.status === 404) {
                            console.warn('Resumed project not found:', resumeId);
                            navigate('/dashboard', {
                                replace: true,
                                state: { toast: 'Ce projet n\'existe plus ou a été supprimé.' }
                            });
                            return;
                        }
                        throw projErr;
                    }
                }
            } catch (err) {
                if (!loadingData) return;
                setError(`Erreur d'initialisation : ${err.response?.data?.detail || err.message}`);
            } finally {
                setLoadingData(false);
            }
        };
        init();
    }, [resumeId]);

    const handleProductSelect = async (category) => {
        setSelectedProduct(category);
        setLoading(true);
        setError('');
        try {
            // Load frames for this category (shown as "models" in step 2)
            setModels(extractData(await clientService.getProductModels(category.id)));
            setStep(2);
        } catch {
            setError('Impossible de charger les modèles pour cette catégorie.');
        } finally {
            setLoading(false);
        }
    };

    const handleModelSelect = async (frame) => {
        if (!user) {
            navigate('/login', { state: { from: '/new-project' } });
            return;
        }
        setSelectedModel(frame);
        setLoading(true);
        setError('');
        try {
            const newProj = await clientService.createProject({
                name: `${frame.name} - ${new Date().toLocaleDateString()}`,
                frame_id: frame.id,
                data: JSON.stringify({})
            });
            setProject(newProj);
            setStep(3);
        } catch (err) {
            setError(`Erreur lors de la création : ${err.response?.data?.detail || err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoUpload = async (files) => {
        const limit = selectedModel?.slots_count || 100;
        if (photos.length + files.length > limit) {
            setError(`Ce modèle est limité à ${limit} photos.`);
            return;
        }
        setLoading(true);
        setError('');
        for (const file of files) {
            try {
                const res = await clientService.addProjectPhoto(project.id, file);
                setPhotos(prev => [...prev, res.data || res]);
            } catch (err) {
                const d = err.response?.data?.detail;
                setError(`Erreur upload: ${typeof d === 'string' ? d : err.message}`);
            }
        }
        setLoading(false);
    };

    const handleFinalize = () => {
        if (photos.length === 0) { setError('Veuillez ajouter au moins une photo.'); return; }
        navigate(`/orders/checkout?project_id=${project.id}`);
    };

    if (loadingData || deletingOrphan) return (
        <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '52px', height: '52px', background: deletingOrphan ? '#fee2e2' : 'var(--primary-light)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {deletingOrphan
                    ? <Trash2 size={24} color="#dc2626" />
                    : <div style={{ width: '28px', height: '28px', border: '3px solid #e2e8f0', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                }
            </div>
            <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
                    {deletingOrphan ? 'Nettoyage du projet obsolète…' : 'Préparation de l\'atelier…'}
                </div>
                {deletingOrphan && <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Le produit lié n'existe plus. Redirection…</div>}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
                @keyframes spin { to { transform: rotate(360deg); } }
                .prod-card { cursor: pointer; transition: all 0.25s cubic-bezier(0.34,1.56,0.64,1); }
                .prod-card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(30,58,138,0.12) !important; border-color: var(--primary) !important; }
                .model-card { cursor: pointer; transition: all 0.2s; }
                .model-card:hover { transform: translateY(-4px); box-shadow: 0 16px 32px rgba(0,0,0,0.1) !important; }
            `}</style>

            {/* ── HEADER ── */}
            <header style={{
                background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)',
                borderBottom: '1px solid rgba(226,232,240,0.8)', height: '68px',
                display: 'flex', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100
            }}>
                <div style={{ width: '92%', maxWidth: '1060px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <button onClick={() => navigate('/dashboard')} style={{
                            background: '#f1f5f9', border: 'none', borderRadius: '12px', width: '40px', height: '40px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                            color: '#64748b', transition: 'all 0.2s'
                        }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#64748b'; }}
                        ><ArrowLeft size={18} /></button>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--primary), #4f46e5)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Aperture size={17} color="#fff" />
                            </div>
                            <span style={{ fontWeight: 900, fontSize: '1rem', color: '#0f172a' }}>
                                {resumeId ? 'Continuer le projet' : 'Nouveau Projet'}
                            </span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <StepBar current={step} />
                    </div>
                </div>
            </header>

            <main style={{ width: '92%', maxWidth: '1060px', margin: '0 auto', paddingTop: '48px', paddingBottom: '80px' }}>

                {error && (
                    <div style={{ background: '#fef2f2', color: '#dc2626', borderRadius: '14px', padding: '14px 20px', marginBottom: '28px', fontWeight: 600, fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #fecaca' }}>
                        <span>{error}</span>
                        <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}><X size={16} /></button>
                    </div>
                )}

                {/* ── STEP 1: PRODUCT ── */}
                {step === 1 && (
                    <div>
                        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '20px', padding: '5px 16px', marginBottom: '16px', fontSize: '0.78rem', fontWeight: 800 }}>
                                <Camera size={12} /> ÉTAPE 1
                            </div>
                            <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#1e293b', letterSpacing: '-1px', margin: 0 }}>
                                Quelle catégorie ?
                            </h1>
                            <p style={{ color: '#94a3b8', marginTop: '10px', fontSize: '1rem' }}>Choisissez le type de produit que vous souhaitez créer</p>
                        </div>

                        {products.length === 0 ? (
                            <div style={{ background: '#fff', borderRadius: '24px', padding: '60px', textAlign: 'center', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
                                <Layers size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
                                <p style={{ color: '#94a3b8', fontWeight: 600 }}>Aucune catégorie disponible pour le moment.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                                {products.map(prod => (
                                    <div key={prod.id} className="prod-card" onClick={() => !loading && handleProductSelect(prod)} style={{
                                        background: '#fff', borderRadius: '24px', padding: '36px 28px',
                                        textAlign: 'center', border: '2px solid #f1f5f9',
                                        boxShadow: '0 2px 16px rgba(0,0,0,0.05)'
                                    }}>
                                        <div style={{
                                            width: '80px', height: '80px', background: 'var(--primary-light)',
                                            borderRadius: '24px', margin: '0 auto 20px', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center', color: 'var(--primary)'
                                        }}>
                                            <Layers size={36} />
                                        </div>
                                        <h3 style={{ fontWeight: 800, color: '#1e293b', fontSize: '1.1rem', marginBottom: '8px' }}>{prod.name}</h3>
                                        <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.5, margin: 0 }}>{prod.description}</p>
                                        <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem' }}>
                                            Choisir <ChevronRight size={14} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── STEP 2: MODEL ── */}
                {step === 2 && (
                    <div>
                        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '20px', padding: '5px 16px', marginBottom: '16px', fontSize: '0.78rem', fontWeight: 800 }}>
                                <Camera size={12} /> ÉTAPE 2
                            </div>
                            <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#1e293b', letterSpacing: '-1px', margin: 0 }}>
                                Quel format ?
                            </h1>
                            <p style={{ color: '#94a3b8', marginTop: '10px' }}>
                                Sélectionnez le cadre idéal pour <strong style={{ color: 'var(--primary)' }}>{selectedProduct?.name}</strong>
                            </p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                            {models.map(mod => (
                                <div key={mod.id} className="model-card" onClick={() => !loading && handleModelSelect(mod)} style={{
                                    background: '#fff', borderRadius: '22px', overflow: 'hidden',
                                    boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '2px solid #f1f5f9', cursor: 'pointer'
                                }}>
                                    <div style={{ height: '200px', background: '#f8fafc', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                        <FrameThumbnail frame={mod} />
                                    </div>
                                    <div style={{ padding: '18px 20px' }}>
                                        <h3 style={{ fontWeight: 800, color: '#1e293b', marginBottom: '6px', fontSize: '1rem' }}>{mod.name}</h3>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{mod.dimensions || 'Standard'}</span>
                                            <span style={{ fontWeight: 900, color: 'var(--primary)', fontSize: '1.05rem' }}>{mod.price?.toLocaleString()} FCFA</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── STEP 3: UPLOAD ── */}
                {step === 3 && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '20px', padding: '5px 16px', marginBottom: '10px', fontSize: '0.78rem', fontWeight: 800 }}>
                                    <Upload size={12} /> ÉTAPE 3
                                </div>
                                <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#1e293b', letterSpacing: '-0.8px', margin: 0 }}>Vos photos</h1>
                            </div>
                            <div style={{ background: '#fff', borderRadius: '14px', padding: '10px 18px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ImageIcon size={16} color="var(--primary)" />
                                <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{photos.length}</span>
                                <span style={{ color: '#94a3b8', fontWeight: 600 }}>/ {selectedModel?.slots_count || '∞'} photos</span>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '28px', alignItems: 'start' }}>
                            {/* Simulation */}
                            <div style={{ background: '#fff', borderRadius: '24px', padding: '28px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', position: 'sticky', top: '88px' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em', marginBottom: '16px' }}>APERÇU EN DIRECT</div>
                                <ProjectSimulation
                                    type={selectedProduct?.name}
                                    model={selectedModel}
                                    photos={(() => {
                                        if (photos.length > 0) return photos;
                                        
                                        // Fallback to simulation photos from admin
                                        let adminSimPhotos = [];
                                        try {
                                            if (selectedModel?.simulation_urls) {
                                                adminSimPhotos = JSON.parse(selectedModel.simulation_urls);
                                            }
                                        } catch (e) {
                                            console.error("Error parsing simulation_urls:", e);
                                        }

                                        if (adminSimPhotos.length > 0) return adminSimPhotos;

                                        // Final fallback to the model's main images if any
                                        if (selectedModel?.images?.length > 0) {
                                            return selectedModel.images.map(img => img.url);
                                        }

                                        return [];
                                    })()}
                                />
                            </div>

                            {/* Upload + Actions */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {/* Drop zone */}
                                <div
                                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                                    onDragLeave={() => setDragOver(false)}
                                    onDrop={e => {
                                        e.preventDefault(); setDragOver(false);
                                        if (!loading) handlePhotoUpload(Array.from(e.dataTransfer.files));
                                    }}
                                    style={{
                                        background: dragOver ? 'var(--primary-light)' : '#fff',
                                        border: `2px dashed ${dragOver ? 'var(--primary)' : '#e2e8f0'}`,
                                        borderRadius: '20px', padding: '40px 24px', textAlign: 'center',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <input type="file" multiple id="photo-up" style={{ display: 'none' }}
                                        accept="image/*" disabled={loading}
                                        onChange={e => handlePhotoUpload(Array.from(e.target.files))} />
                                    <div style={{ width: '56px', height: '56px', background: 'var(--primary-light)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--primary)' }}>
                                        {loading ? <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={24} />}
                                    </div>
                                    <p style={{ fontWeight: 800, color: '#1e293b', marginBottom: '6px' }}>{loading ? 'Envoi en cours…' : 'Déposez vos photos ici'}</p>
                                    <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: '20px' }}>JPG, PNG, WEBP acceptés</p>
                                    <label htmlFor="photo-up" style={{
                                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                                        padding: '10px 20px', background: 'var(--primary)', color: '#fff',
                                        borderRadius: '12px', cursor: loading ? 'not-allowed' : 'pointer',
                                        fontWeight: 700, fontSize: '0.85rem', opacity: loading ? 0.7 : 1
                                    }}>
                                        <ImageIcon size={16} /> Parcourir les fichiers
                                    </label>
                                </div>

                                {/* Photo thumbnails */}
                                {photos.length > 0 && (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                                        {photos.slice(0, 6).map((p, i) => (
                                            <div key={i} style={{ aspectRatio: '1', background: '#f1f5f9', borderRadius: '12px', overflow: 'hidden' }}>
                                                <img src={p.preview || p.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                                            </div>
                                        ))}
                                        {photos.length > 6 && (
                                            <div style={{ aspectRatio: '1', background: 'var(--primary-light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 800, fontSize: '0.9rem' }}>
                                                +{photos.length - 6}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* CTA buttons */}
                                <button onClick={handleFinalize} style={{
                                    padding: '16px', background: 'var(--primary)', color: '#fff', border: 'none',
                                    borderRadius: '16px', cursor: 'pointer', fontWeight: 800, fontSize: '1rem',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                    boxShadow: '0 4px 14px rgba(30,58,138,0.25)', transition: 'all 0.2s'
                                }}
                                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 28px rgba(30,58,138,0.35)'}
                                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 14px rgba(30,58,138,0.25)'}
                                >
                                    <ShoppingCart size={20} /> Commander maintenant
                                </button>
                                <button onClick={() => navigate('/dashboard')} style={{
                                    padding: '14px', background: '#f1f5f9', color: '#64748b', border: 'none',
                                    borderRadius: '16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}>
                                    <Save size={16} /> Sauvegarder et quitter
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default NewOrder;