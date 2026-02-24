import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Package, Plus } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const StockAdd = () => {
    const [inventory, setInventory] = useState([]);
    const [stockItem, setStockItem] = useState({ item_name: 'PP dana', quantity: '' });

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/inventory');
            setInventory(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddStock = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/inventory/add', stockItem);
            alert('Stock Added Successfully!');
            setStockItem({ ...stockItem, quantity: '' });
            fetchInventory();
        } catch (error) {
            console.error("Error adding stock:", error);
            alert('Error adding stock');
        }
    };

    return (
        <div className="container">
            <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#1a1a2e', marginBottom: '2rem' }}
            >
                <div style={{ background: '#28a745', padding: '10px', borderRadius: '12px', display: 'flex' }}>
                    <Plus color="white" size={28} />
                </div>
                Add Stock
            </motion.h1>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                style={{ maxWidth: '600px', margin: '0 auto' }}
            >
                <Card style={{ padding: '2.5rem' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(40, 167, 69, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                            <Package color="#28a745" size={30} />
                        </div>
                        <h2 style={{ color: '#2d3436' }}>Manual Stock Entry</h2>
                        <p style={{ color: '#888' }}>Increase stock quantity manually for purchases.</p>
                    </div>

                    <form onSubmit={handleAddStock} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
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
                                    value={stockItem.item_name}
                                    onChange={(e) => setStockItem({ ...stockItem, item_name: e.target.value })}
                                >
                                    {inventory.map(i => <option key={i.id} value={i.name}>{i.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <Input
                            label="Quantity to Add"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={stockItem.quantity}
                            onChange={(e) => setStockItem({ ...stockItem, quantity: e.target.value })}
                            required
                        />

                        <Button variant="primary" type="submit" style={{ marginTop: '1rem', background: '#28a745', borderColor: '#28a745' }}>
                            Update Stock
                        </Button>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
};

export default StockAdd;
