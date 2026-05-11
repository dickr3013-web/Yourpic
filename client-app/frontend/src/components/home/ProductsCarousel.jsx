import React from 'react';
import { Camera, Image as ImageIcon, Layout } from 'lucide-react';

const ProductsCarousel = () => {
    const products = [
        { id: 1, name: "L'Album Souvenir", desc: "Un recueil élégant de vos plus beaux moments.", price: "À partir de 15 000 FCFA", icon: <Layout size={40} />, img: "https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?auto=format&fit=crop&q=80&w=800" },
        { id: 2, name: "Le Cadre Artisan", desc: "Le bois noble pour sublimer vos murs.", price: "À partir de 10 000 FCFA", icon: <Camera size={40} />, img: "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?auto=format&fit=crop&q=80&w=800" },
        { id: 3, name: "Tirage Premium", desc: "La pureté de l'image sur papier d'art.", price: "À partir de 5 000 FCFA", icon: <ImageIcon size={40} />, img: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800" }
    ];

    return (
        <section style={{ padding: '100px 0', background: 'var(--bg-soft)' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                    <h2 className="section-title">Nos <span style={{ color: 'var(--secondary)' }}>Collections</span></h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Des supports d'exception pour vos histoires uniques.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
                    {products.map((product) => (
                        <div key={product.id} className="glass-card" style={{ padding: '0', overflow: 'hidden', border: 'none' }}>
                            <div style={{ height: '240px', overflow: 'hidden' }}>
                                <img src={product.img} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} />
                            </div>
                            <div style={{ padding: '30px', textAlign: 'center' }}>
                                <div style={{ 
                                    width: '60px', height: '60px', background: 'var(--primary)', color: '#fff',
                                    borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center',
                                    margin: '-60px auto 20px', position: 'relative', boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
                                }}>
                                    {product.icon}
                                </div>
                                <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '12px' }}>{product.name}</h3>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.6 }}>{product.desc}</p>
                                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--secondary)' }}>{product.price}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProductsCarousel;
