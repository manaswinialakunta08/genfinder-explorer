import React from 'react';
import { ArrowDown, Sparkles } from 'lucide-react';
import BirthdayForm from './BirthdayForm.jsx';

export default function Hero({ initialValues, onStartJourney, formRef, hasJourney, onScrollToJourney }) {
  return (
    <section id="home" className="gf-start-portal-section">
      <div className="gf-container gf-start-portal-inner">
        <div className="gf-start-portal-copy">
          <span className="gf-pill-badge">
            <Sparkles size={14} />
            Starting Portal &middot; 3D Life Route
          </span>

          <h1 className="gf-hero-title">
            <span>Every Life Has a Journey</span>
          </h1>

          <p className="gf-hero-subtitle">Let&apos;s discover yours.</p>

          <div className="gf-start-form-wrap">
            <BirthdayForm initialValues={initialValues} onSubmit={onStartJourney} formRef={formRef} />
          </div>

          {hasJourney && (
            <button type="button" className="gf-route-continue-btn" onClick={onScrollToJourney}>
              <span>Follow the 3D Road</span>
              <ArrowDown size={16} />
            </button>
          )}
        </div>

        {/* Open portal window letting the 3D cosmic road & Starting Portal shine unobstructed */}
        <div className="gf-portal-vista" aria-hidden="true">
          <div className="gf-portal-ring-hud">
            <div className="gf-portal-ring-label">COSMIC LIFE ROUTE</div>
            <div className="gf-portal-ring-sub">
              {hasJourney
                ? 'Scroll down to travel through your checkpoints, generation portal & birthday destination'
                : 'Enter your birth date to illuminate the 3D road ahead'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
