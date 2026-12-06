import React, { Suspense, lazy, useState } from 'react';
import { Check, Eye, Sparkles } from 'lucide-react';
import { BIRTHDAY_THEMES, getThemeById } from '../data/themes.js';
import FloatingCard3D from './FloatingCard3D.jsx';
import { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';

const BirthdayUniverseScene3D = lazy(() => import('./themes/BirthdayUniverseScene3D.jsx'));

export default function UniverseSelectorPage({
  activeThemeId,
  initialPreviewId,
  onSelectTheme,
}) {
  const [previewThemeId, setPreviewThemeId] = useState(
    initialPreviewId || activeThemeId || 'galaxy-world'
  );
  const [previewWithCake, setPreviewWithCake] = useState(true);
  const previewTheme = getThemeById(previewThemeId);

  return (
    <section className="gf-universes-section">
      <div className="gf-container">
        <div className="gf-chapter-header">
          <span className="gf-pill-badge">
            <Sparkles size={14} />
            Choose Your Birthday Universe
          </span>
          <h1 className="gf-chapter-title">Interactive 3D Theme Explorer</h1>
          <p className="gf-chapter-sub">
            Preview any 3D environment in real time before entering your birthday room. You can switch universes anytime.
          </p>
        </div>

        {/* Live 3D Theme Preview Stage */}
        <FloatingCard3D className="gf-universe-stage-card" maxTilt={1.5}>
          <div className="gf-universe-preview-grid">
            <div>
              <div className="gf-cake-stage-header" style={{ marginBottom: '0.75rem' }}>
                <span className="gf-holo-chip">{previewTheme.badge}</span>
                <button
                  type="button"
                  className="gf-canvas-action-btn"
                  onClick={() => setPreviewWithCake((p) => !p)}
                >
                  <Eye size={13} />
                  {previewWithCake ? 'Hide Cake Preview' : 'Show Cake in Scene'}
                </button>
              </div>
              <Suspense
                fallback={
                  <div className="gf-canvas-box gf-canvas-box-cake">
                    <SceneLoadingFallback label={`Loading ${previewTheme.name}...`} />
                  </div>
                }
              >
                <BirthdayUniverseScene3D
                  themeId={previewTheme.id}
                  showCake={previewWithCake}
                  cakeConfig={previewTheme.defaultCake}
                  candlesLit
                  height={390}
                />
              </Suspense>
            </div>

            <div className="gf-universe-detail-col">
              <h2 className="gf-gen-title">{previewTheme.name}</h2>
              <p className="gf-gen-desc">{previewTheme.description}</p>

              <div className="gf-theme-preview-specs">
                <div className="gf-spec-item">
                  <span className="gf-spec-label">Default Cake Style</span>
                  <span className="gf-spec-val">{previewTheme.defaultCake.design.replace('-', ' ')}</span>
                </div>
                <div className="gf-spec-item">
                  <span className="gf-spec-label">Atmosphere Palette</span>
                  <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.25rem' }}>
                    <span className="gf-color-dot" style={{ background: previewTheme.primaryHex }} />
                    <span className="gf-color-dot" style={{ background: previewTheme.secondaryHex }} />
                    <span className="gf-color-dot" style={{ background: previewTheme.accentHex }} />
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="gf-primary-btn"
                style={{ marginTop: '1.25rem' }}
                onClick={() => onSelectTheme(previewTheme.id)}
              >
                <Check size={18} />
                Select Theme &amp; Enter Birthday Room
              </button>
            </div>
          </div>
        </FloatingCard3D>

        {/* All 6 Theme Cards */}
        <div className="gf-themes-preview-grid" style={{ marginTop: '2rem' }}>
          {BIRTHDAY_THEMES.map((theme, idx) => {
            const isPreviewing = theme.id === previewThemeId;
            const isActive = theme.id === activeThemeId;

            return (
              <FloatingCard3D
                key={theme.id}
                floatDelay={idx * 0.12}
                className={`gf-theme-card ${isPreviewing ? 'is-previewing' : ''}`}
                style={{ background: theme.bgGradient }}
              >
                <div className="gf-theme-card-top">
                  <span
                    className="gf-theme-swatch"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryHex}, ${theme.secondaryHex})`,
                    }}
                  />
                  <span className="gf-tag">
                    {isActive ? 'Active Room Theme' : theme.badge}
                  </span>
                </div>

                <h3 className="gf-theme-card-title">{theme.name}</h3>
                <p className="gf-theme-card-desc">{theme.tagline}</p>

                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="gf-secondary-btn"
                    onClick={() => setPreviewThemeId(theme.id)}
                  >
                    <Eye size={14} />
                    {isPreviewing ? 'Previewing' : 'Preview'}
                  </button>
                  <button
                    type="button"
                    className="gf-primary-btn"
                    style={{ height: 38, flex: 1, fontSize: '0.86rem' }}
                    onClick={() => onSelectTheme(theme.id)}
                  >
                    Select Theme
                  </button>
                </div>
              </FloatingCard3D>
            );
          })}
        </div>
      </div>
    </section>
  );
}
