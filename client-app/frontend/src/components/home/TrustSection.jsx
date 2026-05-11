import React from 'react';
import { ShieldCheck, Star, Award, Zap } from 'lucide-react';

const TrustSection = () => {
    const assets = [
        { icon: <ShieldCheck size={24} />, title: "Paiement Sécurisé", desc: "Mobile Money & Carte" },
        { icon: <Zap size={24} />, title: "Production Express", desc: "Envoi sous 48-72h" },
        { icon: <Award size={24} />, title: "Qualité Artisanale", desc: "Matériaux premium" },
        { icon: <Star size={24} />, title: "Assistance 24/7", desc: "Support WhatsApp" }
    ];

    return (
        <section style={{ padding: '80px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '40px' }}>
                {assets.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ 
                            width: '48px', height: '48px', background: 'var(--primary-light)', 
                            borderRadius: '12px', display: 'flex', justifyContent: 'center', 
                            alignItems: 'center', color: 'var(--primary)' 
                        }}>
                            {item.icon}
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1rem' }}>{item.title}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.desc}</div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default TrustSection;
