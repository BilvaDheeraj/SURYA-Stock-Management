import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Package, Truck, Factory, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';
import ScrollFlow from '../components/ScrollFlow';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const LandingPage = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    // Opacity Transforms for Sections
    const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);

    // Operations & Footer appear together as the "Second Slide"
    // They fade in after Hero is gone and stay until the end
    const operationsOpacity = useTransform(scrollYProgress, [0.25, 0.35], [0, 1]);
    const operationsY = useTransform(scrollYProgress, [0.25, 0.35], [50, 0]);

    return (
        <div ref={containerRef} style={{ height: '300vh', position: 'relative' }}>
            {/* Fixed Background Animation driven by main scroll */}
            <ScrollFlow scrollYProgress={scrollYProgress} />

            {/* Content Overlays - Fixed Position, visibility controlled by Opacity */}

            {/* SECTION 1: HERO */}
            <motion.div
                style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: heroOpacity, scale: heroScale, pointerEvents: heroOpacity.get() === 0 ? 'none' : 'auto', zIndex: 10
                }}
            >
                <div style={{ textAlign: 'center', maxWidth: '800px', padding: '2rem', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)', borderRadius: '24px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
                    <motion.img
                        src={logo}
                        alt="Surya Industries"
                        style={{ width: '120px', height: '120px', objectFit: 'contain', marginBottom: '2rem' }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    />
                    <h1 style={{ fontSize: '5rem', marginBottom: '1.5rem', lineHeight: 1.1, color: '#2d3436' }}>
                        Surya <span style={{ color: '#FF8C00' }}>Industries</span>
                    </h1>
                    <p style={{ fontSize: '1.5rem', color: '#4a4a4a', marginBottom: '3rem', fontWeight: 500 }}>
                        Defining the future of manufacturing through growth, energy, and progress.
                    </p>
                    <p style={{ fontSize: '1rem', color: '#666', marginBottom: '2rem' }}>
                        (Scroll down to explore)
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link to="/stock">
                            <Button variant="primary">Get Started <ArrowRight size={18} /></Button>
                        </Link>
                        <Link to="/manufacturing">
                            <Button variant="secondary">View Production</Button>
                        </Link>
                    </div>
                </div>
            </motion.div>

            {/* SECTION 2: OPERATIONS + FOOTER */}
            <motion.div
                style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    opacity: operationsOpacity, y: operationsY, pointerEvents: 'none', zIndex: 10
                }}
            >
                {/* Operations Grid */}
                <div style={{ maxWidth: '1200px', width: '100%', padding: '2rem', pointerEvents: 'auto', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ textAlign: 'center', marginBottom: '3rem', background: 'rgba(0,0,0,0.6)', padding: '1.5rem', borderRadius: '16px', backdropFilter: 'blur(5px)', display: 'inline-block', alignSelf: 'center' }}>
                        <h2 style={{ fontSize: '3rem', marginBottom: '0.5rem', color: 'white' }}>Our Operations</h2>
                        <div style={{ width: '80px', height: '4px', background: '#FF8C00', margin: '0 auto', borderRadius: '2px' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                        <Link to="/stock" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <Card hoverEffect style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'rgba(255, 255, 255, 0.9)' }}>
                                <div style={{ background: 'rgba(255, 140, 0, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
                                    <Package size={32} color="#FF8C00" />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Stock Management</h3>
                                <p style={{ color: '#636e72', fontSize: '0.9rem' }}>Comprehensive inventory tracking.</p>
                            </Card>
                        </Link>

                        <Link to="/jobwork" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <Card hoverEffect style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'rgba(255, 255, 255, 0.9)' }}>
                                <div style={{ background: 'rgba(255, 69, 0, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
                                    <Truck size={32} color="#FF4500" />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Job Work</h3>
                                <p style={{ color: '#636e72', fontSize: '0.9rem' }}>Inward & Outward processing.</p>
                            </Card>
                        </Link>

                        <Link to="/manufacturing" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <Card hoverEffect style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', background: 'rgba(255, 255, 255, 0.9)' }}>
                                <div style={{ background: 'rgba(255, 215, 0, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
                                    <Factory size={32} color="#FFD700" />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Manufacturing</h3>
                                <p style={{ color: '#636e72', fontSize: '0.9rem' }}>Production analytics & reporting.</p>
                            </Card>
                        </Link>
                    </div>
                </div>

                {/* Attached Footer */}
                <footer style={{ background: 'transparent', color: 'white', padding: '1rem', textAlign: 'center', width: '100%' }}>
                    <p style={{ textShadow: '0 2px 5px rgba(0,0,0,0.5)', fontSize: '0.8rem', opacity: 0.8 }}>
                        &copy; 2026 Surya Industries. All rights reserved.
                    </p>
                </footer>
            </motion.div>
        </div>
    );
};

export default LandingPage;
