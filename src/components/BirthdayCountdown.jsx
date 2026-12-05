import React, { Suspense, lazy } from 'react';
import { Check, Edit3, Gift, Info, PartyPopper, RotateCcw, Share2 } from 'lucide-react';
import { calculateBirthdayCountdown } from '../utils/birthdayCountdown.js';
import FloatingCard3D from './FloatingCard3D.jsx';
import { SceneLoadingFallback } from './CanvasFallbackBoundary.jsx';

const BirthdayScene3D = lazy(() => import('./BirthdayScene3D.jsx'));

function pad2(num) {
  return String(num).padStart(2, '0');
}

export default function BirthdayCountdown({
  birthDate,
  now,
  countdownData,
  onEditBirthday,
  onReset,
  onShare,
  shareStatus,
}) {
  const countdown = countdownData || calculateBirthdayCountdown(birthDate, now);

  return (
    <section id="birthday-countdown" className="gf-route-chapter gf-destination-chapter">
      <div className="gf-container">
        <div className="gf-chapter-header">
          <span className="gf-pill-badge">
            {countdown.isBirthdayToday ? <PartyPopper size={14} /> : <Gift size={14} />}
            Final Destination &middot; End of the Road
          </span>
          <h2 className="gf-chapter-title">
            {countdown.isBirthdayToday ? 'HAPPY BIRTHDAY!' : 'Next Birthday Destination'}
          </h2>
          <p className="gf-chapter-sub">
            {countdown.isBirthdayToday
              ? `Celebrate turning ${countdown.turningAge} today at the glowing cosmic birthday sanctuary.`
              : `Arriving at age ${countdown.turningAge} on ${countdown.nextBirthdayDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}.`}
          </p>
        </div>

        <FloatingCard3D className="gf-destination-shell" maxTilt={2} floatDelay={0.4}>
          <div className="gf-destination-grid">
            {/* Left: Interactive 3D Birthday Cake */}
            <div className="gf-destination-cake-wrap">
              <Suspense
                fallback={
                  <div className="gf-cake-stage">
                    <div className="gf-canvas-box gf-canvas-box-cake">
                      <SceneLoadingFallback label="Loading 3D Birthday Destination..." />
                    </div>
                  </div>
                }
              >
                <BirthdayScene3D
                  isBirthdayToday={countdown.isBirthdayToday}
                  turningAge={countdown.turningAge}
                  variant="destination"
                />
              </Suspense>
            </div>

            {/* Right: Live Countdown / Celebration + Route Actions */}
            <div className="gf-destination-info">
              {countdown.isBirthdayToday ? (
                <div className="gf-birthday-celebration">
                  <div className="gf-celebrate-badge">Celebration Mode</div>
                  <h3 className="gf-celebrate-title">HAPPY BIRTHDAY!</h3>
                  <p className="gf-celebrate-text">
                    Today marks your <strong>{countdown.turningAge}th</strong> trip around the Sun. Blow out the 3D candles or spin the cake platform to celebrate!
                  </p>
                  <p className="gf-celebrate-next">
                    Next birthday milestone:{' '}
                    <strong>
                      {countdown.followingBirthdayDate.toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </strong>
                  </p>
                </div>
              ) : (
                <>
                  <div className="gf-dest-kicker">Countdown to Age {countdown.turningAge}</div>
                  <div className="gf-countdown-grid" aria-live="polite">
                    <div className="gf-countdown-block" style={{ '--block-delay': '0s' }}>
                      <div key={`d-${countdown.days}`} className="gf-countdown-val">
                        {countdown.days}
                      </div>
                      <div className="gf-countdown-unit">DAYS</div>
                    </div>
                    <div className="gf-countdown-block" style={{ '--block-delay': '0.4s' }}>
                      <div key={`h-${countdown.hours}`} className="gf-countdown-val">
                        {pad2(countdown.hours)}
                      </div>
                      <div className="gf-countdown-unit">HOURS</div>
                    </div>
                    <div className="gf-countdown-block" style={{ '--block-delay': '0.8s' }}>
                      <div key={`m-${countdown.minutes}`} className="gf-countdown-val">
                        {pad2(countdown.minutes)}
                      </div>
                      <div className="gf-countdown-unit">MINUTES</div>
                    </div>
                    <div className="gf-countdown-block" style={{ '--block-delay': '1.2s' }}>
                      <div key={`s-${countdown.seconds}`} className="gf-countdown-val">
                        {pad2(countdown.seconds)}
                      </div>
                      <div className="gf-countdown-unit">SECONDS</div>
                    </div>
                  </div>
                </>
              )}

              <div className="gf-callout" style={{ marginTop: '1.25rem' }}>
                <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  {countdown.observanceNote
                    ? countdown.observanceNote
                    : 'Live countdown updates every second using your browser local time. Feb 29 birthdays default to Feb 28 in non-leap years.'}
                </span>
              </div>

              <div className="gf-dest-actions">
                {shareStatus && (
                  <span className="gf-toast">
                    <Check size={14} />
                    {shareStatus}
                  </span>
                )}
                <button type="button" className="gf-secondary-btn" onClick={onEditBirthday}>
                  <Edit3 size={15} />
                  Edit Birthday
                </button>
                <button type="button" className="gf-secondary-btn" onClick={onShare}>
                  <Share2 size={15} />
                  Share Journey
                </button>
                <button type="button" className="gf-secondary-btn" onClick={onReset}>
                  <RotateCcw size={15} />
                  New Journey
                </button>
              </div>
            </div>
          </div>
        </FloatingCard3D>
      </div>
    </section>
  );
}
