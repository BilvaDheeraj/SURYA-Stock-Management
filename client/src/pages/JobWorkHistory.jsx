import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Truck, ArrowDownLeft, ArrowUpRight, DollarSign, Calculator, CheckCircle, Search, Filter } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const JobWorkHistory = () => {
    const [analytics, setAnalytics] = useState({ totalInwardQty: 0, totalOutwardQty: 0, balanceScrap: 0, pendingAmount: 0 });
    const [inwardHistory, setInwardHistory] = useState([]);
    const [outwardHistory, setOutwardHistory] = useState([]);
    const [filters, setFilters] = useState({ startDate: '', endDate: '' });
    const [loading, setLoading] = useState(true);

    const API_URL = 'http://localhost:5000/api';

    useEffect(() => {
        fetchData();
    }, [filters]);

    const fetchData = async () => {
        try {
            const anaRes = await axios.get(`${API_URL}/analytics/jobwork`);
            setAnalytics(anaRes.data);

            let query = '';
            if (filters.startDate && filters.endDate) {
                query = `?startDate=${filters.startDate}&endDate=${filters.endDate}`;
            }

            const inwardRes = await axios.get(`${API_URL}/jobwork/inward${query}`);
            const outwardRes = await axios.get(`${API_URL}/jobwork/outward${query}`);

            setInwardHistory(inwardRes.data);
            setOutwardHistory(outwardRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }
    };

    const markAsPaid = async (id) => {
        try {
            await axios.put(`${API_URL}/jobwork/outward/${id}/pay`);
            fetchData();
        } catch (error) {
            console.error("Error marking as paid:", error);
        }
    };

    return (
        <div className="container" style={{ paddingBottom: '5rem' }}>
            <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#1a1a2e', marginBottom: '2rem' }}
            >
                <div style={{ background: '#FF8C00', padding: '10px', borderRadius: '12px', display: 'flex' }}>
                    <Truck color="white" size={28} />
                </div>
                Job Work History
            </motion.h1>

            {/* Analytics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <AnalyticsCard icon={<ArrowDownLeft size={24} />} color="#00cc66" title="Total Inward" value={`${analytics.totalInwardQty.toFixed(2)} Kg`} />
                <AnalyticsCard icon={<ArrowUpRight size={24} />} color="#FF4500" title="Total Outward" value={`${analytics.totalOutwardQty.toFixed(2)} Kg`} />
                <AnalyticsCard icon={<Calculator size={24} />} color="#FFD700" title="Balance Scrap" value={`${analytics.balanceScrap.toFixed(2)} Kg`} />
                <AnalyticsCard icon={<DollarSign size={24} />} color="#FF8C00" title="Pending Amount" value={`₹ ${analytics.pendingAmount.toFixed(2)}`} highlight />
            </div>

            {/* History Tables */}
            <Card style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '2rem', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <h2 style={{ fontSize: '1.5rem', color: '#2d3436' }}>Transaction History</h2>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ width: '150px' }}>
                            <Input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                label="Start Date"
                            />
                        </div>
                        <span style={{ color: '#aaa' }}>to</span>
                        <div style={{ width: '150px' }}>
                            <Input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                label="End Date"
                            />
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', background: '#fafafa' }}>
                    <div style={{ padding: '2rem', borderRight: '1px solid rgba(0,0,0,0.05)' }}>
                        <DataTable
                            title="Inward Records (Material In)"
                            color="#00cc66"
                            data={inwardHistory}
                            columns={['Date', 'Bill No', 'Grade', 'Qty']}
                        />
                    </div>
                    <div style={{ padding: '2rem' }}>
                        <DataTable
                            title="Outward Records (Supply)"
                            color="#FF4500"
                            data={outwardHistory}
                            columns={['Date', 'Bill No', 'Grade', 'Qty', 'Amount', 'Status']}
                            isOutward
                            onMarkPaid={markAsPaid}
                        />
                    </div>
                </div>
            </Card>
        </div>
    );
};

const DataTable = ({ title, color, data, columns, isOutward, onMarkPaid }) => {
    const [filters, setFilters] = useState({});

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value.toLowerCase() }));
    };

    const filteredData = data.filter(item => {
        return Object.keys(filters).every(key => {
            if (!filters[key]) return true;
            return String(item[key] || '').toLowerCase().includes(filters[key]);
        });
    });

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#2d3436' }}>{title}</h3>
            </div>

            <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', fontSize: '0.9rem' }}>
                    <thead>
                        <tr>
                            {columns.map(col => <th key={col} style={{ padding: '0.5rem', textAlign: 'left', color: '#888', fontWeight: 500, borderBottom: '1px solid #eee' }}>{col}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((item, index) => (
                            <motion.tr
                                key={item.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                style={{ background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                            >
                                <td style={{ padding: '1rem', borderRadius: '8px 0 0 8px' }}>{new Date(item.date).toLocaleDateString()}</td>
                                <td style={{ padding: '1rem' }}>{item.bill_no || '-'}</td>
                                <td style={{ padding: '1rem' }}><span style={{ background: '#f0f2f5', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>{item.grade}</span></td>
                                <td style={{ padding: '1rem', fontWeight: 600 }}>{item.quantity}</td>
                                {isOutward && (
                                    <>
                                        <td style={{ padding: '1rem' }}>₹{item.amount?.toFixed(0)}</td>
                                        <td style={{ padding: '1rem', borderRadius: '0 8px 8px 0' }}>
                                            {item.payment_status === 'paid' ? (
                                                <span style={{ color: '#00cc66', background: 'rgba(0, 204, 102, 0.1)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                                                    <CheckCircle size={12} /> Paid
                                                </span>
                                            ) : (
                                                <Button
                                                    onClick={() => onMarkPaid(item.id)}
                                                    variant="ghost"
                                                    style={{ fontSize: '0.7rem', height: '28px', padding: '0 10px', color: '#FF4500', borderColor: '#FF4500' }}
                                                >
                                                    Mark Paid
                                                </Button>
                                            )}
                                        </td>
                                    </>
                                )}
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
                {filteredData.length === 0 && <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>No records found</p>}
            </div>
        </div>
    );
};

const AnalyticsCard = ({ icon, color, title, value, highlight }) => (
    <Card hoverEffect style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', border: highlight ? `1px solid ${color}` : 'none' }}>
        <div style={{
            background: `${color}20`,
            width: '50px', height: '50px',
            borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: color
        }}>
            {icon}
        </div>
        <div>
            <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{title}</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2d3436' }}>{value}</h3>
        </div>
    </Card>
);

export default JobWorkHistory;
