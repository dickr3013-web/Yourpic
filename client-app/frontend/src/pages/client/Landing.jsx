import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import HeroSection from '../../components/home/HeroSection';
import TrustSection from '../../components/home/TrustSection';
import HowItWorks from '../../components/home/HowItWorks';
import ProductsCarousel from '../../components/home/ProductsCarousel';
import EmotionSection from '../../components/home/EmotionSection';
import FinalCTA from '../../components/home/FinalCTA';
import Footer from '../../components/home/Footer';

const Landing = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            navigate('/dashboard');
        }
    }, [token, navigate]);

    return (
        <div className="landing-page" style={{ background: '#fff' }}>
            <HeroSection />
            <TrustSection />
            <HowItWorks />
            <ProductsCarousel />
            <EmotionSection />
            <FinalCTA />
            <Footer />
        </div>
    );
};

export default Landing;
