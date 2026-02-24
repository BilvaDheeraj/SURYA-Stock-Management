import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { TrendingUp, Package, AlertCircle } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const StockSales = () => {
    const [inventory, setInventory] = useState([]);
    const [newItem, setNewItem] = useState({ item_name: 'Sheet Bundle', quantity: '', amount: '', date: new Date().toISOString().split('T')[0] });
    const [loading, setLoading] = useState(true);

    const API_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const invRes = await axios.get(`${API_URL}/inventory`);
            setInventory(invRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }
    };

    const handleSaleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/sales`, newItem);
            alert('Sale Recorded & Stock Updated!');
            setNewItem({ ...newItem, quantity: '', amount: '' });
            fetchData();
        } catch (error) {
            console.error("Error recording sale:", error);
            alert('Error recording sale');
        }
    };

    const rawMaterials = inventory.filter(i => i.type === 'raw');
    const finishedGoods = inventory.filter(i => i.type === 'finished');

    if (loading) return <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>Loading...</div>;

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#1a1a2e', marginBottom: '2rem' }}
            >
                <div style={{ background: '#FF4500', padding: '10px', borderRadius: '12px', display: 'flex' }}>
                    <TrendingUp color="white" size={28} />
                </div>
                Sales Entry
            </motion.h1>

            {/* Stock Overview (Context) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                <Card hoverEffect style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', color: '#2d3436', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF8C00' }}></span>
                        Raw Materials
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {rawMaterials.map(item => (
                            <div key={item.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                                    <span style={{ fontWeight: 500 }}>{item.name}</span>
                                    <span style={{ color: '#666' }}>{item.quantity?.toFixed(2)} kg</span>
                                </div>
                                <div style={{ height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(item.quantity / 10, 100)}%` }}
                                        transition={{ duration: 1 }}
                                        style={{ height: '100%', background: 'linear-gradient(90deg, #FF8C00, #FFD700)', borderRadius: '4px' }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card hoverEffect style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', color: '#2d3436', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF4500' }}></span>
                        Finished Goods
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        {finishedGoods.map(item => (
                            <div key={item.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                                    <span style={{ fontWeight: 500 }}>{item.name}</span>
                                    <span style={{ color: '#666' }}>{item.quantity} {item.name === 'Spiral' ? 'kg' : 'pkt'}</span>
                                </div>
                                <div style={{ height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(item.quantity / 10, 100)}%` }}
                                        transition={{ duration: 1 }}
                                        style={{ height: '100%', background: 'linear-gradient(90deg, #FF4500, #FF6347)', borderRadius: '4px' }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                <Card style={{ padding: '3rem', maxWidth: '700px', margin: '0 auto', border: '1px solid rgba(255, 69, 0, 0.1)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.75rem', color: '#2d3436' }}>Record New Sale</h2>
                        <p style={{ color: '#888' }}>Enter sales details to automatically update stock.</p>
                    </div>

                    <form onSubmit={handleSaleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: '#444' }}>Item Name</label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        style={{
                                            width: '100%',
                                            padding: '12px',
                                            borderRadius: '12px',
                                            border: '1px solid rgba(0,0,0,0.1)',
                                            background: 'rgba(255,255,255,0.8)',
                                            fontSize: '1rem',
                                            outline: 'none',
                                            cursor: 'pointer'
                                        }}
                                        value={newItem.item_name}
                                        onChange={(e) => setNewItem({ ...newItem, item_name: e.target.value })}
                                    >
                                        <option value="Sheet Bundle">Sheet Bundle (Pkt)</option>
                                        <option value="Spiral">Spiral (Kg)</option>
                                    </select>
                                </div>
                            </div>

                            <Input
                                label="Date"
                                type="date"
                                value={newItem.date}
                                onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <Input
                                label="Quantity"
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                                required
                            />
                            <Input
                                label="Amount (₹)"
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={newItem.amount}
                                onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ background: '#fff4e5', padding: '1rem', borderRadius: '8px', display: 'flex', gap: '10px', alignItems: 'center', color: '#d35400', fontSize: '0.9rem' }}>
                            <AlertCircle size={20} />
                            {newItem.item_name === 'Sheet Bundle'
                                ? 'Note: 1 Packet Sale will deduct 1.2 kg PP Dana.'
                                : 'Note: 1 Kg Spiral Sale will deduct 1 kg PVC Dana.'}
                        </div>

                        <Button type="submit" variant="primary" style={{ marginTop: '1rem', background: '#FF4500', borderColor: '#FF4500' }}>
                            Confirm Sale
                        </Button>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
};

export default StockSales;
