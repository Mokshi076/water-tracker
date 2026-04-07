import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getUsage, deleteUsage } from '../utils/api';
import './History.css';

const CATEGORY_ICONS = {
  bathing: '🚿', laundry: '👕', cooking: '🍳', garden: '🌿',
  toilet: '🚽', drinking: '💧', other: '◎'
};
const CATEGORY_COLORS = {
  bathing: '#00c8ff', laundry: '#00e5c8', cooking: '#0080ff',
  garden: '#00aa88', toilet: '#4040ff', drinking: '#88ddff', other: '#446688'
};
const ALL_CATEGORIES = Object.keys(CATEGORY_ICONS);
const PER_PAGE = 15;


export default function History() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', from: '', to: '' });
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      const r = await getUsage(params);
      setEntries(Array.isArray(r.data.data) ? r.data.data : []);
    } catch {
      toast.error('Failed to load history. Is the backend running?');
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
    setPage(1);
  }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await deleteUsage(id);
      toast.success('Entry deleted');
      setEntries(prev => prev.filter(e => e.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const clearFilters = () => setFilters({ category: '', from: '', to: '' });

  // Group by date
  const grouped = entries.reduce((acc, e) => {
    if (!acc[e.date]) acc[e.date] = [];
    acc[e.date].push(e);
    return acc;
  }, {});

  const allDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  const totalPages = Math.ceil(allDates.length / PER_PAGE);
  const pagedDates = allDates.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalUsage = entries.reduce((s, e) => s + (e.amount || 0), 0);

  return (
    <div className="history-page page">
      <h1 className="page-title">Usage History</h1>
      <p className="page-subtitle">Review and manage all your water usage entries</p>

      {/* Filters */}
      <div className="glass filters-bar">
        <div className="filter-group">
          <label>Category</label>
          <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
            <option value="">All Categories</option>
            {ALL_CATEGORIES.map(c => (
              <option key={c} value={c}>
                {CATEGORY_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>From Date</label>
          <input
            type="date"
            value={filters.from}
            onChange={e => setFilters(f => ({ ...f, from: e.target.value }))}
          />
        </div>
        <div className="filter-group">
          <label>To Date</label>
          <input
            type="date"
            value={filters.to}
            onChange={e => setFilters(f => ({ ...f, to: e.target.value }))}
          />
        </div>
        <button className="btn-ghost clear-btn" onClick={clearFilters}>Clear</button>
      </div>

      {/* Summary chips */}
      <div className="history-summary">
        <div className="summary-chip">
          <span className="chip-val">{entries.length}</span>
          <span className="chip-label">Entries</span>
        </div>
        <div className="summary-chip">
          <span className="chip-val">{Math.round(totalUsage)}</span>
          <span className="chip-label">Total Litres</span>
        </div>
        <div className="summary-chip">
          <span className="chip-val">{allDates.length}</span>
          <span className="chip-label">Days Tracked</span>
        </div>
        <div className="summary-chip">
          <span className="chip-val">
            {allDates.length > 0 ? Math.round(totalUsage / allDates.length) : 0}
          </span>
          <span className="chip-label">Avg L/Day</span>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div style={{ fontSize: '2rem', animation: 'float 1.5s ease-in-out infinite' }}>💧</div>
          <p>Loading history…</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-state glass">
          <span>🔍</span>
          <p>No entries found.</p>
          <a href="/log" className="btn-primary" style={{ textDecoration: 'none', marginTop: 8 }}>Log some usage!</a>
        </div>
      ) : (
        <>
          {pagedDates.map(date => {
            const dayEntries = grouped[date] || [];
            const dayTotal = dayEntries.reduce((s, e) => s + (e.amount || 0), 0);
            let formatted = date;
            try {
              formatted = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              });
            } catch {}

            return (
              <div key={date} className="day-group fade-in-up">
                <div className="day-header">
                  <span className="day-date">{formatted}</span>
                  <span className="day-total">{Math.round(dayTotal)}L total</span>
                </div>
                <div className="glass entries-card">
                  {dayEntries.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`entry-row ${idx < dayEntries.length - 1 ? 'bordered' : ''}`}
                    >
                      <div
                        className="entry-cat"
                        style={{
                          background: `${CATEGORY_COLORS[entry.category] || '#446688'}22`,
                          border: `1px solid ${CATEGORY_COLORS[entry.category] || '#446688'}44`
                        }}
                      >
                        <span>{CATEGORY_ICONS[entry.category] || '◎'}</span>
                        <span>{entry.category ? entry.category.charAt(0).toUpperCase() + entry.category.slice(1) : 'Other'}</span>
                      </div>
                      <div className="entry-amount">
                        <span className="amount-val">{entry.amount}L</span>
                      </div>
                      {entry.note ? <div className="entry-note">"{entry.note}"</div> : <div className="entry-note" />}
                      <div className="entry-time">
                        {entry.createdAt ? new Date(entry.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                      </div>
                      <button className="btn-danger" onClick={() => handleDelete(entry.id)}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="pagination">
              <button className="btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span className="page-info">Page {page} of {totalPages}</span>
              <button className="btn-ghost" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
