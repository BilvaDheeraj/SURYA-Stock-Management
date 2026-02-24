import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, ArrowDownLeft, ArrowUpRight, DollarSign, Calculator, CheckCircle, Search, Filter } from 'lucide-react';

const JobWorkDashboard = () => {
    const [analytics, setAnalytics] = useState({ totalInwardQty: 0, totalOutwardQty: 0, balanceScrap: 0, pendingAmount: 0 });
    const [inward, setInward] = useState({ date: new Date().toISOString().split('T')[0], grade: '', quantity: '', bill_no: '' });
    const [outward, setOutward] = useState({ date: new Date().toISOString().split('T')[0], grade: '', quantity: '', payment_status: 'unpaid', bill_no: '' });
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

    const handleInwardSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/jobwork/inward`, inward);
            alert('Inward Entry Recorded!');
            setInward({ ...inward, grade: '', quantity: '', bill_no: '' });
            fetchData();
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
            fetchData();
        } catch (error) {
            console.error("Error recording outward:", error);
            alert('Error recording entry');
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
                style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
            >
                <Truck /> Job Work Management
            </motion.h1>

            {/* Analytics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <AnalyticsCard icon={<ArrowDownLeft size={32} />} color="#00cc66" title="Total Inward Qty" value={analytics.totalInwardQty.toFixed(2)} />
                <AnalyticsCard icon={<ArrowUpRight size={32} />} color="#ff4500" title="Total Outward Qty" value={analytics.totalOutwardQty.toFixed(2)} />
                <AnalyticsCard icon={<Calculator size={32} />} color="#ffcc00" title="Balance Scrap" value={analytics.balanceScrap.toFixed(2)} />
                <AnalyticsCard icon={<DollarSign size={32} />} color="#ff4500" title="Pending Amount" value={`₹ ${analytics.pendingAmount.toFixed(2)}`} border />
            </div>

            {/* Forms */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                <JobForm
                    title="Record Inward (Material In)"
                    icon={<ArrowDownLeft />}
                    color="#00cc66"
                    data={inward}
                    setData={setInward}
                    onSubmit={handleInwardSubmit}
                    type="inward"
                />
                <JobForm
                    title="Record Outward (Supply)"
                    icon={<ArrowUpRight />}
                    color="#ff4500"
                    data={outward}
                    setData={setOutward}
                    onSubmit={handleOutwardSubmit}
                    type="outward"
                />
            </div>

            {/* History Tables */}
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ margin: 0 }}>Transaction History</h2>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <Filter size={20} color="#666" />
                        <input type="date" onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                        <span>to</span>
                        <input type="date" onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    <DataTable
                        title="Inward Records"
                        color="#00cc66"
                        data={inwardHistory}
                        columns={['S.No', 'Date', 'Bill No', 'Grade', 'Quantity']}
                    />
                    <DataTable
                        title="Outward Records"
                        color="#ff4500"
                        data={outwardHistory}
                        columns={['S.No', 'Date', 'Bill No', 'Grade', 'Quantity', 'Amount', 'Status']}
                        isOutward
                        onMarkPaid={markAsPaid}
                    />
                </div>
            </div>
        </div>
    );
};

const JobForm = ({ title, icon, color, data, setData, onSubmit, type }) => (
    <motion.div className="glass-panel" style={{ padding: '2rem' }} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: color }}>{icon} {title}</h3>
        <form onSubmit={onSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
                <label>Date</label>
                <input type="date" style={inputStyle} value={data.date} onChange={e => setData({ ...data, date: e.target.value })} required />
            </div>
            <div>
                <label>Bill No</label>
                <input type="text" placeholder="Bill No" style={inputStyle} value={data.bill_no} onChange={e => setData({ ...data, bill_no: e.target.value })} />
            </div>
            <div>
                <label>Grade</label>
                <input type="text" placeholder="Grade" style={inputStyle} value={data.grade} onChange={e => setData({ ...data, grade: e.target.value })} required />
            </div>
            <div>
                <label>Quantity (kg)</label>
                <input type="number" step="0.01" placeholder="Qty" style={inputStyle} value={data.quantity} onChange={e => setData({ ...data, quantity: e.target.value })} required />
            </div>
            {type === 'outward' && (
                <div style={{ display: 'flex', alignItems: 'center', color: color, fontWeight: 'bold', fontSize: '0.9rem' }}>
                    Amount: ₹ {(parseFloat(data.quantity || 0) * 17.7).toFixed(2)}
                </div>
            )}
            <button type="submit" style={{ gridColumn: '1 / -1', padding: '0.75rem', background: color, color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
                Submit
            </button>
        </form>
    </motion.div>
);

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
        <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: '8px', padding: '1rem', border: `1px solid ${color}30` }}>
            <h3 style={{ color: color, borderBottom: `2px solid ${color}`, paddingBottom: '0.5rem', marginBottom: '1rem' }}>{title}</h3>

            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead style={{ position: 'sticky', top: 0, background: 'rgba(255,255,255,0.95)', zIndex: 1 }}>
                        <tr>
                            {columns.map(col => <th key={col} style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '2px solid #ddd' }}>{col}</th>)}
                        </tr>
                        {/* Filter Row */}
                        <tr>
                            {columns.map(col => {
                                const key = col.toLowerCase().replace('.', '').replace(' ', '_');
                                if (key === 'sno' || key === 'status' || key === 'amount') return <th key={col}></th>;
                                return (
                                    <th key={col} style={{ padding: '0.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', background: 'white', borderRadius: '4px', border: '1px solid #eee' }}>
                                            <Search size={12} style={{ padding: '2px' }} color="#999" />
                                            <input
                                                type="text"
                                                placeholder={`Filter`}
                                                style={{ border: 'none', width: '100%', outline: 'none', fontSize: '0.8rem', padding: '2px' }}
                                                onChange={(e) => handleFilterChange(key === 'date' ? 'date' : key, e.target.value)}
                                            />
                                        </div>
                                    </th>
                                )
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((item, index) => (
                            <motion.tr
                                key={item.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                style={{ borderBottom: '1px solid #f0f0f0', background: index % 2 === 0 ? 'rgba(255,255,255,0.3)' : 'transparent' }}
                            >
                                <td style={{ padding: '0.5rem' }}>{index + 1}</td>
                                <td style={{ padding: '0.5rem' }}>{item.date}</td>
                                <td style={{ padding: '0.5rem' }}>{item.bill_no || '-'}</td>
                                <td style={{ padding: '0.5rem' }}>{item.grade}</td>
                                <td style={{ padding: '0.5rem', fontWeight: 'bold' }}>{item.quantity}</td>
                                {isOutward && (
                                    <>
                                        <td style={{ padding: '0.5rem' }}>₹{item.amount?.toFixed(0)}</td>
                                        <td style={{ padding: '0.5rem' }}>
                                            {item.payment_status === 'paid' ? (
                                                <span style={{ color: '#00cc66', fontWeight: 'bold', fontSize: '0.8rem' }}><CheckCircle size={12} /> Paid</span>
                                            ) : (
                                                <button onClick={() => onMarkPaid(item.id)} style={{ background: '#ff4500', color: 'white', border: 'none', borderRadius: '10px', fontSize: '0.7rem', padding: '2px 8px', cursor: 'pointer' }}>Mark Paid</button>
                                            )}
                                        </td>
                                    </>
                                )}
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
                {filteredData.length === 0 && <p style={{ textAlign: 'center', color: '#999', marginTop: '1rem' }}>No records found</p>}
            </div>
        </div>
    );
};

const AnalyticsCard = ({ icon, color, title, value, border }) => (
    <motion.div
        className="glass-panel"
        style={{ padding: '1.5rem', textAlign: 'center', border: border ? `2px solid ${color}` : 'none' }}
        whileHover={{ scale: 1.05, y: -5 }}
    >
        <div style={{ color: color, marginBottom: '0.5rem' }}>{icon}</div>
        <h3 style={{ color: border ? color : 'inherit' }}>{value}</h3>
        <p style={{ color: '#666' }}>{title}</p>
    </motion.div>
);

const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' };

export default JobWorkDashboard;
