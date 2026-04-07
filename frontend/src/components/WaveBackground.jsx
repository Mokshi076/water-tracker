import React, { useMemo } from 'react';
import './WaveBackground.css';

const PARTICLES = [
  { left: '12%', top: '8%', delay: '0s', dur: '4s', size: '3px' },
  { left: '28%', top: '22%', delay: '0.8s', dur: '5s', size: '2px' },
  { left: '45%', top: '15%', delay: '1.5s', dur: '3.5s', size: '4px' },
  { left: '67%', top: '30%', delay: '0.3s', dur: '6s', size: '2px' },
  { left: '80%', top: '12%', delay: '2s', dur: '4.5s', size: '3px' },
  { left: '90%', top: '45%', delay: '1s', dur: '5.5s', size: '2px' },
  { left: '5%', top: '55%', delay: '2.5s', dur: '4s', size: '3px' },
  { left: '35%', top: '70%', delay: '0.5s', dur: '6s', size: '2px' },
  { left: '55%', top: '60%', delay: '1.8s', dur: '3.8s', size: '4px' },
  { left: '75%', top: '75%', delay: '3s', dur: '5s', size: '2px' },
  { left: '20%', top: '85%', delay: '1.2s', dur: '4.2s', size: '3px' },
  { left: '50%', top: '90%', delay: '0.7s', dur: '5.8s', size: '2px' },
  { left: '85%', top: '85%', delay: '2.2s', dur: '4.8s', size: '3px' },
  { left: '95%', top: '20%', delay: '3.5s', dur: '3.2s', size: '2px' },
  { left: '60%', top: '5%', delay: '1.6s', dur: '6s', size: '3px' },
];

export default function WaveBackground() {
  return (
    <div className="wave-bg">
      <div className="wave-layer wave1" />
      <div className="wave-layer wave2" />
      <div className="wave-layer wave3" />
      <div className="bg-particles">
        {PARTICLES.map((p, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: p.left,
              top: p.top,
              animationDelay: p.delay,
              animationDuration: p.dur,
              width: p.size,
              height: p.size,
            }}
          />
        ))}
      </div>
    </div>
  );
}
