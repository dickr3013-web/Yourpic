import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Package,
    Plus,
    Edit,
    Trash2,
    X,
    Image as ImageIcon,
    Tag,
    Layers,
    Type,
    Coins,
    Check,
    Eye
} from 'lucide-react';
import ProjectSimulation from '../components/ProjectSimulation';
import Skeleton from '../components/Skeleton';
import FrameThumbnail from '../components/FrameThumbnail';

const Products = () => {
    const { api } = useAuth();
    
    // Initialize from cache if possible
    const [categories, setCategories] = useState(() => {
        const cached = localStorage.getItem('admin_categories');
        return cached ? JSON.parse(cached) : [];
    });
    const [frames, setFrames] = useState(() => {
        const cached = localStorage.getItem('admin_products'); // Using 'products' key for consistency
        return cached ? JSON.parse(cached) : [];
    });
    
    const [loading, setLoading] = useState(!categories.length || !frames.length);
    const [activeTab, setActiveTab] = useState('categories'); // 'categories' or 'frames'

    // Modals
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showFrameModal, setShowFrameModal] = useState(false);

    // Form States
    const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
    const [editingCategory, setEditingCategory] = useState(null);
    const [frameForm, setFrameForm] = useState({
        name: '', description: '', price: 15000,
        category_id: '', slots_count: 1, substitution_photo_url: '',
        simulation_urls: []
    });
    const [editingFrame, setEditingFrame] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        // Only show loading if we don't have cached data
        if (!categories.length || !frames.length) {
            setLoading(true);
        }
        
        try {
            const [catsRes, productsRes] = await Promise.all([
                api.get('/admin/categories'),
                api.get('/admin/products')
            ]);
            
            setCategories(catsRes.data);
            setFrames(productsRes.data);
            
            // Cache current data
            localStorage.setItem('admin_categories', JSON.stringify(catsRes.data));
            localStorage.setItem('admin_products', JSON.stringify(productsRes.data));
            
        } catch (err) {
            console.error("Error fetching inventory:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        try {
            if (editingCategory) {
                await api.put(`/admin/categories/${editingCategory.id}`, categoryForm);
            } else {
                await api.post('/admin/categories', categoryForm);
            }
            setShowCategoryModal(false);
            setEditingCategory(null);
            setCategoryForm({ name: '', description: '' });
            fetchData();
        } catch (err) {
            alert(`Erreur lors de la ${editingCategory ? 'modification' : 'création'} de la catégorie`);
        }
    };

    const handleDeleteCategory = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer cette catégorie ?")) return;
        try {
            await api.delete(`/admin/categories/${id}`);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.detail || "Erreur lors de la suppression de la catégorie");
        }
    };

    const openEditCategory = (cat) => {
        setEditingCategory(cat);
        setCategoryForm({ name: cat.name, description: cat.description || '' });
        setShowCategoryModal(true);
    };

    const handleCreateFrame = async (e) => {
        e.preventDefault();
        try {
            const finalUrls = (frameForm.simulation_urls || []).filter(u => u && u.trim() !== "");

            const payload = {
                ...frameForm,
                simulation_urls: JSON.stringify(finalUrls)
            };

            if (editingFrame) {
                await api.put(`/admin/products/${editingFrame.id}`, payload);
            } else {
                await api.post('/admin/products', payload);
            }
            setShowFrameModal(false);
            setEditingFrame(null);
            setFrameForm({
                name: '', description: '', price: 15000,
                category_id: '', slots_count: 1, substitution_photo_url: '',
                simulation_urls: []
            });
            fetchData();
        } catch (err) {
            alert(`Erreur lors de la ${editingFrame ? 'modification' : 'création'} du type`);
        }
    };

    const handleDeleteFrame = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer ce type ?")) return;
        try {
            await api.delete(`/admin/products/${id}`);
            fetchData();
        } catch (err) {
            alert("Erreur lors de la suppression du type");
        }
    };

    const openEditFrame = (frame) => {
        let simUrls = [];
        try {
            simUrls = frame.simulation_urls ? JSON.parse(frame.simulation_urls) : [];
        } catch (e) {
            console.error("Failed to parse simulation_urls:", e);
        }

        setEditingFrame(frame);
        setFrameForm({
            name: frame.name,
            description: frame.description || '',
            price: frame.price,
            category_id: frame.category_id,
            slots_count: frame.slots_count,
            substitution_photo_url: frame.substitution_photo_url || '',
            simulation_urls: simUrls
        });
        setShowFrameModal(true);
    };

    const handleFileUpload = async (e, slotIndex = null) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            const res = await api.post('/admin/upload-simulation-photo', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            if (slotIndex !== null) {
                const newUrls = [...(frameForm.simulation_urls || [])];
                newUrls[slotIndex] = res.data.url;
                setFrameForm({ ...frameForm, simulation_urls: newUrls });
            } else {
                setFrameForm({ ...frameForm, substitution_photo_url: res.data.url });
            }
        } catch (err) {
            console.error("Upload failed:", err);
            const msg = err.response?.data?.detail || "Erreur lors de l'upload de l'image";
            alert(msg);
        } finally {
            setUploading(false);
        }
    };

    const getImageUrl = (url) => {
        if (!url) return 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1000&auto=format&fit=crop';
        if (url.startsWith('http')) return url;
        
        // Use split to get the base domain without the /api/v1 suffix
        const baseUrl = api.defaults.baseURL.split('/api/v1')[0];
        // Ensure url starts with a single slash
        const cleanUrl = url.startsWith('/') ? url : `/${url}`;
        return `${baseUrl}${cleanUrl}`;
    };


    return (
        <div className="fade-in">
            {/* Header Area */}
            <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '25px' }}>
                    Gestion des Produits
                </h2>

                <div className="tabs-container">
                    <button
                        className={`tab-item ${activeTab === 'categories' ? 'active' : ''}`}
                        onClick={() => setActiveTab('categories')}
                    >
                        Catégories
                    </button>
                    <button
                        className={`tab-item ${activeTab === 'frames' ? 'active' : ''}`}
                        onClick={() => setActiveTab('frames')}
                    >
                        Types
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                        {activeTab === 'categories' ? 'Catégories' : 'Types'}
                    </h3>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            if (activeTab === 'categories') {
                                setEditingCategory(null);
                                setCategoryForm({ name: '', description: '' });
                                setShowCategoryModal(true);
                            } else {
                                setEditingFrame(null);
                                setFrameForm({
                                    name: '', description: '', price: 15000,
                                    category_id: '', slots_count: 1, substitution_photo_url: '',
                                    simulation_urls: []
                                });
                                setShowFrameModal(true);
                            }
                        }}
                    >
                        <Plus size={20} /> Ajouter {activeTab === 'categories' ? 'une catégorie' : 'un type'}
                    </button>
                </div>

                {activeTab === 'categories' ? (
                    <div className="admin-grid">
                        {loading && categories.length === 0 ? (
                            [...Array(6)].map((_, i) => (
                                <div key={i} className="glass-card" style={{ padding: '24px', border: '1px solid #f1f5f9' }}>
                                    <Skeleton variant="title" className="w-1/2" />
                                    <Skeleton variant="text" className="w-full" />
                                    <Skeleton variant="text" className="w-3/4" />
                                </div>
                            ))
                        ) : (
                            <>
                                {categories.map(cat => (
                                    <div key={cat.id} className="glass-card fade-in" style={{ padding: '24px', border: '1px solid #f1f5f9' }}>
                                        <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '12px' }}>{cat.name}</h4>
                                        <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '24px' }}>
                                            {cat.description || 'Pas de description'}
                                        </p>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn btn-ghost" style={{ padding: '8px' }} onClick={() => openEditCategory(cat)}><Edit size={18} /></button>
                                            <button className="btn btn-ghost" style={{ padding: '8px', color: '#ef4444' }} onClick={() => handleDeleteCategory(cat.id)}><Trash2 size={18} /></button>
                                        </div>
                                    </div>
                                ))}
                                {categories.length === 0 && !loading && (
                                    <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px' }}>
                                        <p style={{ color: 'var(--text-muted)' }}>Aucune catégorie trouvée</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ) : (
                    <div className="admin-grid">
                        {loading && frames.length === 0 ? (
                            [...Array(6)].map((_, i) => (
                                <div key={i} className="glass-card" style={{ padding: '0', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                                    <Skeleton variant="rect" className="mb-4" />
                                    <div style={{ padding: '24px' }}>
                                        <Skeleton variant="title" />
                                        <Skeleton variant="text" />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <>
                                {frames.map(frame => (
                                    <div key={frame.id} className="glass-card fade-in" style={{ padding: '0', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                                        <div style={{ height: '200px', width: '100%', background: '#f8fafc', position: 'relative' }}>
                                            <FrameThumbnail frame={frame} />
                                            <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,255,255,0.9)', padding: '4px 12px', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 800, color: '#1e3a8a' }}>
                                                {frame.slots_count} slots
                                            </div>
                                        </div>
                                        <div style={{ padding: '24px' }}>
                                            <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '8px' }}>{frame.name}</h4>
                                            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '16px' }}>{frame.description}</p>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                                <span style={{ padding: '4px 12px', background: '#eff6ff', color: '#1e3a8a', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700 }}>
                                                    {categories.find(c => c.id === frame.category_id)?.name || 'Catégorie'}
                                                </span>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#3b82f6' }}>{frame.price.toLocaleString()} FCFA</span>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button className="btn btn-ghost" style={{ padding: '8px' }} onClick={() => openEditFrame(frame)}><Edit size={18} /></button>
                                                    <button className="btn btn-ghost" style={{ padding: '8px', color: '#ef4444' }} onClick={() => handleDeleteFrame(frame.id)}><Trash2 size={18} /></button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {frames.length === 0 && !loading && (
                                    <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px' }}>
                                        <p style={{ color: 'var(--text-muted)' }}>Aucun produit trouvé</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* MODAL CATEGORY */}
            {showCategoryModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="btn-ghost" style={{ position: 'absolute', top: '20px', right: '20px' }} onClick={() => setShowCategoryModal(false)}>
                            <X size={24} />
                        </button>
                         <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>
                            {editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
                        </h3>
                        <p style={{ color: '#64748b', marginBottom: '30px' }}>
                            {editingCategory ? 'Mettre à jour les informations' : 'Ajoutez une nouvelle catégorie'}
                        </p>

                        <form onSubmit={handleCreateCategory}>
                            <div className="form-group">
                                <label className="form-label">Nom</label>
                                <input
                                    className="form-input"
                                    placeholder="Ex: Types Classiques"
                                    value={categoryForm.name}
                                    onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-input"
                                    placeholder="Description de la catégorie"
                                    style={{ height: '100px', resize: 'none' }}
                                    value={categoryForm.description}
                                    onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '16px' }}>
                                {editingCategory ? 'Enregistrer les modifications' : 'Créer'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL FRAME */}
            {showFrameModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '800px' }}>
                        <button className="btn-ghost" style={{ position: 'absolute', top: '20px', right: '20px' }} onClick={() => setShowFrameModal(false)}>
                            <X size={24} />
                        </button>
                         <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>
                            {editingFrame ? 'Modifier le type' : 'Nouveau type'}
                        </h3>
                        <p style={{ color: '#64748b', marginBottom: '30px' }}>
                            {editingFrame ? 'Mettre à jour les informations' : 'Ajoutez un nouveau type'}
                        </p>

                        <form onSubmit={handleCreateFrame}>
                            <div className="form-group">
                                <label className="form-label">Nom</label>
                                <input
                                    className="form-input"
                                    placeholder="Ex: Type Bois Noble"
                                    value={frameForm.name}
                                    onChange={e => setFrameForm({ ...frameForm, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <input
                                    className="form-input"
                                    placeholder="Description du type"
                                    value={frameForm.description}
                                    onChange={e => setFrameForm({ ...frameForm, description: e.target.value })}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group">
                                    <label className="form-label">Prix (FCFA)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={frameForm.price}
                                        onChange={e => setFrameForm({ ...frameForm, price: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Nombre d'emplacements</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={frameForm.slots_count}
                                        onChange={e => setFrameForm({ ...frameForm, slots_count: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Catégorie</label>
                                <select
                                    className="form-input"
                                    value={frameForm.category_id}
                                    onChange={e => setFrameForm({ ...frameForm, category_id: e.target.value })}
                                    required
                                >
                                    <option value="">Sélectionner une catégorie</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Simulation Preview Section */}
                            {frameForm.category_id && (
                                <div style={{ 
                                    marginBottom: '30px', 
                                    padding: '20px', 
                                    background: '#f8fafc', 
                                    borderRadius: '24px',
                                    border: '1px solid #e2e8f0',
                                    '--brand-primary': 'var(--primary)',
                                    '--accent-soft': '#f1f5f9',
                                    '--brand-light': 'var(--primary-light)'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', color: 'var(--primary)' }}>
                                        <Eye size={18} />
                                        <span style={{ fontWeight: 800, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Aperçu de Simulation</span>
                                    </div>
                                    
                                    {(() => {
                                        const selectedCat = categories.find(c => String(c.id) === String(frameForm.category_id));
                                        let simType = 'cadre';
                                        if (selectedCat) {
                                            const name = selectedCat.name.toLowerCase();
                                            if (name.includes('album')) simType = 'album';
                                            else if (name.includes('tirage')) simType = 'tirage';
                                        }

                                        const simPhotos = (frameForm.simulation_urls || [])
                                            .filter(u => u && u.trim() !== '')
                                            .map((u, idx) => ({ id: idx, preview: getImageUrl(u) }));

                                        return (
                                            <div style={{ transform: 'scale(0.8)', transformOrigin: 'top center', marginBottom: '-50px' }}>
                                                <ProjectSimulation 
                                                    type={simType} 
                                                    model={{ name: frameForm.name || 'Aperçu', maxPhotos: frameForm.slots_count }} 
                                                    photos={simPhotos} 
                                                />
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}

                            <div className="form-group" style={{ marginBottom: '30px' }}>
                                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    Photos de simulation (Défilent si > 1)
                                    <span style={{ fontSize: '0.75rem', fontWeight: 400, color: '#64748b' }}>Sert d'aperçu dynamique pour le client</span>
                                </label>
                                <div style={{ 
                                    display: 'grid', 
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', 
                                    gap: '12px',
                                    background: '#f8fafc',
                                    padding: '15px',
                                    borderRadius: '12px',
                                    border: '1px dashed #cbd5e1'
                                }}>
                                    {(frameForm.simulation_urls || []).map((url, index) => (
                                        <div key={index} style={{ position: 'relative' }}>
                                            <div style={{ 
                                                height: '100px', 
                                                background: '#fff',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                overflow: 'hidden'
                                            }}>
                                                <img 
                                                    src={getImageUrl(url)} 
                                                    alt={`Simulation ${index + 1}`} 
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            </div>
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    const newUrls = frameForm.simulation_urls.filter((_, i) => i !== index);
                                                    setFrameForm({ ...frameForm, simulation_urls: newUrls });
                                                }}
                                                style={{ 
                                                    position: 'absolute', 
                                                    top: '-6px', 
                                                    right: '-6px', 
                                                    background: '#ef4444', 
                                                    color: '#fff', 
                                                    border: 'none', 
                                                    borderRadius: '50%', 
                                                    width: '20px', 
                                                    height: '20px', 
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                                }}
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    ))}
                                    
                                    <label style={{ 
                                        display: 'flex', 
                                        flexDirection: 'column',
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        height: '100px', 
                                        background: '#fff',
                                        border: '2px dashed #e2e8f0',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        color: '#94a3b8',
                                        transition: 'all 0.2s'
                                    }}>
                                        <Plus size={24} />
                                        <span style={{ fontSize: '0.7rem', marginTop: '4px' }}>Ajouter</span>
                                        <input 
                                            type="file" 
                                            hidden 
                                            accept="image/*" 
                                            onChange={(e) => handleFileUpload(e, (frameForm.simulation_urls || []).length)}
                                            disabled={uploading}
                                        />
                                    </label>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '16px' }}>
                                {editingFrame ? 'Enregistrer les modifications' : 'Créer'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;
