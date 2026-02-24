import React from 'react';
import { motion } from 'framer-motion';

const Button = ({ children, onClick, variant = 'primary', style, ...props }) => {
    const baseStyle = {
        padding: '0.8rem 1.5rem',
        borderRadius: '8px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: '600',
        fontFamily: "'Manrope', sans-serif",
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        outline: 'none',
    };

    const variants = {
        primary: {
            background: 'linear-gradient(135deg, #FF8C00 0%, #FFD700 100%)',
            color: 'white',
            boxShadow: '0 4px 15px rgba(255, 140, 0, 0.3)',
        },
        secondary: {
            background: 'transparent',
            border: '2px solid #FF8C00',
            color: '#FF8C00',
        },
        ghost: {
            background: 'transparent',
            color: '#333',
        }
    };

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{ ...baseStyle, ...variants[variant], ...style }}
            onClick={onClick}
            {...props}
        >
            {children}
        </motion.button>
    );
};

export default Button;
