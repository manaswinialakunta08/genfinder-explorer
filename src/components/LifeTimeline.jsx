import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Compass, Info } from 'lucide-react';
import CanvasFallbackBoundary, { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';
import FloatingCard3D from './FloatingCard3D.jsx';

const LifeTimeline3D = lazy(() => import('./LifeTimeline3D.jsx'));

function TimelineFallback({ milestones }) {
  return (
    <div className="gf-canvas-fallback">
      <div className="gf-fallback-orb">
        <Compass size={34} />
      </div>
      <div style={{ fontWeight: 700, color: '#f8fafc', marginBottom: '0.3rem' }}>
        Journey Span: {milestones[0]?.year} – {milestones[milestones.length - 1]?.year}
      </div>
      <div style={{ fontSize: '0.86rem', color: '#94a3b8' }}>
        Explore every stage below in the interactive milestone cards.
      </div>
    </div>
  );
}

export default function LifeTimeline({ milestones }) {
  const defaultCurrentIndex = Math.max(
    0,
    milestones.findIndex((m) => m.isCurrent)
  );
  const [selectedIndex, setSelectedIndex] = useState(defaultCurrentIndex);

  useEffect(() => {
    const idx = milestones.findIndex((m) => m.isCurrent);
    setSelectedIndex(idx >= 0 ? idx : Math.max(0, milestones.length - 1));
  }, [milestones]);

  const activeMilestone = milestones[selectedIndex] || milestones[0];

  return (
    <section id="timeline" className="gf-section-block">
      <div className="gf-section-header">
        <div>
          <h2 className="gf-section-title">3D Life Journey Timeline</h2>
          <p className="gf-section-sub">
            From birth to your current age and illustrative future milestones along a glowing 3D path.
          </p>
        </div>
        {activeMilestone && (
          <span className={`gf-tag ${activeMilestone.isFuture ? 'gf-tag-violet' : ''}`}>
            {activeMilestone.year} &middot; {activeMilestone.label}
          </span>
        )}
      </div>

      <FloatingCard3D maxTilt={2.2} floatDelay={0.8}>
        <div className="gf-timeline-legend">
          <span>
            <span className="gf-legend-dot" style={{ background: '#60a5fa' }} />
            Reached Stages
          </span>
          <span>
            <span className="gf-legend-dot" style={{ background: '#22d3ee', boxShadow: '0 0 8px #22d3ee' }} />
            Current Age
          </span>
          <span>
            <span className="gf-legend-dot" style={{ background: '#a78bfa' }} />
            Future Milestones (Illustrative)
          </span>
        </div>

        <div className="gf-canvas-box gf-canvas-box-tall">
          <CanvasFallbackBoundary
            loadingLabel="Charting 3D Life Timeline..."
            fallback={<TimelineFallback milestones={milestones} />}
          >
            <Suspense fallback={<SceneLoadingFallback label="Loading 3D Life Timeline..." />}>
              <LifeTimeline3D
                milestones={milestones}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
              />
            </Suspense>
          </CanvasFallbackBoundary>

          <div className="gf-canvas-controls-bar">
            <span className="gf-canvas-hint">Drag to orbit &middot; Click any glowing node</span>
            {activeMilestone && (
              <span className="gf-canvas-hint">
                {activeMilestone.year}: {activeMilestone.detail}
              </span>
            )}
          </div>
        </div>

        <div className="gf-milestone-strip">
          {milestones.map((m, idx) => (
            <button
              key={m.id || `${m.year}-${m.label}-card`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`gf-milestone-item ${idx === selectedIndex ? 'is-active' : ''} ${
                m.isFuture ? 'is-future' : ''
              }`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, color: '#ffffff', fontSize: '1rem' }}>{m.year}</span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: m.isCurrent ? '#22d3ee' : m.isFuture ? '#c4b5fd' : '#94a3b8',
                  }}
                >
                  {m.isCurrent ? 'Current Age' : m.isFuture ? 'Illustrative' : `Age ${m.age}`}
                </span>
              </div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  color: m.isFuture ? '#ddd6fe' : '#bae6fd',
                  marginTop: '0.22rem',
                }}
              >
                {m.label}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.16rem' }}>
                {m.detail}
              </div>
            </button>
          ))}
        </div>

        <div className="gf-callout" style={{ marginTop: '1rem' }}>
          <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Graduation and future milestones shown on the timeline are illustrative demographic checkpoints rather than personal predictions.
          </span>
        </div>
      </FloatingCard3D>
    </section>
  );
}
