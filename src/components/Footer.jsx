import React from 'react';
import { Compass } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="gf-footer">
      <div className="gf-container gf-footer-inner">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 700,
            color: '#f8fafc',
          }}
        >
          <Compass size={16} color="#22d3ee" />
          <span>GenFinder 3D</span>
        </div>
        <div>
          All date, age, and generation calculations run privately on your device. &copy; {currentYear} GenFinder 3D.
        </div>
      </div>
    </footer>
  );
}
