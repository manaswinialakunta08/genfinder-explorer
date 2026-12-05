import React, { useState } from 'react';
import { Award, Baby, Compass, GraduationCap, Info, Sparkles, Star } from 'lucide-react';
import FloatingCard3D from './FloatingCard3D.jsx';

const STAGE_ICONS = {
  origin: Star,
  playful: Baby,
  portal: Sparkles,
  gateway: GraduationCap,
  sanctuary: Award,
};

export default function RouteCheckpoints({ checkpoints, revealStep }) {
  const [focusedId, setFocusedId] = useState(null);

  return (
    <section id="my-journey" className="gf-route-chapter">
      <div className="gf-container">
        <div className="gf-chapter-header">
          <span className="gf-pill-badge">
            <Compass size={14} />
            Life Route Checkpoints
          </span>
          <h2 className="gf-chapter-title">Milestones Along Your Cosmic Road</h2>
          <p className="gf-chapter-sub">
            Follow the winding path from your origin through illustrative life chapters calculated from your birth year.
          </p>
        </div>

        <div className="gf-winding-route">
          <div className="gf-route-spine" aria-hidden="true" />

          {checkpoints.map((cp, idx) => {
            const IconComp = STAGE_ICONS[cp.visualType] || Star;
            const isRevealed = revealStep >= cp.number;
            const sideClass = idx % 2 === 0 ? 'is-left' : 'is-right';
            const isFocused = focusedId === cp.id;

            return (
              <div
                key={cp.id}
                className={`gf-waypoint-row ${sideClass} ${isRevealed ? 'is-visible' : 'is-hidden'}`}
              >
                <div className={`gf-waypoint-node status-${cp.status}`} aria-hidden="true">
                  <span>{cp.number}</span>
                </div>

                <div className="gf-waypoint-tether" aria-hidden="true" />

                <div className="gf-waypoint-panel-wrap">
                  <FloatingCard3D
                    className={`gf-waypoint-glass status-${cp.status} ${isFocused ? 'is-focused' : ''}`}
                    maxTilt={3.5}
                    floatDelay={idx * 0.3}
                  >
                    <button
                      type="button"
                      className="gf-waypoint-trigger"
                      onClick={() => setFocusedId(isFocused ? null : cp.id)}
                    >
                      <div className="gf-waypoint-top">
                        <span className="gf-waypoint-chip">
                          Checkpoint {cp.number} &middot; {cp.ageRange}
                        </span>
                        <span
                          className={`gf-status-pill ${
                            cp.status === 'current'
                              ? 'is-current'
                              : cp.isFutureMilestone
                                ? 'is-future'
                                : 'is-past'
                          }`}
                        >
                          {cp.status === 'current'
                            ? 'Active Chapter'
                            : cp.isFutureMilestone
                              ? 'Future Milestone'
                              : 'Reached'}
                        </span>
                      </div>

                      <div className="gf-waypoint-body">
                        <span className={`gf-stage-orb visual-${cp.visualType}`} aria-hidden="true">
                          <IconComp size={20} />
                        </span>
                        <div>
                          <h3 className="gf-waypoint-title">{cp.title}</h3>
                          <div className="gf-waypoint-years">Years: {cp.yearsCovered}</div>
                        </div>
                      </div>

                      <p className="gf-waypoint-desc">{cp.description}</p>
                    </button>
                  </FloatingCard3D>
                </div>
              </div>
            );
          })}
        </div>

        <div className="gf-callout" style={{ maxWidth: 760, margin: '1.5rem auto 0' }}>
          <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Checkpoints represent illustrative demographic life stages mapped to your calendar years rather than predictions or assumptions about personal experiences.
          </span>
        </div>
      </div>
    </section>
  );
}
