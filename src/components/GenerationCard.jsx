import React, { Suspense, lazy } from 'react';
import { Info, Layers } from 'lucide-react';
import {
  GENERATION_SOURCE_NOTE,
  GENERATION_TREND_DISCLAIMER,
  detectGeneration,
} from '../utils/generationDetector.js';
import FloatingCard3D from './FloatingCard3D.jsx';
import { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';

const GenerationScene3D = lazy(() => import('./GenerationScene3D.jsx'));

export default function GenerationCard({ birthDate }) {
  const generation = detectGeneration(birthDate);

  return (
    <section id="my-generation" className="gf-route-chapter">
      <div className="gf-container">
        <div className="gf-chapter-header">
          <span className="gf-pill-badge">
            <Layers size={14} />
            Connected Route Portal
          </span>
          <h2 className="gf-chapter-title">The Generation Portal</h2>
          <p className="gf-chapter-sub">
            Step through the glowing portal connected to your route to explore your cohort&apos;s era.
          </p>
        </div>

        <FloatingCard3D className="gf-gen-portal-shell" maxTilt={2.4} floatDelay={0.3}>
          <div className="gf-gen-portal-grid">
            <div className="gf-gen-portal-visual">
              <div className="gf-portal-halo-rings" aria-hidden="true" />
              <Suspense
                fallback={
                  <div className="gf-canvas-box" style={{ height: 310 }}>
                    <SceneLoadingFallback label="Opening Generation Portal..." />
                  </div>
                }
              >
                <GenerationScene3D generation={generation} />
              </Suspense>
            </div>

            <div className="gf-gen-portal-info">
              <div className="gf-gen-badges">
                <span className="gf-tag">{generation.rangeLabel}</span>
                <span className="gf-tag gf-tag-violet">Birth Year {birthDate.getFullYear()}</span>
              </div>

              <h3 className="gf-gen-title">{generation.name}</h3>
              <p className="gf-gen-desc">{generation.description}</p>

              <div className="gf-gen-subhead">Common Characteristics &amp; Context</div>
              <ul className="gf-trait-list">
                {generation.characteristics.map((trait, idx) => (
                  <li key={idx}>{trait}</li>
                ))}
              </ul>

              <div className="gf-tag-row">
                {generation.eraHighlights.map((hl) => (
                  <span key={hl} className="gf-tag gf-tag-violet">
                    {hl}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="gf-callout" style={{ marginTop: '1.25rem' }}>
            <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {GENERATION_SOURCE_NOTE} {GENERATION_TREND_DISCLAIMER}
            </span>
          </div>
        </FloatingCard3D>
      </div>
    </section>
  );
}
