import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Package, Truck, Factory, ChevronDown, ChevronRight, PlusCircle, ShoppingCart, List, FileText } from 'lucide-react';
import logo from '../assets/logo.png';

const Sidebar = ({ isOpen, toggle }) => {
    // State to track expanded sub-menus (only relevant when sidebar is open)
    const [expandedMenu, setExpandedMenu] = useState({});

    const toggleSubMenu = (name) => {
        if (!isOpen) return; // Don't toggle if sidebar is closed (hover behavior handled differently or just show icons)
        setExpandedMenu(prev => ({ ...prev, [name]: !prev[name] }));
    };

    const navItems = [
        { path: '/', name: 'Home', icon: <Home size={20} /> },
        {
            name: 'Stock',
            icon: <Package size={20} />,
            subItems: [
                { path: '/stock/sales', name: 'Sales Entry', icon: <ShoppingCart size={16} /> },
                { path: '/stock/add', name: 'Add Stock', icon: <PlusCircle size={16} /> }
            ]
        },
        {
            name: 'Job Work',
            icon: <Truck size={20} />,
            subItems: [
                { path: '/jobwork/management', name: 'Management', icon: <FileText size={16} /> },
                { path: '/jobwork/history', name: 'History', icon: <List size={16} /> }
            ]
        },
        { path: '/manufacturing', name: 'Production', icon: <Factory size={20} /> },
    ];

    const sidebarVariants = {
        open: { width: '250px', transition: { duration: 0.3 } },
        closed: { width: '80px', transition: { duration: 0.3 } },
    };

    return (
        <motion.div
            variants={sidebarVariants}
            initial={isOpen ? "open" : "closed"}
            animate={isOpen ? "open" : "closed"}
            style={{
                height: '100vh',
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                borderRight: '1px solid rgba(0,0,0,0.1)',
                padding: '2rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                position: 'fixed',
                left: 0,
                top: 0,
                zIndex: 100,
                overflowY: 'auto',
                overflowX: 'hidden'
            }}
        >
            {/* Logo Area (Toggle Trigger) - No Text */}
            <div
                onClick={toggle}
                style={{
                    display: 'flex',
                    justifyContent: isOpen ? 'flex-start' : 'center',
                    marginBottom: '3rem',
                    paddingLeft: isOpen ? '0.5rem' : '0',
                    cursor: 'pointer',
                    width: '100%'
                }}
                title="Click Logo to Toggle Sidebar"
            >
                <img src={logo} alt="Logo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
            </div>

            {/* Navigation */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {navItems.map((item) => (
                    <div key={item.name}>
                        {/* Parent Item */}
                        {item.subItems ? (
                            // Expandable Parent
                            <div
                                onClick={() => toggleSubMenu(item.name)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    color: expandedMenu[item.name] ? '#FF4500' : '#666',
                                    justifyContent: isOpen ? 'flex-start' : 'center',
                                    background: expandedMenu[item.name] && isOpen ? 'rgba(0,0,0,0.03)' : 'transparent'
                                }}
                            >
                                {item.icon}
                                <AnimatePresence>
                                    {isOpen && (
                                        <>
                                            <motion.span
                                                initial={{ opacity: 0, width: 0 }}
                                                animate={{ opacity: 1, width: 'auto' }}
                                                exit={{ opacity: 0, width: 0 }}
                                                style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', fontWeight: '500' }}
                                            >
                                                {item.name}
                                            </motion.span>
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                            >
                                                {expandedMenu[item.name] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            // Direct Link
                            <NavLink
                                to={item.path}
                                style={({ isActive }) => ({
                                    textDecoration: 'none',
                                    color: isActive ? '#FF4500' : '#666',
                                    fontWeight: isActive ? 'bold' : 'normal',
                                })}
                            >
                                {({ isActive }) => (
                                    <motion.div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '0.75rem 1rem',
                                            borderRadius: '8px',
                                            background: isActive ? 'rgba(255, 69, 0, 0.1)' : 'transparent',
                                            justifyContent: isOpen ? 'flex-start' : 'center'
                                        }}
                                        whileHover={{ x: 5, background: 'rgba(0,0,0,0.05)' }}
                                    >
                                        {item.icon}
                                        <AnimatePresence>
                                            {isOpen && (
                                                <motion.span
                                                    initial={{ opacity: 0, width: 0 }}
                                                    animate={{ opacity: 1, width: 'auto' }}
                                                    exit={{ opacity: 0, width: 0 }}
                                                    style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}
                                                >
                                                    {item.name}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>

                                        {isActive && isOpen && (
                                            <motion.div
                                                layoutId="activeIndicator"
                                                style={{
                                                    position: 'absolute',
                                                    left: 0,
                                                    height: '60%',
                                                    width: '4px',
                                                    background: '#FF4500',
                                                    borderRadius: '0 4px 4px 0'
                                                }}
                                            />
                                        )}
                                    </motion.div>
                                )}
                            </NavLink>
                        )}

                        {/* Sub-Items */}
                        <AnimatePresence>
                            {/* Only show sub-items if Sidebar is Open AND Menu is Expanded */}
                            {item.subItems && isOpen && expandedMenu[item.name] && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    style={{ overflow: 'hidden', marginLeft: '1rem' }}
                                >
                                    {item.subItems.map(sub => (
                                        <NavLink
                                            key={sub.path}
                                            to={sub.path}
                                            style={({ isActive }) => ({
                                                textDecoration: 'none',
                                                color: isActive ? '#FF4500' : '#888',
                                                display: 'block',
                                                marginBottom: '0.2rem'
                                            })}
                                        >
                                            {({ isActive }) => (
                                                <motion.div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        padding: '0.5rem 1rem',
                                                        borderRadius: '8px',
                                                        background: isActive ? 'rgba(255, 69, 0, 0.05)' : 'transparent',
                                                        fontSize: '0.9rem'
                                                    }}
                                                    whileHover={{ x: 3, color: '#FF4500' }}
                                                >
                                                    {sub.icon}
                                                    <span>{sub.name}</span>
                                                </motion.div>
                                            )}
                                        </NavLink>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </nav>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ marginTop: 'auto', padding: '1rem', fontSize: '0.8rem', color: '#999', textAlign: 'center', whiteSpace: 'nowrap' }}
                    >
                        &copy; 2026
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Sidebar;
