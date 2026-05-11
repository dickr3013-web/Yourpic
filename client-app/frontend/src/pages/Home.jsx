import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section style={{ padding: '80px 0', background: 'linear-gradient(180deg, #fff 0%, #faf7f5 100%)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
          <div>
            <span className="badge" style={{ marginBottom: '20px', display: 'inline-block' }}>Innovation Artisale</span>
            <h1 className="section-title" style={{ fontSize: '3.5rem', lineHeight: '1.2' }}>
              Vos souvenirs <span>méritent</span> l'élégance du bois.
            </h1>
            <p style={{ fontSize: '1.2rem', color: '#6b705c', marginBottom: '40px', maxWidth: '500px' }}>
              Transformez vos clichés numériques en véritables œuvres d'art murales. Choisissez, glissez, et recevez votre cadre personnalisé.
            </p>
            <div style={{ display: 'flex', gap: '20px' }}>
              <Link to="/register" className="btn btn-primary" style={{ padding: '16px 40px' }}>Créer mon cadre</Link>
              <Link to="/about" className="btn btn-outline" style={{ padding: '16px 40px' }}>Notre Concept</Link>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <div className="glass-card" style={{ padding: '20px', transform: 'rotate(-2deg)', boxShadow: '0 30px 60px rgba(0,0,0,0.1)' }}>
              <div style={{ border: '20px solid #2e2e2e', background: '#fff', padding: '10px' }}>
                <img src="https://images.unsplash.com/photo-1513519245088-0e12902e35ca?auto=format&fit=crop&q=80&w=800" alt="Simulation" style={{ width: '100%', height: '400px', objectFit: 'cover' }} />
                <div style={{ textAlign: 'center', padding: '15px 0', fontStyle: 'italic', color: '#6b705c', fontSize: '0.9rem' }}>
                  "La finesse du chêne brûlé"
                </div>
              </div>
            </div>
            <div className="glass-card" style={{ position: 'absolute', bottom: '-40px', right: '-20px', padding: '20px', width: '220px', transform: 'rotate(4deg)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d4a373' }}>100%</div>
              <div style={{ fontSize: '0.8rem', color: '#6b705c' }}>Satisfait ou Réimprimé</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Steps */}
      <section className="container" style={{ padding: '100px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 className="section-title">Comment <span>ça marche</span> ?</h2>
          <p style={{ color: '#6b705c' }}>Un parcours fluide, de l'import au mur de votre salon.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px' }}>
          {[
            { icon: '📸', title: 'Choisissez vos photos', desc: 'Importez vos clichés préférés depuis votre téléphone ou ordinateur.' },
            { icon: '🖼️', title: 'Sélectionnez le cadre', desc: 'Parcourez nos collections classiques, modernes ou thématiques.' },
            { icon: '✨', title: 'Simulez en direct', desc: 'Ajustez vos photos dans le cadre pour un rendu parfait.' },
            { icon: '🚀', title: 'Livraison Rapide', desc: 'Recevez votre commande soigneusement emballée sous 72h.' }
          ].map((step, i) => (
            <div key={i} className="glass-card" style={{ textAlign: 'center', padding: '40px 30px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '20px' }}>{step.icon}</div>
              <h3 style={{ marginBottom: '15px' }}>{step.title}</h3>
              <p style={{ color: '#6b705c', fontSize: '0.95rem' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ background: '#2e2e2e', padding: '100px 0', borderRadius: '50px 50px 0 0', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: '3rem', fontStyle: 'italic', marginBottom: '30px', fontWeight: 400 }}>Prêt à sublimer votre intérieur ?</h2>
          <p style={{ color: '#bbb', marginBottom: '50px', maxWidth: '600px', margin: '0 auto 50px' }}>
            Rejoignez des milliers de clients qui font confiance à YOURPIC pour immortaliser leurs plus beaux instants.
          </p>
          <Link to="/register" className="btn btn-primary" style={{ padding: '18px 50px' }}>Lancer mon premier projet</Link>

          <div style={{ marginTop: '80px', display: 'flex', justifyContent: 'center', gap: '40px', opacity: 0.6 }}>
            <span>💳 Paiement Mobile Sécurisé</span>
            <span>🚚 Livraison Partout</span>
            <span>⭐ Qualité Artisanale</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
