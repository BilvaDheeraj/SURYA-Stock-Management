import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ManufacturingDashboard from './pages/ManufacturingDashboard';
import StockSales from './pages/StockSales';
import StockAdd from './pages/StockAdd';
import JobWorkManagement from './pages/JobWorkManagement';
import JobWorkHistory from './pages/JobWorkHistory';
import Sidebar from './components/Sidebar';
import './index.css';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div style={{ display: 'flex' }}>
      {/* Conditional Sidebar */}
      {location.pathname !== '/' && (
        <Sidebar isOpen={isSidebarOpen} toggle={toggleSidebar} />
      )}

      <div style={{
        marginLeft: location.pathname === '/' ? '0px' : (isSidebarOpen ? '250px' : '80px'),
        width: '100%',
        minHeight: '100vh',
        background: location.pathname === '/' ? 'transparent' : 'linear-gradient(135deg, #FFF8E1 0%, #FFFFFF 100%)',
        transition: 'margin-left 0.3s ease-in-out'
      }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Stock Routes */}
          <Route path="/stock" element={<Navigate to="/stock/sales" replace />} />
          <Route path="/stock/sales" element={<StockSales />} />
          <Route path="/stock/add" element={<StockAdd />} />

          {/* Job Work Routes */}
          <Route path="/jobwork" element={<Navigate to="/jobwork/management" replace />} />
          <Route path="/jobwork/management" element={<JobWorkManagement />} />
          <Route path="/jobwork/history" element={<JobWorkHistory />} />

          {/* Manufacturing */}
          <Route path="/manufacturing" element={<ManufacturingDashboard />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
