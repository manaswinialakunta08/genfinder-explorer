import React from 'react';
import { Compass } from 'lucide-react';

export default function Navbar({ hasJourney, activeSection, onNavigate }) {
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'my-journey', label: 'My Journey', requiresJourney: true },
    { id: 'my-generation', label: 'My Generation', requiresJourney: true },
    { id: 'birthday-countdown', label: 'Birthday Countdown', requiresJourney: true },
  ];

  const handleNavClick = (e, item) => {
    e.preventDefault();
    onNavigate(item.id);
  };

  return (
    <header className="gf-navbar">
      <div className="gf-container gf-navbar-inner">
        <a href="#home" onClick={(e) => handleNavClick(e, { id: 'home' })} className="gf-brand">
          <span className="gf-brand-icon">
            <Compass size={19} />
          </span>
          <span>GenFinder</span>
          <span className="gf-brand-badge">3D</span>
        </a>

        <nav className="gf-nav-links" aria-label="Route navigation">
          {navItems.map((item) => {
            const disabled = item.requiresJourney && !hasJourney;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  if (disabled) {
                    e.preventDefault();
                    onNavigate('home');
                  } else {
                    handleNavClick(e, item);
                  }
                }}
                className={`gf-nav-link ${activeSection === item.id ? 'is-active' : ''} ${
                  disabled ? 'is-muted' : ''
                }`}
                title={disabled ? 'Enter your birth date to unlock the full route' : item.label}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
