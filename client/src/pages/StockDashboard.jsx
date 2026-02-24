import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { TrendingUp, Package, AlertCircle, Sun } from 'lucide-react';

const StockDashboard = () => {
    const [inventory, setInventory] = useState([]);
    const [sales, setSales] = useState([]);
    const [newItem, setNewItem] = useState({ item_name: 'Sheet Bundle', quantity: '', amount: '', date: new Date().toISOString().split('T')[0] });
    const [loading, setLoading] = useState(true);

    const API_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const invRes = await axios.get(`${API_URL}/inventory`);
            const salesRes = await axios.get(`${API_URL}/sales`);
            setInventory(invRes.data);
            setSales(salesRes.data.slice(0, 5)); // Just last 5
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
            fetchData(); // Refresh data
        } catch (error) {
            console.error("Error recording sale:", error);
            alert('Error recording sale');
        }
    };

    const rawMaterials = inventory.filter(i => i.type === 'raw');
    const finishedGoods = inventory.filter(i => i.type === 'finished');

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
            >
                <Package /> Stock Management
            </motion.h1>

            {/* Stock Overview (Animated Bars) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <motion.div className="glass-panel" style={{ padding: '2rem' }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <h3>Raw Materials Stock</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {rawMaterials.map(item => (
                            <div key={item.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                    <span>{item.name}</span>
                                    <span>{item.quantity?.toFixed(2)} kg</span>
                                </div>
                                <div style={{ height: '10px', background: 'rgba(0,0,0,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(item.quantity / 10, 100)}%` }} // Normalized visual
                                        transition={{ duration: 1 }}
                                        style={{ height: '100%', background: 'linear-gradient(90deg, #FF8C00, #FFD700)' }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div className="glass-panel" style={{ padding: '2rem' }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                    <h3>Finished Goods Stock</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {finishedGoods.map(item => (
                            <div key={item.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                    <span>{item.name}</span>
                                    <span>{item.quantity} {item.name === 'Spiral' ? 'kg' : 'pkt'}</span>
                                </div>
                                <div style={{ height: '10px', background: 'rgba(0,0,0,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(item.quantity / 10, 100)}%` }}
                                        transition={{ duration: 1 }}
                                        style={{ height: '100%', background: 'linear-gradient(90deg, #FF4500, #FF6347)' }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Sales Entry */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <motion.div className="glass-panel" style={{ padding: '2rem' }} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><TrendingUp /> Record New Sale</h3>
                    <form onSubmit={handleSaleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                        <div>
                            <label>Item Name</label>
                            <select
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                value={newItem.item_name}
                                onChange={(e) => setNewItem({ ...newItem, item_name: e.target.value })}
                            >
                                <option value="Sheet Bundle">Sheet Bundle (Pkt)</option>
                                <option value="Spiral">Spiral (Kg)</option>
                            </select>
                        </div>
                        <div>
                            <label>Quantity</label>
                            <input
                                type="number"
                                step="0.01"
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label>Amount (₹)</label>
                            <input
                                type="number"
                                step="0.01"
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                value={newItem.amount}
                                onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label>Date</label>
                            <input
                                type="date"
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                value={newItem.date}
                                onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                                required
                            />
                        </div>
                        <button type="submit" style={{ padding: '0.5rem 1rem', background: '#FF4500', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
                            Record Sale
                        </button>
                    </form>
                    <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <AlertCircle size={16} />
                        {newItem.item_name === 'Sheet Bundle'
                            ? 'Note: 1 Packet Sale will deduct 1.2 kg PP Dana.'
                            : 'Note: 1 Kg Spiral Sale will deduct 1 kg PVC Dana.'}
                    </p>
                </motion.div>

                {/* Manual Stock Entry */}
                <AddStockForm onSuccess={fetchData} inventory={inventory} />
            </div>
        </div>
    );
};

const AddStockForm = ({ onSuccess, inventory }) => {
    const [stockItem, setStockItem] = useState({ item_name: 'PP dana', quantity: '' });

    const handleAddStock = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/inventory/add', stockItem);
            alert('Stock Added Successfully!');
            setStockItem({ ...stockItem, quantity: '' });
            onSuccess();
        } catch (error) {
            console.error("Error adding stock:", error);
            alert('Error adding stock');
        }
    };

    return (
        <motion.div className="glass-panel" style={{ padding: '2rem' }} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Package /> Add Stock (Manual)</h3>
            <form onSubmit={handleAddStock} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                <div>
                    <label>Item Name</label>
                    <select
                        style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                        value={stockItem.item_name}
                        onChange={(e) => setStockItem({ ...stockItem, item_name: e.target.value })}
                    >
                        {inventory.map(i => <option key={i.id} value={i.name}>{i.name}</option>)}
                    </select>
                </div>
                <div>
                    <label>Quantity to Add</label>
                    <input
                        type="number"
                        step="0.01"
                        style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                        value={stockItem.quantity}
                        onChange={(e) => setStockItem({ ...stockItem, quantity: e.target.value })}
                        required
                    />
                </div>
                <button type="submit" style={{ padding: '0.5rem 1rem', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
                    Add Stock
                </button>
            </form>
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
                Use this to manually increase stock for purchases or adjustments.
            </p>
        </motion.div>
    );
};

export default StockDashboard;
