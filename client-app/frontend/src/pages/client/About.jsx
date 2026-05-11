import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Truck,
  Headset,
  ShieldCheck,
  Clock,
  Award,
  Heart,
  Star
} from 'lucide-react';

const About = () => {
  return (
    <div className="about-page" style={{ background: '#fff' }}>
      {/* HERO SECTION */}
      <section style={{
        padding: '100px 0',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        textAlign: 'center',
        color: '#fff'
      }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div style={{ marginBottom: '24px' }}>
            <Camera size={64} strokeWidth={1.5} style={{ opacity: 0.9 }} />
          </div>
          <h1 style={{ fontSize: '4rem', fontWeight: 800, marginBottom: '24px', letterSpacing: '-1.5px' }}>
            À Propos de YourPic
          </h1>
          <p style={{ fontSize: '1.4rem', opacity: 0.9, lineHeight: '1.6', fontWeight: 500 }}>
            Votre partenaire de confiance pour des cadres photos personnalisés de qualité<br />
            - Saisissez le temps
          </p>
        </div>
      </section>

      {/* STORY SECTION */}
      <section style={{ padding: '80px 0', background: 'var(--blue-light)', marginTop: '-60px' }}>
        <div className="container">
          <div style={{
            background: '#fff',
            padding: '60px',
            borderRadius: '24px',
            boxShadow: '0 20px 50px rgba(30, 58, 138, 0.1)',
            maxWidth: '1000px',
            margin: '0 auto'
          }}>
            <h2 style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '32px' }}>
              Notre Histoire
            </h2>
            <div style={{ fontSize: '1.15rem', color: 'var(--text-main)', lineHeight: '1.8' }}>
              <p style={{ marginBottom: '24px' }}>
                YourPic est né d'une passion profonde pour la photographie et le design. Nous croyons fermement que chaque photo raconte une histoire unique et mérite d'être mise en valeur dans un cadre qui lui correspond parfaitement. Notre slogan <span style={{ color: 'var(--secondary)', fontWeight: 700 }}>"Saisissez le temps"</span> reflète notre engagement à préserver vos moments précieux pour les générations futures.
              </p>
              <p style={{ marginBottom: '24px' }}>
                Notre mission est de rendre accessible à tous la création de cadres photos personnalisés de haute qualité. Grâce à notre plateforme intuitive et moderne, vous pouvez créer vos propres compositions en quelques clics et recevoir vos cadres directement chez vous, où que vous soyez en Afrique de l'Ouest.
              </p>
              <p>
                Chaque cadre est fabriqué avec soin et attention aux détails. Nous utilisons uniquement des matériaux de qualité supérieure et des techniques d'impression professionnelles pour garantir la durabilité, l'élégance et la vivacité des couleurs de nos produits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section style={{ padding: '80px 0', background: '#fff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px' }}>
            <div style={{ background: '#fff', padding: '40px', borderRadius: '24px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--blue-soft)' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--blue-light)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--secondary)', marginBottom: '24px' }}>
                <Truck size={32} />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>Livraison Rapide</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Recevez vos cadres personnalisés directement chez vous sous 3 à 5 jours ouvrables, avec un emballage soigné pour garantir une livraison en parfait état.</p>
            </div>

            <div style={{ background: '#fff', padding: '40px', borderRadius: '24px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--blue-soft)' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--blue-light)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--secondary)', marginBottom: '24px' }}>
                <Headset size={32} />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>Service Client</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Notre équipe dévouée est à votre écoute pour répondre à toutes vos questions et vous accompagner tout au long de votre expérience YourPic.</p>
            </div>

            <div style={{ background: '#fff', padding: '40px', borderRadius: '24px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--blue-soft)' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--blue-light)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--secondary)', marginBottom: '24px' }}>
                <ShieldCheck size={32} />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>Paiement Sécurisé</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Plusieurs options de paiement disponibles (MTN Mobile Money, Orange Money, Espèces) avec des transactions sécurisées et un suivi transparent.</p>
            </div>

            <div style={{ background: '#fff', padding: '40px', borderRadius: '24px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--blue-soft)' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--blue-light)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--secondary)', marginBottom: '24px' }}>
                <Clock size={32} />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>Création Rapide</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Interface intuitive et moderne qui vous permet de créer votre cadre personnalisé en moins de 10 minutes, même sans expérience en design.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section style={{ padding: '60px 0', background: 'var(--blue-light)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>2000+</div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Clients Satisfaits</div>
          </div>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>5000+</div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Cadres Créés</div>
          </div>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>4.9/5</div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Note Moyenne</div>
          </div>
          <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>3 Jours</div>
            <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Livraison Moyenne</div>
          </div>
        </div>
      </section>

      {/* QUALITY & PASSION */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
            <div style={{ background: '#fff', padding: '48px', borderRadius: '24px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--blue-soft)' }}>
              <div style={{
                width: '56px', height: '56px', background: 'var(--blue-light)',
                borderRadius: '12px', display: 'flex', justifyContent: 'center',
                alignItems: 'center', color: 'var(--secondary)', marginBottom: '32px'
              }}>
                <Award size={32} />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>Qualité Premium</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.7 }}>Nous sélectionnons les meilleurs matériaux et utilisons des techniques d'impression professionnelles pour créer des cadres durables et élégants qui résistent au temps.</p>
            </div>

            <div style={{ background: '#fff', padding: '48px', borderRadius: '24px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--blue-soft)' }}>
              <div style={{
                width: '56px', height: '56px', background: 'var(--blue-light)',
                borderRadius: '12px', display: 'flex', justifyContent: 'center',
                alignItems: 'center', color: 'var(--secondary)', marginBottom: '32px'
              }}>
                <Heart size={32} />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '16px' }}>Fait avec Passion</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.7 }}>Chaque cadre est créé avec soin, attention aux détails et amour du travail bien fait. Votre satisfaction est notre priorité absolue.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ padding: '100px 0' }}>
        <div className="container">
          <div style={{
            padding: '80px 40px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%)',
            color: '#fff',
            borderRadius: '24px',
            textAlign: 'center',
            boxShadow: '0 30px 60px rgba(30, 58, 138, 0.2)'
          }}>
            <div style={{ marginBottom: '24px' }}>
              <Camera size={64} style={{ opacity: 0.9 }} />
            </div>
            <h2 style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '24px' }}>Commencez Votre Projet</h2>
            <p style={{ fontSize: '1.4rem', opacity: 0.9, marginBottom: '48px' }}>
              Créez votre premier cadre personnalisé dès aujourd'hui et saisissez le temps avec YourPic. Des milliers de clients nous font déjà confiance !
            </p>
            <Link to="/register" style={{
              padding: '18px 48px', background: '#fff', color: 'var(--primary)',
              borderRadius: '12px', fontWeight: 700, textDecoration: 'none',
              fontSize: '1.2rem', display: 'inline-block'
            }}>
              S'inscrire maintenant
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
