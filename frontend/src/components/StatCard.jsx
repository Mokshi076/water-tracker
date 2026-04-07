import React from 'react';
import './StatCard.css';

export default function StatCard({ title, value, unit, icon, trend, color = 'blue', delay = 0 }) {
  return (
    <div className={`stat-card stat-card--${color}`} style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__body">
        <span className="stat-card__title">{title}</span>
        <div className="stat-card__value-row">
          <span className="stat-card__value">{value}</span>
          {unit && <span className="stat-card__unit">{unit}</span>}
        </div>
        {trend !== undefined && (
          <span className={`stat-card__trend ${trend >= 0 ? 'up' : 'down'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}L vs yesterday
          </span>
        )}
      </div>
      <div className="stat-card__glow" />
    </div>
  );
}
