import React, { useState, useEffect } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FrameThumbnail = ({ frame }) => {
    const { api } = useAuth();
    const [currentIndex, setCurrentIndex] = useState(0);

    let images = [];
    
    // Parse simulation urls
    if (frame.simulation_urls) {
        try {
            const parsed = typeof frame.simulation_urls === 'string' 
                ? JSON.parse(frame.simulation_urls) 
                : frame.simulation_urls;
            if (Array.isArray(parsed)) {
                images = parsed.filter(u => u && u.trim() !== '');
            }
        } catch(e) {
            console.error("Failed to parse simulation_urls", e);
        }
    }

    // Add substitution photo as fallback if no simulation urls
    if (images.length === 0 && frame.substitution_photo_url) {
        images = [frame.substitution_photo_url];
    }

    const getImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        
        const baseUrl = api.defaults.baseURL.split('/api/v1')[0];
        const cleanUrl = url.startsWith('/') ? url : `/${url}`;
        return `${baseUrl}${cleanUrl}`;
    };

    const isMultiSlot = frame.slots_count > 1;

    useEffect(() => {
        if (isMultiSlot && images.length > 1) {
            const timer = setInterval(() => {
                setCurrentIndex(prev => (prev + 1) % images.length);
            }, 2500);
            return () => clearInterval(timer);
        } else {
            setCurrentIndex(0);
        }
    }, [isMultiSlot, images.length]);

    if (images.length === 0) {
        return (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
                <ImageIcon size={48} style={{ opacity: 0.15 }} />
            </div>
        );
    }

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            {images.map((img, idx) => (
                <img
                    key={idx}
                    src={getImageUrl(img)}
                    alt={`${frame.name} preview ${idx}`}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: currentIndex === idx ? 1 : 0,
                        transition: 'opacity 0.8s ease-in-out'
                    }}
                />
            ))}
        </div>
    );
};

export default FrameThumbnail;
