import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getTips } from '../utils/api';
import './Tips.css';

const FILTER_CATEGORIES = ['all', 'bathroom', 'kitchen', 'garden', 'laundry'];

export default function Tips() {
  const [tips, setTips] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem('savedTips') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    getTips()
      .then(r => {
        setTips(Array.isArray(r.data.data) ? r.data.data : []);
        setLoading(false);
      })
      .catch(() => {
        toast.error('Failed to load tips. Is the backend running?');
        setLoading(false);
      });
  }, []);

  const toggleSave = (id) => {
    const next = saved.includes(id) ? saved.filter(s => s !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem('savedTips', JSON.stringify(next)); } catch {}
  };

  const filtered = activeFilter === 'all' ? tips : tips.filter(t => t.category === activeFilter);
  const totalSaving = filtered.reduce((s, t) => s + (t.saving || 0), 0);

  return (
    <div className="tips-page page">
      <h1 className="page-title">Save Water Tips</h1>
      <p className="page-subtitle">Practical ways to reduce your household water consumption</p>

      {/* Potential savings banner */}
      <div className="glass savings-banner">
        <div className="savings-icon">💡</div>
        <div className="savings-text">
          <span className="savings-heading">Potential Daily Savings</span>
          <span className="savings-amount">{totalSaving}L/day</span>
          <span className="savings-sub">if you follow all {filtered.length} tips below</span>
        </div>
        <div className="savings-visual">
          <div className="drop-counter">
            {[...Array(Math.min(filtered.length, 10))].map((_, i) => (
              <span key={i} className="drop" style={{ animationDelay: `${i * 0.15}s` }}>💧</span>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="tips-filters">
        {FILTER_CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`filter-pill ${activeFilter === cat ? 'active' : ''}`}
            onClick={() => setActiveFilter(cat)}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
          <div style={{ fontSize: '2rem', animation: 'float 1.5s ease-in-out infinite' }}>💧</div>
          <p style={{ marginTop: 12 }}>Loading tips…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
          No tips found for this category.
        </div>
      ) : (
        <div className="tips-grid">
          {filtered.map((tip, i) => (
            <div key={tip.id} className="glass tip-card" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="tip-header">
                <span className="tip-icon">{tip.icon || '💧'}</span>
                <span className={`tip-category tip-cat--${tip.category}`}>{tip.category}</span>
                <button
                  className={`save-btn ${saved.includes(tip.id) ? 'saved' : ''}`}
                  onClick={() => toggleSave(tip.id)}
                  title={saved.includes(tip.id) ? 'Remove from saved' : 'Save this tip'}
                >
                  {saved.includes(tip.id) ? '★' : '☆'}
                </button>
              </div>

              <h3 className="tip-title">{tip.title}</h3>
              <p className="tip-desc">{tip.desc}</p>

              <div className="tip-saving">
                <div className="saving-bar-wrap">
                  <div className="saving-bar" style={{ width: `${Math.min(((tip.saving || 0) / 100) * 100, 100)}%` }} />
                </div>
                <span className="saving-label">Saves ~{tip.saving || 0}L/day</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Water facts */}
      <div className="glass water-facts">
        <h3 className="chart-title">💧 Water Facts</h3>
        <div className="facts-grid">
          {[
            { stat: '4 Billion', label: 'People face severe water scarcity at least one month per year' },
            { stat: '2.2 Billion', label: 'People lack access to safely managed drinking water services' },
            { stat: '70%', label: 'of global freshwater is used in agriculture' },
            { stat: '1 in 3', label: 'People globally do not have access to safe drinking water' },
            { stat: '10 mins', label: 'Reducing shower time saves 50+ litres of water' },
            { stat: '200L', label: 'Average water used per person per day in urban India' },
          ].map((fact, i) => (
            <div key={i} className="fact-card">
              <span className="fact-stat">{fact.stat}</span>
              <p className="fact-label">{fact.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
