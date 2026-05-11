import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faImages,
    faCloudUploadAlt,
    faMagic,
    faCheckCircle,
    faArrowRight,
    faArrowLeft,
    faTrash,
    faStar,
    faPrint,
    faBook,
    faTableCellsLarge
} from '@fortawesome/free-solid-svg-icons';
import API_BASE_URL from '../../config';
import ProjectSimulation from '../../components/ProjectSimulation';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';

const NewOrder = () => {
    const [step, setStep] = useState(1);
    const [projectType, setProjectType] = useState(null);
    const [selectedModel, setSelectedModel] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [project, setProject] = useState(null);
    const navigate = useNavigate();

    // API STUBS for Mobile Money and WhatsApp
    const handleWhatsAppOrder = () => {
        const message = `Bonjour Yourpic! Je souhaite commander un ${selectedModel.name} (${projectType}) avec ${photos.length} photos. ID Projet: ${project?.id}`;
        const encoded = encodeURIComponent(message);
        window.open(`https://wa.me/237600000000?text=${encoded}`, '_blank');
        console.log("WhatsApp API Stub: Message envoyé");
    };

    const handleMobileMoneyPayment = async (provider) => {
        setLoading(true);
        try {
            await axios.post(`${API_BASE_URL}/orders/`, {
                project_id: project.id,
                payment_method: provider,
                payment_status: "confirmé" // Simulation de succès API
            });
            alert(`Paiement via ${provider} réussi !\nVotre commande est enregistrée.`);
            navigate('/dashboard');
        } catch (err) {
            setError(`Erreur lors de l'enregistrement du paiement.`);
        } finally {
            setLoading(false);
        }
    };

    const handleCashPayment = async () => {
        setLoading(true);
        try {
            await axios.post(`${API_BASE_URL}/orders/`, {
                project_id: project.id,
                payment_method: "Especes",
                payment_status: "en attente"
            });
            alert("Commande enregistrée ! Veuillez régler en espèces lors de la livraison.");
            navigate('/dashboard');
        } catch (err) {
            setError(`Erreur lors de l'enregistrement de la commande.`);
        } finally {
            setLoading(false);
        }
    };

    const types = [
        { id: 'album', name: 'Album Photo', icon: faBook, desc: 'Un livre plein de souvenirs' },
        { id: 'cadre', name: 'Type Photo', icon: faTableCellsLarge, desc: 'Pour vos plus beaux murs' },
        { id: 'tirage', name: 'Tirage Photo', icon: faPrint, desc: 'Qualité labo à la maison' },
    ];

    const models = {
        album: [
            { id: 1, name: 'Carré 20x20cm', price: 24.90, maxPhotos: 50 },
            { id: 2, name: 'Grand 30x30cm', price: 39.90, maxPhotos: 80 },
        ],
        cadre: [
            { id: 3, name: 'Standard 10x15cm', price: 12.90, maxPhotos: 1 },
            { id: 4, name: 'A4 (21x29.7cm)', price: 19.90, maxPhotos: 1 },
        ],
        tirage: [
            { id: 5, name: 'Style Polaroid x10', price: 9.90, maxPhotos: 10 },
            { id: 6, name: 'Classique 10x15 x20', price: 5.90, maxPhotos: 20 },
        ]
    };

    const handleNext = () => setStep(step + 1);
    const handleBack = () => setStep(step - 1);

    const createInitialProject = async () => {
        setLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/v1/projects/`, {
                name: `${selectedModel.name} - ${new Date().toLocaleDateString()}`,
                type: projectType,
                model_id: selectedModel.id
            });
            setProject(response.data);
            handleNext();
        } catch (err) {
            setError('Erreur lors de la création du projet.');
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (photos.length + files.length > selectedModel.maxPhotos) {
            setError(`Maximum ${selectedModel.maxPhotos} photos pour ce modèle.`);
            return;
        }

        setLoading(true);
        const newPhotos = [...photos];

        for (const file of files) {
            const formData = new FormData();
            formData.append('image', file);
            try {
                const response = await axios.post(`${API_BASE_URL}/api/v1/projects/${project.id}/photos`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                newPhotos.push({
                    id: response.data.id,
                    preview: URL.createObjectURL(file), // Local preview
                    quality: response.data.quality_label,
                    score: response.data.quality_score
                });
            } catch (err) {
                console.error('Upload failed', err);
            }
        }
        setPhotos(newPhotos);
        setLoading(false);
    };

    const deletePhoto = async (photoId) => {
        try {
            await axios.delete(`${API_BASE_URL}/api/v1/projects/${project.id}/photos/${photoId}`);
            setPhotos(photos.filter(p => p.id !== photoId));
        } catch (err) {
            console.error('Delete failed', err);
        }
    };

    return (
        <div className="new-project-wizard" style={{ padding: '60px 0' }}>
            <div className="container" style={{ maxWidth: '850px' }}>
                {/* Progress Indicators */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '50px' }}>
                    {[1, 2, 3, 4].map(s => (
                        <div key={s} style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: step >= s ? 'var(--brand-primary)' : 'var(--accent-soft)',
                            color: step >= s ? 'white' : 'var(--text-muted)',
                            fontWeight: 700,
                            boxShadow: step === s ? '0 0 0 4px var(--brand-light)' : 'none',
                            transition: 'all 0.4s'
                        }}>{s}</div>
                    ))}
                </div>

                {error && (
                    <div className="animate-fade-in" style={{ padding: '20px', background: '#fae1d8', color: '#b5825e', borderRadius: '20px', marginBottom: '30px', fontWeight: 600 }}>
                        {error}
                    </div>
                )}

                {/* STEP 1: TYPE SELECTION */}
                {step === 1 && (
                    <div className="step-content animate-fade-in">
                        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                            <h2 style={{ fontSize: '2.2rem' }}>Quel souvenir créer aujourd'hui ?</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Choisissez votre support artistique</p>
                        </div>
                        <div className="type-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '25px' }}>
                            {types.map(t => (
                                <div key={t.id}
                                    onClick={() => { setProjectType(t.id); handleNext(); }}
                                    className="glass-card"
                                    style={{
                                        padding: '40px', textAlign: 'center',
                                        cursor: 'pointer', border: projectType === t.id ? '2px solid var(--brand-primary)' : '1px solid transparent',
                                        transition: 'all 0.3s'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-10px)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    <div style={{ width: '80px', height: '80px', background: 'var(--brand-light)', borderRadius: '50%', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <FontAwesomeIcon icon={t.icon} style={{ fontSize: '2.5rem', color: 'var(--brand-primary)' }} />
                                    </div>
                                    <h3 style={{ marginBottom: '10px' }}>{t.name}</h3>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* STEP 2: MODEL SELECTION */}
                {step === 2 && (
                    <div className="step-content animate-fade-in">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
                            <button onClick={handleBack} className="btn-outline" style={{ borderRadius: '50%', width: '45px', height: '45px', padding: 0 }}>
                                <FontAwesomeIcon icon={faArrowLeft} />
                            </button>
                            <h2 style={{ margin: 0, fontSize: '2rem' }}>Choisissez votre format</h2>
                        </div>
                        <div className="model-list" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {models[projectType].map(m => (
                                <div key={m.id}
                                    onClick={() => setSelectedModel(m)}
                                    className="glass-card"
                                    style={{
                                        padding: '30px', display: 'flex',
                                        justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                                        border: selectedModel?.id === m.id ? '2px solid var(--brand-primary)' : '1px solid transparent'
                                    }}
                                >
                                    <div>
                                        <h3 style={{ margin: 0 }}>{m.name}</h3>
                                        <div style={{ display: 'flex', gap: '15px', marginTop: '5px' }}>
                                            <span style={{ color: 'var(--brand-secondary)', fontWeight: 800, fontSize: '1.2rem' }}>{m.price.toFixed(2)}€</span>
                                            <span className="badge">Max {m.maxPhotos} photos</span>
                                        </div>
                                    </div>
                                    {selectedModel?.id === m.id && <FontAwesomeIcon icon={faCheckCircle} style={{ color: 'var(--brand-primary)', fontSize: '1.5rem' }} />}
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={createInitialProject}
                            disabled={!selectedModel || loading}
                            className="btn"
                            style={{ width: '100%', marginTop: '40px', padding: '18px' }}
                        >
                            {loading ? 'Création de votre espace...' : 'Continuer vers le montage'} <FontAwesomeIcon icon={faArrowRight} style={{ marginLeft: '10px' }} />
                        </button>
                    </div>
                )}

                {/* STEP 3: PHOTO UPLOAD */}
                {step === 3 && (
                    <div className="step-content animate-fade-in">
                        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                            <h2 style={{ fontSize: '2rem' }}>Ajoutez vos plus beaux clichés</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Glissez vos fichiers ou cliquez sur le bouton</p>
                        </div>

                        <div style={{
                            background: 'white', borderRadius: '30px', padding: '60px 40px', textAlign: 'center',
                            border: '3px dashed var(--brand-light)', marginBottom: '40px', transition: 'all 0.3s'
                        }}>
                            <FontAwesomeIcon icon={faCloudUploadAlt} style={{ fontSize: '4.5rem', color: 'var(--brand-primary)', marginBottom: '20px', opacity: 0.5 }} />
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                style={{ display: 'none' }}
                                id="upload-input"
                            />
                            <div>
                                <label htmlFor="upload-input" className="btn" style={{ cursor: 'pointer', padding: '15px 40px' }}>
                                    Choisir des photos
                                </label>
                            </div>
                            <div style={{ marginTop: '20px' }}>
                                <span className="badge" style={{ padding: '8px 20px' }}>
                                    {photos.length} sur {selectedModel.maxPhotos} photos
                                </span>
                            </div>
                        </div>

                        <div className="photo-preview-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '20px' }}>
                            {photos.map(p => (
                                <div key={p.id} className="animate-fade-in" style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', height: '120px', boxShadow: 'var(--shadow-soft)' }}>
                                    <img src={p.preview} alt="prev" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div style={{
                                        position: 'absolute', top: 8, right: 8, background: p.quality === 'OK' ? '#4caf50' : '#ff9800',
                                        color: 'white', fontSize: '0.65rem', padding: '3px 8px', borderRadius: '20px', fontWeight: 700
                                    }}>
                                        {p.quality}
                                    </div>
                                    <button
                                        onClick={() => deletePhoto(p.id)}
                                        style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(255,255,255,0.9)', color: '#ff5252', border: 'none', borderRadius: '10px', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <button
                            disabled={photos.length === 0 || loading}
                            onClick={handleNext}
                            className="btn"
                            style={{ width: '100%', marginTop: '40px', padding: '18px' }}
                        >
                            {loading ? 'Finalisation...' : 'Valider ma sélection'} <FontAwesomeIcon icon={faArrowRight} style={{ marginLeft: '10px' }} />
                        </button>
                    </div>
                )}

                {/* STEP 4: PREVIEW & PAYMENT */}
                {step === 4 && (
                    <div className="step-content animate-fade-in">
                        <h2 className="section-title">Finalisation & Rendu</h2>

                        {/* THE SIMULATION COMPONENT */}
                        <ProjectSimulation type={projectType} model={selectedModel} photos={photos} />

                        <div className="glass-card" style={{ padding: '40px', marginTop: '30px', marginBottom: '40px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.5rem' }}>{selectedModel.name}</h3>
                                    <p style={{ color: 'var(--text-muted)' }}>Type: {projectType.toUpperCase()} | {photos.length} photos</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--brand-primary)' }}>{selectedModel.price.toFixed(2)}€</span>
                                    <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>TVA incluse</p>
                                </div>
                            </div>
                        </div>

                        <div className="payment-options" style={{ display: 'grid', gap: '15px' }}>
                            <h3 style={{ marginBottom: '5px' }}>Régler ma commande</h3>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <button className="btn"
                                    style={{ background: '#f58220', boxShadow: 'none' }}
                                    onClick={() => handleMobileMoneyPayment('Orange Money')}
                                >
                                    Orange Money
                                </button>
                                <button className="btn"
                                    style={{ background: '#ffcc00', color: '#000', boxShadow: 'none' }}
                                    onClick={() => handleMobileMoneyPayment('MTN MoMo')}
                                >
                                    MTN MoMo
                                </button>
                            </div>

                            <button className="btn"
                                style={{ background: '#25D366' }}
                                onClick={handleWhatsAppOrder}
                            >
                                <FontAwesomeIcon icon={faWhatsapp} /> Commander via WhatsApp
                            </button>
                            
                            <button className="btn"
                                style={{ background: '#64748b', color: 'white' }}
                                onClick={handleCashPayment}
                            >
                                Paiement en Espèces (en cache)
                            </button>

                            <button className="btn btn-outline" onClick={() => navigate('/dashboard')}>
                                Continuer plus tard
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NewOrder;
