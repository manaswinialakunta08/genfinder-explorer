import React, { Suspense, lazy, useState } from 'react';
import {
  ArrowRight,
  Cake,
  Compass,
  Gift,
  Layers,
  MessageSquareHeart,
  Share2,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { BIRTHDAY_THEMES, getThemeById } from '../data/themes.js';
import FloatingCard3D from './FloatingCard3D.jsx';
import { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';

const BirthdayUniverseScene3D = lazy(() => import('./themes/BirthdayUniverseScene3D.jsx'));

export default function LandingPage({
  onGetStarted,
  onExploreAge,
  onCreateRoom,
  onSelectThemePreview,
  selectedThemeId,
}) {
  const [heroThemeId, setHeroThemeId] = useState(selectedThemeId || 'galaxy-world');
  const activeTheme = getThemeById(heroThemeId);

  return (
    <div className="gf-landing">
      {/* Hero Section */}
      <section className="gf-landing-hero">
        <div className="gf-container gf-landing-hero-grid">
          <div className="gf-landing-copy">
            <span className="gf-pill-badge">
              <Sparkles size={14} />
              Personalized 3D Birthday Celebration Platform
            </span>

            <h1 className="gf-hero-title">
              <span>Your Birthday. Your Universe. Your Celebration.</span>
            </h1>

            <p className="gf-hero-subtitle" style={{ maxWidth: 590 }}>
              Discover your age, explore your life journey, create your own birthday universe, and celebrate special moments with the people who matter.
            </p>

            <div className="gf-hero-cta-row">
              <button type="button" className="gf-primary-btn gf-cta-inline" onClick={onGetStarted}>
                <Sparkles size={18} />
                Get Started
              </button>
              <button type="button" className="gf-secondary-btn gf-cta-inline" onClick={onExploreAge}>
                <Compass size={17} />
                Explore Your Age
              </button>
              <button type="button" className="gf-secondary-btn gf-cta-inline" onClick={onCreateRoom}>
                <Cake size={17} />
                Create Birthday Room
              </button>
            </div>

            <div className="gf-hero-theme-pills">
              <span className="gf-hero-pills-label">Live 3D Preview:</span>
              {BIRTHDAY_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setHeroThemeId(theme.id)}
                  className={`gf-theme-pill-btn ${heroThemeId === theme.id ? 'is-active' : ''}`}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          <div className="gf-landing-stage-wrap">
            <div className="gf-cake-stage">
              <div className="gf-cake-stage-header">
                <span className="gf-holo-chip">
                  <Sparkles size={13} />
                  {activeTheme.name}
                </span>
                <span className="gf-holo-subtle">Drag 3D scene to explore</span>
              </div>
              <Suspense
                fallback={
                  <div className="gf-canvas-box gf-canvas-box-cake">
                    <SceneLoadingFallback label="Loading 3D Birthday Environment..." />
                  </div>
                }
              >
                <BirthdayUniverseScene3D
                  themeId={activeTheme.id}
                  showCake
                  cakeConfig={activeTheme.defaultCake}
                  candlesLit
                  height={400}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="gf-landing-section">
        <div className="gf-container">
          <div className="gf-chapter-header">
            <span className="gf-pill-badge">Platform Features</span>
            <h2 className="gf-chapter-title">More Than an Age Calculator</h2>
            <p className="gf-chapter-sub">
              One connected experience combining calendar precision, an interactive 3D life route, and your custom virtual birthday space.
            </p>
          </div>

          <div className="gf-feature-grid">
            <FloatingCard3D floatDelay={0}>
              <span className="gf-icon-chip" style={{ marginBottom: '0.8rem' }}>
                <Compass size={18} />
              </span>
              <h3 className="gf-feature-title">Exact Age &amp; 3D Life Route</h3>
              <p className="gf-feature-text">
                Calendar-accurate years, months, days, live elapsed seconds, generation portal, and a 3D road through your life milestones.
              </p>
            </FloatingCard3D>

            <FloatingCard3D floatDelay={0.25}>
              <span className="gf-icon-chip" style={{ marginBottom: '0.8rem' }}>
                <Layers size={18} />
              </span>
              <h3 className="gf-feature-title">6 Interactive 3D Universes</h3>
              <p className="gf-feature-text">
                Choose from Superhero Universe, Dream Garden, Fantasy Kingdom, Galaxy World, Luxury Celebration, or Pastel Paradise.
              </p>
            </FloatingCard3D>

            <FloatingCard3D floatDelay={0.5}>
              <span className="gf-icon-chip" style={{ marginBottom: '0.8rem' }}>
                <Cake size={18} />
              </span>
              <h3 className="gf-feature-title">Customizable Cake Celebration</h3>
              <p className="gf-feature-text">
                Personalize cake style, colors, candles, and birthday message, then blow out candles, cut a slice, and launch 3D confetti.
              </p>
            </FloatingCard3D>

            <FloatingCard3D floatDelay={0.75}>
              <span className="gf-icon-chip" style={{ marginBottom: '0.8rem' }}>
                <MessageSquareHeart size={18} />
              </span>
              <h3 className="gf-feature-title">Invite Links &amp; Wish Wall</h3>
              <p className="gf-feature-text">
                Share a unique birthday room URL with friends and family so guests can join without registration and post birthday wishes.
              </p>
            </FloatingCard3D>
          </div>
        </div>
      </section>

      {/* Theme Previews */}
      <section className="gf-landing-section">
        <div className="gf-container">
          <div className="gf-chapter-header">
            <span className="gf-pill-badge">Choose Your Universe</span>
            <h2 className="gf-chapter-title">Six Distinct 3D Birthday Worlds</h2>
            <p className="gf-chapter-sub">
              Every theme is open to everyone and includes its own custom 3D lighting, scenery, and cake styling.
            </p>
          </div>

          <div className="gf-themes-preview-grid">
            {BIRTHDAY_THEMES.map((theme, idx) => (
              <FloatingCard3D
                key={theme.id}
                floatDelay={idx * 0.15}
                className="gf-theme-card"
                style={{ background: theme.bgGradient }}
              >
                <div className="gf-theme-card-top">
                  <span
                    className="gf-theme-swatch"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryHex}, ${theme.secondaryHex})`,
                    }}
                  />
                  <span className="gf-tag">{theme.badge}</span>
                </div>
                <h3 className="gf-theme-card-title">{theme.name}</h3>
                <p className="gf-theme-card-desc">{theme.tagline}</p>
                <button
                  type="button"
                  className="gf-secondary-btn"
                  style={{ marginTop: '0.85rem' }}
                  onClick={() => onSelectThemePreview(theme.id)}
                >
                  Preview in 3D
                  <ArrowRight size={14} />
                </button>
              </FloatingCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="gf-landing-section">
        <div className="gf-container">
          <div className="gf-chapter-header">
            <span className="gf-pill-badge">How It Works</span>
            <h2 className="gf-chapter-title">Three Steps to Your Birthday Universe</h2>
          </div>

          <div className="gf-steps-grid">
            <FloatingCard3D floatDelay={0}>
              <div className="gf-step-num">01</div>
              <div className="gf-step-icon">
                <UserPlus size={20} />
              </div>
              <h3 className="gf-feature-title">Enter Your Birthday Details</h3>
              <p className="gf-feature-text">
                Add your name, birth date, optional profile photo, and pick your favorite birthday universe.
              </p>
            </FloatingCard3D>

            <FloatingCard3D floatDelay={0.2}>
              <div className="gf-step-num">02</div>
              <div className="gf-step-icon">
                <Gift size={20} />
              </div>
              <h3 className="gf-feature-title">Explore Age &amp; Customize Room</h3>
              <p className="gf-feature-text">
                Travel your 3D life journey, discover your generation, and design your cake, candles, and welcome message.
              </p>
            </FloatingCard3D>

            <FloatingCard3D floatDelay={0.4}>
              <div className="gf-step-num">03</div>
              <div className="gf-step-icon">
                <Share2 size={20} />
              </div>
              <h3 className="gf-feature-title">Invite Guests &amp; Celebrate</h3>
              <p className="gf-feature-text">
                Share your unique room link so friends and family can open your 3D room, send wishes, and celebrate together.
              </p>
            </FloatingCard3D>
          </div>
        </div>
      </section>
    </div>
  );
}
