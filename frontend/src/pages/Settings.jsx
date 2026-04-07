import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getHousehold, updateHousehold } from '../utils/api';
import './Settings.css';

const DEFAULT_HOUSEHOLD = { name: 'My Household', members: 4, goal: 200 };

export default function Settings() {
  const [form, setForm] = useState(DEFAULT_HOUSEHOLD);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getHousehold()
      .then(r => {
        if (r && r.data && r.data.data) {
          setForm({ ...DEFAULT_HOUSEHOLD, ...r.data.data });
        }
        setLoaded(true);
      })
      .catch(() => {
        toast.error('Could not load settings. Using defaults.');
        setLoaded(true);
      });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateHousehold(form);
      toast.success('Settings saved! 🏠');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const members = Math.max(1, form.members || 1);
  const goal = Math.max(1, form.goal || 200);
  const perPerson = Math.round(goal / members);

  return (
    <div className="settings-page page">
      <h1 className="page-title">Settings</h1>
      <p className="page-subtitle">Configure your household and conservation goals</p>

      <div className="settings-layout">
        {/* Household form */}
        <div className="glass settings-card">
          <h3 className="settings-section-title">🏠 Household Profile</h3>
          <form onSubmit={handleSave} className="settings-form">
            <div className="form-group">
              <label>Household Name</label>
              <input
                type="text"
                value={form.name || ''}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="My Household"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Number of Members</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={form.members || 1}
                  onChange={e => setForm(f => ({ ...f, members: parseInt(e.target.value) || 1 }))}
                />
              </div>
              <div className="form-group">
                <label>Daily Goal (Litres)</label>
                <input
                  type="number"
                  min="50"
                  max="2000"
                  value={form.goal || 200}
                  onChange={e => setForm(f => ({ ...f, goal: parseInt(e.target.value) || 200 }))}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Adjust Daily Goal: {goal}L total / {perPerson}L per person</label>
              <input
                type="range"
                min="50"
                max="1000"
                step="10"
                value={goal}
                onChange={e => setForm(f => ({ ...f, goal: parseInt(e.target.value) }))}
                className="goal-slider"
              />
              <div className="slider-labels">
                <span>50L</span>
                <span>500L</span>
                <span>1000L</span>
              </div>
            </div>

            <button type="submit" className="btn-primary save-btn" disabled={saving || !loaded}>
              {saving ? '⏳ Saving...' : '💾 Save Settings'}
            </button>
          </form>
        </div>

        {/* Right column */}
        <div className="settings-info">
          <div className="glass info-preview">
            <h3 className="settings-section-title">📊 Goal Preview</h3>
            <div className="preview-stats">
              <div className="preview-stat">
                <span className="prev-val">{goal}</span>
                <span className="prev-label">Total L/day</span>
              </div>
              <div className="preview-stat">
                <span className="prev-val">{perPerson}</span>
                <span className="prev-label">L/person</span>
              </div>
              <div className="preview-stat">
                <span className="prev-val">{members}</span>
                <span className="prev-label">Members</span>
              </div>
            </div>

            <div className="goal-comparison">
              <h4>How does your goal compare?</h4>
              {[
                { label: 'Excellent Conservation', val: 80, color: '#00e5a0' },
                { label: 'WHO Minimum', val: 100, color: '#00c8ff' },
                { label: 'Average India Urban', val: 200, color: '#ffcc00' },
                { label: 'Average Global', val: 300, color: '#ff8800' },
                { label: 'Your Goal', val: perPerson, color: '#00e5c8', isYou: true },
              ].map(item => (
                <div key={item.label} className={`cmp-item ${item.isYou ? 'cmp-you' : ''}`}>
                  <span className="cmp-label">{item.label}</span>
                  <div className="cmp-bar-wrap">
                    <div className="cmp-bar" style={{ width: `${Math.min((item.val / 350) * 100, 100)}%`, background: item.color }} />
                  </div>
                  <span className="cmp-val" style={{ color: item.color }}>{item.val}L</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass info-preview">
            <h3 className="settings-section-title">ℹ️ About AquaTrack</h3>
            <div className="about-text">
              <p>AquaTrack helps households monitor and reduce their water usage. Every litre saved contributes to a more sustainable future.</p>
              <div className="about-badges">
                <span className="badge">v1.0.0</span>
                <span className="badge">React + Express</span>
                <span className="badge">Three.js 3D</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
