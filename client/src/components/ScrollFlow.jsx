import React, { useRef, useEffect } from 'react';
import { useTransform } from 'framer-motion';

// Import images dynamically
const frames = import.meta.glob('../assets/frames/*.jpg', { eager: true });
const frameKeys = Object.keys(frames).sort(); // Ensure order
const frameImages = frameKeys.map(key => frames[key].default);

const ScrollFlow = ({ scrollYProgress }) => {
    const canvasRef = useRef(null);

    // Map scroll progress (0 to 1) to frame index (0 to length-1)
    const frameIndex = useTransform(scrollYProgress, [0, 1], [0, frameImages.length - 1]);

    useEffect(() => {
        const unsubscribe = frameIndex.on("change", (latest) => {
            const index = Math.round(latest);
            const canvas = canvasRef.current;
            if (canvas && frameImages[index]) {
                const ctx = canvas.getContext('2d');
                const img = new Image();
                img.src = frameImages[index];
                img.onload = () => {
                    // Calculate scaling to cover the canvas while maintaining aspect ratio
                    const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
                    const x = (canvas.width / 2) - (img.width / 2) * scale;
                    const y = (canvas.height / 2) - (img.height / 2) * scale;
                    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
                };
            }
        });
        return unsubscribe;
    }, [frameIndex]);

    // Initial render and resize handler
    useEffect(() => {
        const canvas = canvasRef.current;
        const resizeCanvas = () => {
            if (canvas) {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;

                // Load first image
                if (frameImages.length > 0) {
                    const img = new Image();
                    img.src = frameImages[0];
                    img.onload = () => {
                        const ctx = canvas.getContext('2d');
                        const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
                        const x = (canvas.width / 2) - (img.width / 2) * scale;
                        const y = (canvas.height / 2) - (img.height / 2) * scale;
                        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
                    }
                }
            }
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        return () => window.removeEventListener('resize', resizeCanvas);
    }, []);

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0, pointerEvents: 'none' }}>
            <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '100%' }}
            />
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)' }} /> {/* Optional Overlay for text readability */}
        </div>
    );
};

export default ScrollFlow;
