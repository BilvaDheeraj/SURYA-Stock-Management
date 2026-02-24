import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Input = ({ label, type = 'text', value, onChange, placeholder, ...props }) => {
    const [focused, setFocused] = useState(false);

    return (
        <div style={{ position: 'relative', marginBottom: '1.5rem', width: '100%' }}>
            <motion.label
                initial={false}
                animate={{
                    y: focused || value ? -24 : 0,
                    scale: focused || value ? 0.85 : 1,
                    color: focused ? '#FF8C00' : '#888'
                }}
                transition={{ duration: 0.2 }}
                style={{
                    position: 'absolute',
                    left: '12px',
                    top: '12px',
                    pointerEvents: 'none',
                    transformOrigin: 'left top',
                }}
            >
                {label}
            </motion.label>
            <input
                type={type}
                value={value}
                onChange={onChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={{
                    width: '100%',
                    padding: '12px 12px',
                    fontSize: '1rem',
                    background: 'rgba(255, 255, 255, 0.5)',
                    border: focused ? '2px solid #FF8C00' : '1px solid #ddd',
                    borderRadius: '8px',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    backdropFilter: 'blur(5px)',
                    fontFamily: "'Manrope', sans-serif",
                }}
                {...props}
            />
        </div>
    );
};

export default Input;
