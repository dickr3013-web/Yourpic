import React from 'react';
import { Camera, Image as ImageIcon, ShieldCheck, Truck } from 'lucide-react';

const HowItWorks = () => {
    const steps = [
        { icon: <Camera size={32} />, title: "Choisissez vos photos", desc: "Importez vos clichés préférés depuis votre téléphone ou ordinateur." },
        { icon: <ImageIcon size={32} />, title: "Sélectionnez le produit", desc: "Parcourez nos collections de cadres, albums et tirages artisanaux." },
        { icon: <ShieldCheck size={32} />, title: "Validez le rendu", desc: "Ajustez vos photos et visualisez le résultat final avant de commander." },
        { icon: <Truck size={32} />, title: "Livraison Rapide", desc: "Recevez votre commande soigneusement emballée directement chez vous." }
    ];

    return (
        <section style={{ padding: '100px 0' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <h2 className="section-title">Comment <span style={{ color: 'var(--secondary)' }}>ça marche</span> ?</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Un parcours fluide, de l'import au mur de votre salon.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px' }}>
                    {steps.map((step, i) => (
                        <div key={i} className="glass-card" style={{ padding: '40px 30px', textAlign: 'center' }}>
                            <div style={{
                                width: '70px', height: '70px', background: 'var(--primary-light)',
                                borderRadius: '50%', display: 'flex', justifyContent: 'center',
                                alignItems: 'center', color: 'var(--primary)', margin: '0 auto 24px',
                                boxShadow: '0 10px 20px rgba(30, 58, 138, 0.05)'
                            }}>
                                {step.icon}
                            </div>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>{step.title}</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{step.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
