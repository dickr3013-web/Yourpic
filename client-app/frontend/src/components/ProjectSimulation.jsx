import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagic } from '@fortawesome/free-solid-svg-icons';
import { API_BASE_URL, ADMIN_API_URL } from '../config';

const ProjectSimulation = ({ type, model, photos }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    // Filter valid photos
    const validPhotos = (photos || []).filter(p => p);

    const slotsCount = model?.slots_count || model?.maxPhotos || 1;
    const canSlide = slotsCount > 1;

    // Animation loop for multi-photo projects
    useEffect(() => {
        if (canSlide && validPhotos.length > 1) {
            const timer = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % validPhotos.length);
            }, 3000); // Change photo every 3s
            return () => clearInterval(timer);
        } else {
            setCurrentIndex(0);
        }
    }, [validPhotos.length, canSlide]);

    const getImageUrl = (photo) => {
        if (!photo) return null;
        
        // If it's a string, it's an admin simulation photo (Catalog assets)
        if (typeof photo === 'string') {
            if (photo.startsWith('http')) return photo;
            // Admin assets are on Port 8000
            const baseUrl = (ADMIN_API_URL || API_BASE_URL).split('/api/v1')[0];
            const cleanPath = photo.startsWith('/') ? photo : `/${photo}`;
            return `${baseUrl}${cleanPath}`;
        }
        
        // If it's a photo object, it's a client uploaded photo (Project assets)
        if (photo.preview) return photo.preview;
        if (photo.file_path) {
            const path = photo.file_path.replace(/\\/g, '/');
            // Client assets are on Port 8001
            const baseUrl = API_BASE_URL.split('/api/v1')[0];
            const cleanPath = path.startsWith('/') ? path : `/${path}`;
            return `${baseUrl}${cleanPath}`;
        }
        return null;
    };

    const mainPhoto = getImageUrl(validPhotos[currentIndex]);

    const typeLower = type?.toLowerCase() || '';
    const isAlbum = typeLower.includes('album');
    const isTirage = typeLower.includes('tirage');
    const isCadre = !isAlbum && !isTirage;

    return (
        <div className="simulation-container" style={{
            marginTop: '30px',
            padding: '40px',
            background: 'var(--accent-soft)',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <style>
                {`
                    @keyframes flipCard {
                        0% { transform: rotateY(0); opacity: 0; }
                        20% { opacity: 1; }
                        80% { opacity: 1; }
                        100% { transform: rotateY(-20deg); opacity: 0; }
                    }
                    @keyframes stackItems {
                        0% { transform: scale(0.9); opacity: 0.5; }
                        100% { transform: scale(1); opacity: 1; }
                    }
                    .badge-simulation {
                        background: #1e3a8a;
                        color: white;
                        padding: 6px 16px;
                        borderRadius: 50px;
                        fontSize: 0.8rem;
                        fontWeight: 700;
                        display: inline-block;
                    }
                `}
            </style>

            <div style={{ marginBottom: '20px' }}>
                <span className="badge-simulation">
                    <FontAwesomeIcon icon={faMagic} style={{ marginRight: '8px' }} />
                    SIMULATION EN DIRECT
                </span>
                <h3 style={{ marginTop: '15px', fontWeight: 800 }}>Aperçu de votre {isCadre ? 'Cadre' : isAlbum ? 'Album' : 'Tirage'}</h3>
                {validPhotos.length > 1 && (
                    <p style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                        Affichage de {currentIndex + 1} / {validPhotos.length} photos
                    </p>
                )}
            </div>

            <div className="simulation-display" style={{
                display: 'flex',
                justifyContent: 'center',
                perspective: '1200px',
                minHeight: '350px',
                alignItems: 'center'
            }}>
                {/* FRAME SIMULATION */}
                {isCadre && (
                    <div className="frame-mockup" style={{
                        width: '240px',
                        height: '320px',
                        background: '#3d2b1f',
                        padding: '15px',
                        boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
                        border: '2px solid #5d4037',
                        transform: 'rotateY(-10deg) rotateX(5deg)',
                        transition: 'transform 0.5s',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: '100%',
                            height: '100%',
                            background: '#fff',
                            padding: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {mainPhoto ? (
                                <img 
                                    key={`${currentIndex}-${mainPhoto}`} 
                                    src={mainPhoto} 
                                    alt="Simulation" 
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', animation: 'stackItems 0.8s ease-out' }} 
                                />
                            ) : (
                                <div style={{ color: '#ccc', fontStyle: 'italic' }}>Simulation en attente</div>
                            )}
                        </div>
                    </div>
                )}

                {/* ALBUM SIMULATION */}
                {isAlbum && (
                    <div className="album-mockup" style={{
                        width: '400px',
                        height: '300px',
                        display: 'flex',
                        boxShadow: '0 25px 50px rgba(0,0,0,0.2)',
                        transform: 'rotateX(20deg) rotateZ(-2deg)',
                        transition: 'transform 0.5s',
                        background: 'white',
                        padding: '5px',
                        borderRadius: '5px'
                    }}>
                        <div style={{
                            flex: 1,
                            background: 'var(--brand-primary)',
                            borderRadius: '5px 0 0 5px',
                            borderRight: '2px solid rgba(0,0,0,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                        }}>
                            <div style={{ color: 'white', fontWeight: 800, fontSize: '1rem', textAlign: 'center' }}>
                                Yourpic<br />
                                <span style={{ fontSize: '0.6rem', opacity: 0.8 }}>PREMIUM ALBUM</span>
                            </div>
                        </div>
                        <div style={{
                            flex: 1,
                            background: '#fff',
                            borderRadius: '0 5px 5px 0',
                            padding: '15px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative'
                        }}>
                            {mainPhoto ? (
                                <img
                                    key={`${currentIndex}-${mainPhoto}`}
                                    src={mainPhoto}
                                    alt="Simulation"
                                    style={{
                                        width: '100%',
                                        height: '90%',
                                        objectFit: 'cover',
                                        borderRadius: '2px',
                                        animation: 'flipCard 3s infinite'
                                    }}
                                />
                            ) : (
                                <div style={{ color: '#eee', fontSize: '3rem' }}>?</div>
                            )}
                        </div>
                    </div>
                )}

                {/* TIRAGE SIMULATION */}
                {isTirage && (
                    <div className="tirage-mockup" style={{ position: 'relative', width: '220px', height: '300px' }}>
                        {validPhotos.slice(0, 5).map((p, i) => {
                            const url = getImageUrl(p);
                            return (
                                <div key={i} style={{
                                    width: '180px',
                                    height: '240px',
                                    background: 'white',
                                    padding: '10px 10px 40px',
                                    boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                                    position: 'absolute',
                                    top: i * 5,
                                    left: i * 15,
                                    transform: `rotate(${(i * 4) - 5}deg)`,
                                    zIndex: currentIndex === i ? 20 : 10 - i,
                                    border: '1px solid #eee',
                                    opacity: currentIndex === i ? 1 : 0.7,
                                    transition: 'all 0.5s'
                                }}>
                                    <img
                                        src={url}
                                        alt="Simulation"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            filter: currentIndex === i ? 'none' : 'grayscale(30%)'
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <p style={{ marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                * Rendu interactif automatique. La simulation montre un aperçu du rendu final.
            </p>
        </div>
    );
};

export default ProjectSimulation;
