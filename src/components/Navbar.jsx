import React from 'react';
import { Compass, Menu, Sparkles, X } from 'lucide-react';

const HOST_NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'age', label: 'Discover Your Age' },
  { id: 'journey', label: 'Life Journey' },
  { id: 'universes', label: 'Birthday Universes' },
  { id: 'room', label: 'My Birthday Room' },
  { id: 'invite', label: 'Invite Friends' },
];

export default function Navbar({
  activeView,
  onNavigate,
  isGuest = false,
  hostName = '',
  syncMode = 'local-demo',
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleSelect = (viewId) => {
    setMobileOpen(false);
    onNavigate(viewId);
  };

  return (
    <header className="gf-navbar">
      <div className="gf-container gf-navbar-inner">
        <button
          type="button"
          className="gf-brand gf-brand-btn"
          onClick={() => handleSelect(isGuest ? 'room' : 'home')}
        >
          <span className="gf-brand-icon">
            <Compass size={19} />
          </span>
          <span>GenFinder</span>
          <span className="gf-brand-badge">3D</span>
        </button>

        {isGuest ? (
          <nav className="gf-nav-links" aria-label="Guest navigation">
            <span className="gf-guest-pill">
              <Sparkles size={13} />
              Celebrating {hostName || 'a Friend'}
            </span>
            <button
              type="button"
              className="gf-nav-cta-btn"
              onClick={() => handleSelect('home')}
            >
              Create Your Own Universe
            </button>
          </nav>
        ) : (
          <>
            <nav className="gf-nav-links" aria-label="Main navigation">
              {HOST_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`gf-nav-link gf-nav-btn ${activeView === item.id ? 'is-active' : ''}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="gf-nav-right">
              <span
                className={`gf-sync-badge ${syncMode === 'live-backend' ? 'is-live' : 'is-demo'}`}
                title={
                  syncMode === 'live-backend'
                    ? 'Connected to real-time Socket.IO room server'
                    : 'Running in browser local/demo persistence mode'
                }
              >
                <span className="gf-sync-dot" />
                {syncMode === 'live-backend' ? 'Live Sync' : 'Local Demo'}
              </span>

              <button
                type="button"
                className="gf-mobile-menu-btn"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </>
        )}
      </div>

      {!isGuest && mobileOpen && (
        <div className="gf-mobile-drawer">
          {HOST_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`gf-mobile-nav-item ${activeView === item.id ? 'is-active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
