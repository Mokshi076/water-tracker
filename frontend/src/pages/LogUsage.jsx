import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { addUsage } from '../utils/api';
import './LogUsage.css';

const CATEGORIES = [
  { id: 'drinking',  label: 'Drinking',        icon: '💧', avg: 3,   tip: 'Recommended: 2-3L per person daily' },
  { id: 'cooking',   label: 'Cooking',          icon: '🍳', avg: 15,  tip: 'Average: 10-20L per meal prep' },
  { id: 'bathing',   label: 'Bathing/Shower',   icon: '🚿', avg: 60,  tip: 'Shower: ~8L/min. Bath: ~150L' },
  { id: 'laundry',   label: 'Laundry',          icon: '👕', avg: 70,  tip: 'Front-loader: 50-70L per cycle' },
  { id: 'garden',    label: 'Garden/Plants',    icon: '🌿', avg: 30,  tip: 'Varies by plant type & weather' },
  { id: 'toilet',    label: 'Toilet',           icon: '🚽', avg: 9,   tip: 'Dual flush: 3-6L per flush' },
  { id: 'other',     label: 'Other',            icon: '◎',  avg: 10,  tip: 'Car wash, cleaning, etc.' },
];

const QUICK_AMOUNTS = [5, 10, 25, 50, 100, 150];

const todayStr = () => new Date().toISOString().split('T')[0];

export default function LogUsage() {
  const [form, setForm] = useState({
    date: todayStr(),
    category: '',
    amount: '',
    note: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const selectedCat = CATEGORIES.find(c => c.id === form.category);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) { toast.error('Please enter a valid amount'); return; }

    setSubmitting(true);
    try {
      await addUsage({ ...form, amount: amt });
      toast.success('Usage logged successfully! 💧');
      setSuccess(true);
      setTimeout(() => {
        setForm({ date: todayStr(), category: '', amount: '', note: '' });
        setSuccess(false);
      }, 1500);
    } catch {
      toast.error('Failed to log usage. Is the backend running on port 5001?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="log-page page">
      <h1 className="page-title">Log Water Usage</h1>
      <p className="page-subtitle">Record your household water consumption</p>

      <div className="log-layout">
        {/* Form */}
        <div className="glass log-form-card">
          <form onSubmit={handleSubmit} className="log-form">

            <div className="form-group">
              <label>Category *</label>
              <div className="category-grid">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`cat-btn ${form.category === cat.id ? 'selected' : ''}`}
                    onClick={() => setForm(f => ({ ...f, category: cat.id, amount: f.amount || cat.avg.toString() }))}
                  >
                    <span className="cat-icon">{cat.icon}</span>
                    <span className="cat-label">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedCat && (
              <div className="cat-tip">
                <span>💡</span> {selectedCat.tip}
              </div>
            )}

            <div className="form-group">
              <label>Amount (Litres) *</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                placeholder="Enter litres used"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              />
              <div className="quick-amounts">
                {QUICK_AMOUNTS.map(q => (
                  <button key={q} type="button" className="quick-btn"
                    onClick={() => setForm(f => ({ ...f, amount: q.toString() }))}>
                    {q}L
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Date *</label>
              <input
                type="date"
                value={form.date}
                max={todayStr()}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label>Note (optional)</label>
              <textarea
                placeholder="Any additional context..."
                value={form.note}
                onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                rows={3}
                style={{ resize: 'vertical' }}
              />
            </div>

            <button
              type="submit"
              className={`btn-primary submit-btn ${success ? 'success' : ''}`}
              disabled={submitting}
            >
              {submitting ? '⏳ Logging...' : success ? '✅ Logged!' : '💧 Log Usage'}
            </button>
          </form>
        </div>

        {/* Info panel */}
        <div className="log-info">
          <div className="glass info-card">
            <h3>Average Daily Usage</h3>
            <p className="info-desc">Typical household consumption per person</p>
            <div className="avg-list">
              {CATEGORIES.map(cat => (
                <div key={cat.id} className="avg-item">
                  <span>{cat.icon} {cat.label}</span>
                  <span className="avg-val">~{cat.avg}L</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass info-card info-card--accent">
            <div className="info-icon">🎯</div>
            <h3>Daily Goal</h3>
            <p>The average Indian household uses <strong>200L per person per day</strong>. Can you do better?</p>
          </div>
        </div>
      </div>
    </div>
  );
}
