import React from 'react';
import { motion } from 'framer-motion';

const Card = ({ children, style, hoverEffect = false, ...props }) => {
    return (
        <motion.div
            className="glass-panel"
            whileHover={hoverEffect ? { y: -10, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' } : {}}
            style={{
                padding: '2rem',
                ...style
            }}
            {...props}
        >
            {children}
        </motion.div>
    );
};

export default Card;
