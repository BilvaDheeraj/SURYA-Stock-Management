import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Factory, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const ManufacturingDashboard = () => {
    const [history, setHistory] = useState([]);
    const [entry, setEntry] = useState({ date: new Date().toISOString().split('T')[0], dana_name: 'PP dana', quantity: '' });
    const [filters, setFilters] = useState({ startDate: '', endDate: '' });

    const API_URL = 'http://localhost:5000/api';
    const danaOptions = ['PP dana', 'PVC dana', 'HD dana', 'LD dana'];

    useEffect(() => {
        fetchHistory();
    }, [filters]);

    const fetchHistory = async () => {
        try {
            let url = `${API_URL}/manufacturing`;
            if (filters.startDate && filters.endDate) {
                url += `?startDate=${filters.startDate}&endDate=${filters.endDate}`;
            }
            const res = await axios.get(url);
            setHistory(res.data);
        } catch (error) {
            console.error("Error fetching manufacturing history:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/manufacturing`, entry);
            alert('Manufacturing Recorded & Stock Updated!');
            setEntry({ ...entry, quantity: '' });
            fetchHistory();
        } catch (error) {
            console.error("Error recording manufacturing:", error);
            alert('Error recording entry');
        }
    };

    const totalManufactured = history.reduce((acc, curr) => acc + (curr.quantity || 0), 0);

    // Process data for chart
    const chartData = history.map(item => ({
        name: new Date(item.date).toLocaleDateString(),
        quantity: item.quantity,
        type: item.dana_name
    })).reverse(); // Assuming history API returns generally newest first

    return (
        <div style={{ padding: '2rem', maxWidth: '1600px', margin: '0 auto' }}>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}
            >
                <div style={{ background: '#FF8C00', padding: '10px', borderRadius: '12px', color: 'white' }}>
                    <Factory size={32} />
                </div>
                <h1 style={{ fontSize: '2.5rem', margin: 0 }}>Manufacturing Dashboard</h1>
            </motion.div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* Entry Form */}
                <Card initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Record Production</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#666' }}>Date</label>
                            <input
                                type="date"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontFamily: 'Manrope' }}
                                value={entry.date}
                                onChange={(e) => setEntry({ ...entry, date: e.target.value })}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#666' }}>Dana Type</label>
                            <select
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontFamily: 'Manrope' }}
                                value={entry.dana_name}
                                onChange={(e) => setEntry({ ...entry, dana_name: e.target.value })}
                            >
                                {danaOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                        </div>

                        <Input
                            label="Quantity (kg)"
                            type="number"
                            step="0.01"
                            value={entry.quantity}
                            onChange={(e) => setEntry({ ...entry, quantity: e.target.value })}
                            required
                        />

                        <Button type="submit" style={{ width: '100%', justifyContent: 'center' }}>
                            Update Stock
                        </Button>
                    </form>
                </Card>

                {/* Analytics & History */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Stats & Filter */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                        <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <Calendar size={20} color="#666" />
                                <input type="date" onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }} />
                                <span>to</span>
                                <input type="date" onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }} />
                            </div>
                        </Card>
                        <Card style={{ background: 'linear-gradient(135deg, #FF8C00 0%, #FF4500 100%)', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ opacity: 0.9, fontSize: '0.9rem' }}>Total Produced</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{totalManufactured.toFixed(2)} <span style={{ fontSize: '1rem' }}>kg</span></div>
                        </Card>
                    </div>

                    {/* Chart */}
                    <Card style={{ height: '400px' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Production Trends</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorQty" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FF8C00" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#FF8C00" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#999' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#999' }} />
                                <Tooltip
                                    contentStyle={{ background: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Area type="monotone" dataKey="quantity" stroke="#FF8C00" fillOpacity={1} fill="url(#colorQty)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Card>

                    {/* Table */}
                    <Card>
                        <h3>Recent History</h3>
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                                <thead style={{ position: 'sticky', top: 0, background: 'white' }}>
                                    <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left', color: '#888' }}>
                                        <th style={{ padding: '1rem' }}>Date</th>
                                        <th style={{ padding: '1rem' }}>Item</th>
                                        <th style={{ padding: '1rem' }}>Quantity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.map(row => (
                                        <motion.tr
                                            key={row.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            style={{ borderBottom: '1px solid #f9f9f9' }}
                                        >
                                            <td style={{ padding: '1rem' }}>{new Date(row.date).toLocaleDateString()}</td>
                                            <td style={{ padding: '1rem' }}><span style={{ background: '#FFF3E0', color: '#FF8C00', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>{row.dana_name}</span></td>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>{row.quantity} kg</td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ManufacturingDashboard;
