import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import WaveBackground from './components/WaveBackground';
import Dashboard from './pages/Dashboard';
import LogUsage from './pages/LogUsage';
import History from './pages/History';
import Tips from './pages/Tips';
import Settings from './pages/Settings';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <WaveBackground />
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/log" element={<LogUsage />} />
            <Route path="/history" element={<History />} />
            <Route path="/tips" element={<Tips />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'rgba(10,30,53,0.95)',
              color: '#e8f4fd',
              border: '1px solid rgba(0,200,255,0.2)',
              borderRadius: '12px',
              backdropFilter: 'blur(20px)',
              fontFamily: 'DM Sans, sans-serif',
            },
            success: { iconTheme: { primary: '#00e5c8', secondary: '#020b18' } },
            error: { iconTheme: { primary: '#ff6b35', secondary: '#020b18' } },
          }}
        />
      </div>
    </BrowserRouter>
  );
}
