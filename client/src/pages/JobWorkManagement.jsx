import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Truck, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const JobWorkManagement = () => {
    const [inward, setInward] = useState({ date: new Date().toISOString().split('T')[0], grade: '', quantity: '', bill_no: '' });
    const [outward, setOutward] = useState({ date: new Date().toISOString().split('T')[0], grade: '', quantity: '', payment_status: 'unpaid', bill_no: '' });

    const API_URL = 'http://localhost:5000/api';

    const handleInwardSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/jobwork/inward`, inward);
            alert('Inward Entry Recorded!');
            setInward({ ...inward, grade: '', quantity: '', bill_no: '' });
        } catch (error) {
            console.error("Error recording inward:", error);
            alert('Error recording entry');
        }
    };

    const handleOutwardSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/jobwork/outward`, outward);
            alert('Outward Entry Recorded!');
            setOutward({ ...outward, grade: '', quantity: '', payment_status: 'unpaid', bill_no: '' });
        } catch (error) {
            console.error("Error recording outward:", error);
            alert('Error recording entry');
        }
    };

    return (
        <div className="container">
            <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#1a1a2e', marginBottom: '2rem' }}
            >
                <div style={{ background: '#FF8C00', padding: '10px', borderRadius: '12px', display: 'flex' }}>
                    <Truck color="white" size={28} />
                </div>
                Job Work Management
            </motion.h1>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ fontSize: '1.1rem', color: '#666', marginBottom: '2rem', maxWidth: '800px' }}
            >
                Manage inward raw material flow and outward processed goods for job work.
            </motion.p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                <JobForm
                    title="Record Inward (Material In)"
                    icon={<ArrowDownLeft size={20} />}
                    color="#00cc66"
                    data={inward}
                    setData={setInward}
                    onSubmit={handleInwardSubmit}
                    type="inward"
                />
                <JobForm
                    title="Record Outward (Supply)"
                    icon={<ArrowUpRight size={20} />}
                    color="#FF4500"
                    data={outward}
                    setData={setOutward}
                    onSubmit={handleOutwardSubmit}
                    type="outward"
                />
            </div>
        </div>
    );
};

const JobForm = ({ title, icon, color, data, setData, onSubmit, type }) => (
    <Card hoverEffect style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem', borderBottom: `2px solid ${color}20`, paddingBottom: '1rem' }}>
            <div style={{ background: `${color}20`, padding: '8px', borderRadius: '8px', color: color }}>
                {icon}
            </div>
            <h3 style={{ fontSize: '1.25rem', color: '#2d3436', fontWeight: 600 }}>{title}</h3>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <Input
                label="Date"
                type="date"
                value={data.date}
                onChange={e => setData({ ...data, date: e.target.value })}
                required
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input
                    label="Bill No"
                    placeholder="e.g. 1992"
                    value={data.bill_no}
                    onChange={e => setData({ ...data, bill_no: e.target.value })}
                />
                <Input
                    label="Grade"
                    placeholder="e.g. PP"
                    value={data.grade}
                    onChange={e => setData({ ...data, grade: e.target.value })}
                    required
                />
            </div>

            <Input
                label="Quantity (Kg)"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={data.quantity}
                onChange={e => setData({ ...data, quantity: e.target.value })}
                required
            />

            {type === 'outward' && (
                <div style={{ padding: '1rem', background: '#fff8f0', borderRadius: '8px', border: '1px solid #ffeebb', color: '#d35400', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                    <span>Estimated Amount:</span>
                    <span>₹ {(parseFloat(data.quantity || 0) * 17.7).toFixed(2)}</span>
                </div>
            )}

            <Button
                variant={type === 'inward' ? 'primary' : 'secondary'}
                type="submit"
                style={{ marginTop: '1rem' }}
            >
                {type === 'inward' ? 'Record Inward Entry' : 'Record Outward Supply'}
            </Button>
        </form>
    </Card>
);

export default JobWorkManagement;
