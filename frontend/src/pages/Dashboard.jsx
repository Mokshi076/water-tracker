import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { getStats } from '../utils/api';
import StatCard from '../components/StatCard';
import './Dashboard.css';

const WaterGlobe = lazy(() => import('../components/WaterGlobe'));
const API = axios.create({
  baseURL: 'http://localhost:5001'
});

const BASE_URL = "http://localhost:5001";
axios.get(`${BASE_URL}/api/stats`)

const CATEGORY_COLORS = {
  bathing: '#00c8ff', laundry: '#00e5c8', kitchen: '#0080ff',
  cooking: '#0060dd', garden: '#00aa88', toilet: '#4040ff',
  drinking: '#88ddff', other: '#446688'
};

const CATEGORY_ICONS = {
  bathing: '🚿', laundry: '👕', cooking: '🍳', garden: '🌿',
  toilet: '🚽', drinking: '💧', other: '◎'
};

const DEFAULT_STATS = {
  today: 0, yesterday: 0, avg7: 0, avg30: 0,
  goal: 200, goalStatus: 'under', savingsPotential: 0,
  dailyTrend: [], categoryBreakdown: [], totalEntries: 0
};

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(10,30,53,0.95)',
        border: '1px solid rgba(0,200,255,0.2)',
        borderRadius: 12, padding: '12px 16px'
      }}>
        <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginBottom: 4 }}>{label}</p>
        <p style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>
          {payload[0].value}L
        </p>
      </div>
    );
  }
  return null;
}

export default function Dashboard() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getStats()
      .then(r => {
        if (r && r.data && r.data.data) {
          setStats({ ...DEFAULT_STATS, ...r.data.data });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load stats:', err);
        setError('Could not connect to the backend. Make sure the server is running on port 5001.');
        setLoading(false);
      });
  }, []);

  const today = stats.today || 0;
  const goal = stats.goal || 200;
  const yesterday = stats.yesterday || 0;
  const usagePercent = goal > 0 ? today / goal : 0;
  const trend = today - yesterday;

  const pieData = (stats.categoryBreakdown || []).slice(0, 6).map(c => ({
    name: c.category.charAt(0).toUpperCase() + c.category.slice(1),
    value: c.total,
    color: CATEGORY_COLORS[c.category] || '#446688'
  }));

  const chartData = (stats.dailyTrend || []).slice(-14).map(d => ({
    date: new Date(d.date + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    total: d.total
  }));

  if (loading) return (
    <div className="dashboard-loading">
      <div className="loading-drop">💧</div>
      <p>Loading your water data…</p>
    </div>
  );

  if (error) return (
    <div className="dashboard-loading">
      <div style={{ fontSize: '3rem' }}>⚠️</div>
      <p style={{ color: 'var(--warn)', maxWidth: 400, textAlign: 'center' }}>{error}</p>
      <button className="btn-primary" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  return (
    <div className="dashboard page">
      {/* Hero */}
      <div className="dashboard-hero">
        <div className="hero-text">
          <h1 className="page-title">Water Dashboard</h1>
          <p className="page-subtitle">Monitor your household usage &amp; conserve every drop</p>

          <div className="goal-bar-wrap">
            <div className="goal-bar-header">
              <span>Today's Usage</span>
              <span className={usagePercent > 1 ? 'over' : 'good'}>
                {today}L / {goal}L goal
              </span>
            </div>
            <div className="goal-bar">
              <div className="goal-bar-fill" style={{
                width: `${Math.min(usagePercent * 100, 100)}%`,
                background: usagePercent > 1
                  ? 'linear-gradient(90deg, #ff4444, #ff8800)'
                  : usagePercent > 0.8
                  ? 'linear-gradient(90deg, #ff8800, #ffcc00)'
                  : 'linear-gradient(90deg, #00c8ff, #00e5c8)'
              }} />
            </div>
            <p className="goal-status">
              {usagePercent > 1
                ? `⚠️ ${Math.round(today - goal)}L over your daily goal`
                : `✅ ${Math.round(goal - today)}L remaining in your daily goal`}
            </p>
          </div>

          <div className="hero-cta">
            <Link to="/log" className="btn-primary">+ Log Usage</Link>
            <Link to="/tips" className="btn-ghost">💡 Get Tips</Link>
          </div>
        </div>

        <div className="hero-globe">
          <Suspense fallback={<div className="globe-fallback">🌊</div>}>
            <WaterGlobe usagePercent={usagePercent} size="380px" />
          </Suspense>
          <div className="globe-label">
            <span className="globe-percent" style={{ color: usagePercent > 1 ? 'var(--warn)' : 'var(--accent)' }}>
              {Math.round(usagePercent * 100)}%
            </span>
            <span>of daily goal</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard title="Today" value={today} unit="L" icon="💧" trend={trend} color="blue" delay={100} />
        <StatCard title="7-Day Avg" value={stats.avg7 || 0} unit="L/day" icon="📊" color="teal" delay={200} />
        <StatCard title="30-Day Avg" value={stats.avg30 || 0} unit="L/day" icon="📅" color="blue" delay={300} />
        <StatCard title="Potential Savings" value={stats.savingsPotential || 0} unit="L/day" icon="✦" color="green" delay={400} />
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="glass chart-card">
          <h3 className="chart-title">14-Day Usage Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00c8ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00c8ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,200,255,0.07)" />
              <XAxis dataKey="date" tick={{ fill: '#7ab3d4', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#7ab3d4', fontSize: 11 }} axisLine={false} tickLine={false} unit="L" />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone" dataKey="total" stroke="#00c8ff" strokeWidth={2.5}
                fill="url(#areaGrad)" dot={{ fill: '#00c8ff', r: 3 }}
                activeDot={{ r: 6, fill: '#00e5c8' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass chart-card chart-card--sm">
          <h3 className="chart-title">Usage by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [`${v}L`, '']}
                  contentStyle={{ background: 'rgba(10,30,53,0.95)', border: '1px solid rgba(0,200,255,0.2)', borderRadius: 12 }}
                  labelStyle={{ display: 'none' }}
                />
                <Legend
                  iconType="circle" iconSize={8}
                  formatter={(v) => <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
              No data yet — log some usage!
            </div>
          )}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="glass breakdown-card">
        <h3 className="chart-title">Category Breakdown (Last 30 Days)</h3>
        {(stats.categoryBreakdown || []).length === 0 ? (
          <p style={{ color: 'var(--muted)', padding: '20px 0' }}>No data yet.</p>
        ) : (
          <div className="breakdown-grid">
            {(stats.categoryBreakdown || []).map((cat, i) => {
              const avg30 = stats.avg30 || 1;
              const pct = avg30 > 0 ? (cat.total / (avg30 * 30)) * 100 : 0;
              return (
                <div key={cat.category} className="breakdown-item" style={{ animationDelay: `${i * 80}ms` }}>
                  <div className="breakdown-icon">{CATEGORY_ICONS[cat.category] || '◎'}</div>
                  <div className="breakdown-info">
                    <div className="breakdown-name">
                      {cat.category.charAt(0).toUpperCase() + cat.category.slice(1)}
                    </div>
                    <div className="breakdown-bar-wrap">
                      <div
                        className="breakdown-bar"
                        style={{
                          width: `${Math.min(pct, 100)}%`,
                          background: CATEGORY_COLORS[cat.category] || 'var(--accent)'
                        }}
                      />
                    </div>
                  </div>
                  <span className="breakdown-val">{cat.total}L</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
