import React, { useState } from 'react';

const FrameSimulator = ({ frame, onComplete, onSaveDraft }) => {
    const [photos, setPhotos] = useState(Array(frame.slots_count).fill(null));
    const [editStates, setEditStates] = useState(Array(frame.slots_count).fill({ rotation: 0, zoom: 1 }));

    const handleUpload = (index, e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (upload) => {
                const newPhotos = [...photos];
                newPhotos[index] = { file, preview: upload.target.result };
                setPhotos(newPhotos);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRotate = (index) => {
        const newEdits = [...editStates];
        newEdits[index] = { ...newEdits[index], rotation: (newEdits[index].rotation + 90) % 360 };
        setEditStates(newEdits);
    };

    const handleZoom = (index, delta) => {
        const newEdits = [...editStates];
        const newZoom = Math.min(Math.max(newEdits[index].zoom + delta, 1), 3);
        newEdits[index] = { ...newEdits[index], zoom: newZoom };
        setEditStates(newEdits);
    };

    const isComplete = photos.every(p => p !== null);

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '50px', alignItems: 'start' }}>
            {/* Visualizer */}
            <div style={{ background: '#e1d6cf', padding: '60px', borderRadius: '40px', display: 'flex', justifyContent: 'center', minHeight: '600px', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.1)' }}>
                <div style={{
                    border: '30px solid #2e2e2e',
                    background: '#fff',
                    padding: '20px',
                    boxShadow: '0 40px 80px rgba(0,0,0,0.25)',
                    display: 'grid',
                    gap: '15px',
                    gridTemplateColumns: `repeat(${frame.slots_count === 3 ? 3 : frame.slots_count === 2 ? 2 : 1}, 1fr)`,
                    width: '100%',
                    maxWidth: '600px',
                    height: 'fit-content'
                }}>
                    {photos.map((photo, i) => (
                        <div key={i} style={{
                            aspectRatio: '1',
                            background: photo ? 'none' : '#faf7f5',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            position: 'relative',
                            border: photo ? 'none' : '2px dashed #d4a37360'
                        }}>
                            {photo ? (
                                <>
                                    <img
                                        src={photo.preview}
                                        alt="Upload"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            transform: `rotate(${editStates[i].rotation}deg) scale(${editStates[i].zoom})`,
                                            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                        }}
                                    />
                                    <div className="edit-toolbar" style={{
                                        position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)',
                                        display: 'flex', gap: '5px', background: 'rgba(255,255,255,0.9)', padding: '5px', borderRadius: '10px',
                                        backdropFilter: 'blur(5px)', boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
                                    }}>
                                        <button onClick={() => handleRotate(i)} title="Rotation" style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>🔄</button>
                                        <button onClick={() => handleZoom(i, 0.1)} title="Zoom +" style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>➕</button>
                                        <button onClick={() => handleZoom(i, -0.1)} title="Zoom -" style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>➖</button>
                                    </div>
                                </>
                            ) : (
                                <label style={{ cursor: 'pointer', textAlign: 'center', color: '#d4a373', padding: '20px' }}>
                                    <input type="file" hidden accept="image/*" onChange={(e) => handleUpload(i, e)} />
                                    <div style={{ fontSize: '2.5rem' }}>📸</div>
                                    <p style={{ fontSize: '0.75rem', marginTop: '10px', fontWeight: 600 }}>Importer</p>
                                </label>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Controls */}
            <div className="glass-card" style={{ position: 'sticky', top: '20px' }}>
                <h3 style={{ fontSize: '1.8rem', marginBottom: '15px' }}>L'Atelier Yourpic</h3>
                <p style={{ color: '#6b705c', marginBottom: '30px' }}>{frame.name} — {frame.slots_count} Emplacements</p>

                <div style={{ marginBottom: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 800 }}>
                        <span>Progression de l'œuvre</span>
                        <span>{Math.round((photos.filter(p => p).length / frame.slots_count) * 100)}%</span>
                    </div>
                    <div style={{ width: '100%', height: '12px', background: '#faf7f5', borderRadius: '10px', overflow: 'hidden', border: '1px solid #f0e4d5' }}>
                        <div style={{
                            height: '100%', background: 'var(--accent)',
                            width: `${(photos.filter(p => p).length / frame.slots_count) * 100}%`,
                            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}></div>
                    </div>
                </div>

                <div style={{ padding: '25px', background: '#faf7f5', borderRadius: '20px', marginBottom: '40px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#6b705c', fontSize: '0.9rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>💡</span>
                        <span>Astuce : Vous pouvez zoomer et pivoter chaque photo pour un cadrage parfait.</span>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '20px' }}
                        disabled={!isComplete}
                        onClick={() => onComplete(photos, editStates)}
                    >
                        Finaliser la commande
                    </button>
                    <button
                        className="btn btn-outline"
                        style={{ width: '100%' }}
                        onClick={() => onSaveDraft(photos, editStates)}
                    >
                        Sauvegarder pour plus tard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FrameSimulator;
