import React from 'react';
import { Calendar, Clock, Hourglass, Info, Layers, MapPin, Sun, Timer } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber.jsx';
import { TIME_ESTIMATE_NOTE, calculateTimeStatistics } from '../utils/timeStatistics.js';

export default function AgeStatistics({ birthDate, now }) {
  const stats = calculateTimeStatistics(birthDate, now);

  const telemetrySatellites = [
    {
      label: 'Total Completed Months',
      value: stats.totalCompletedMonths,
      sub: 'Calendar-anchored',
      icon: Layers,
      posClass: 'sat-1',
    },
    {
      label: 'Total Days Lived',
      value: stats.totalDays,
      sub: `${stats.leapDaysExperienced} leap days experienced`,
      icon: Sun,
      posClass: 'sat-2',
    },
    {
      label: 'Total Hours Lived',
      value: stats.totalHours,
      sub: 'From 00:00 on birth date',
      icon: Clock,
      posClass: 'sat-3',
    },
    {
      label: 'Total Minutes Lived',
      value: stats.totalMinutes,
      sub: 'Live synced counter',
      icon: Hourglass,
      posClass: 'sat-4',
    },
    {
      label: 'Total Seconds Lived',
      value: stats.totalSeconds,
      sub: `Live: ${now.toLocaleTimeString()}`,
      icon: Timer,
      posClass: 'sat-5',
    },
    {
      label: 'Total Completed Years',
      value: stats.totalCompletedYears,
      sub: `${stats.totalWeeks.toLocaleString('en-US')} weeks completed`,
      icon: Calendar,
      posClass: 'sat-6',
    },
  ];

  return (
    <section id="you-are-here" className="gf-route-chapter">
      <div className="gf-container">
        <div className="gf-you-are-here-stage">
          {/* Central glowing YOU ARE HERE marker */}
          <div className="gf-here-beacon-column">
            <div className="gf-here-pulse-ring" aria-hidden="true" />
            <div className="gf-here-marker-badge">
              <MapPin size={16} />
              <span>YOU ARE HERE</span>
            </div>

            <div className="gf-here-age-orb">
              <div className="gf-here-age-eyebrow">Exact Age Today</div>
              <div className="gf-here-age-readout">
                <div className="gf-here-age-unit">
                  <span className="gf-here-age-num">
                    <AnimatedNumber value={stats.years} format={false} />
                  </span>
                  <span className="gf-here-age-lbl">{stats.years === 1 ? 'Year' : 'Years'}</span>
                </div>
                <span className="gf-here-sep">&middot;</span>
                <div className="gf-here-age-unit">
                  <span className="gf-here-age-num">
                    <AnimatedNumber value={stats.months} format={false} />
                  </span>
                  <span className="gf-here-age-lbl">{stats.months === 1 ? 'Month' : 'Months'}</span>
                </div>
                <span className="gf-here-sep">&middot;</span>
                <div className="gf-here-age-unit">
                  <span className="gf-here-age-num">
                    <AnimatedNumber value={stats.days} format={false} />
                  </span>
                  <span className="gf-here-age-lbl">{stats.days === 1 ? 'Day' : 'Days'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating telemetry nodes hovering beside the YOU ARE HERE marker */}
          <div className="gf-telemetry-orbit">
            {telemetrySatellites.map((item) => {
              const IconComp = item.icon;
              return (
                <div key={item.label} className={`gf-telemetry-node ${item.posClass}`}>
                  <div className="gf-telemetry-head">
                    <span className="gf-telemetry-icon" aria-hidden="true">
                      <IconComp size={15} />
                    </span>
                    <span className="gf-telemetry-label">{item.label}</span>
                  </div>
                  <div className="gf-telemetry-value">
                    <AnimatedNumber value={item.value} />
                  </div>
                  <div className="gf-telemetry-sub">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="gf-callout" style={{ maxWidth: 780, margin: '1.5rem auto 0' }}>
          <Info size={16} color="#22d3ee" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{TIME_ESTIMATE_NOTE}</span>
        </div>
      </div>
    </section>
  );
}
