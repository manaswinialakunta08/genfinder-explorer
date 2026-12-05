import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, Lock, Navigation } from 'lucide-react';
import {
  MIN_BIRTH_YEAR,
  MONTH_OPTIONS,
  getDaysInMonth,
  validateBirthInput,
} from '../utils/ageCalculator.js';
import FloatingCard3D from './FloatingCard3D.jsx';

export default function BirthdayForm({ initialValues, onSubmit, formRef }) {
  const currentYear = new Date().getFullYear();

  const [year, setYear] = useState(initialValues?.year ? String(initialValues.year) : '');
  const [month, setMonth] = useState(initialValues?.month ? String(initialValues.month) : '');
  const [day, setDay] = useState(initialValues?.day ? String(initialValues.day) : '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialValues) {
      setYear(initialValues.year ? String(initialValues.year) : '');
      setMonth(initialValues.month ? String(initialValues.month) : '');
      setDay(initialValues.day ? String(initialValues.day) : '');
      setError('');
    }
  }, [initialValues]);

  const yearsList = useMemo(() => {
    const arr = [];
    for (let y = currentYear; y >= MIN_BIRTH_YEAR; y -= 1) {
      arr.push(y);
    }
    return arr;
  }, [currentYear]);

  const maxDaysInSelection = useMemo(() => {
    const yNum = year ? Number(year) : 2000;
    const mNum = month ? Number(month) : 1;
    return getDaysInMonth(yNum, mNum);
  }, [year, month]);

  const daysList = useMemo(() => {
    const arr = [];
    for (let d = 1; d <= maxDaysInSelection; d += 1) {
      arr.push(d);
    }
    return arr;
  }, [maxDaysInSelection]);

  const handleYearChange = (e) => {
    const nextYear = e.target.value;
    setYear(nextYear);
    setError('');
    if (day && month && nextYear) {
      const allowed = getDaysInMonth(Number(nextYear), Number(month));
      if (Number(day) > allowed) {
        setDay('');
        setError(
          `Day ${day} is not valid for ${MONTH_OPTIONS[Number(month) - 1].label} ${nextYear}. Please select a valid date.`
        );
      }
    }
  };

  const handleMonthChange = (e) => {
    const nextMonth = e.target.value;
    setMonth(nextMonth);
    setError('');
    if (day && nextMonth) {
      const yCheck = year ? Number(year) : 2000;
      const allowed = getDaysInMonth(yCheck, Number(nextMonth));
      if (Number(day) > allowed) {
        setDay('');
        setError(
          `Day ${day} is not valid for ${MONTH_OPTIONS[Number(nextMonth) - 1].label}. Please select a valid date.`
        );
      }
    }
  };

  const handleDayChange = (e) => {
    setDay(e.target.value);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateBirthInput({ year, month, day });
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    setError('');
    onSubmit(validation.birthDate, {
      year: Number(year),
      month: Number(month),
      day: Number(day),
    });
  };

  return (
    <FloatingCard3D className="gf-form-panel" maxTilt={3.2} floatDelay={0.25}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <div className="gf-form-card-header">
          <div>
            <h2 className="gf-form-card-title">Starting Portal Coordinates</h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.84rem', color: '#94a3b8' }}>
              Enter your birth date (1945 onwards) to illuminate the route
            </p>
          </div>
          <span className="gf-icon-chip" aria-hidden="true">
            <Calendar size={18} />
          </span>
        </div>

        <div className="gf-form-grid">
          <div className="gf-field">
            <label htmlFor="birth-year" className="gf-label">
              Birth Year
            </label>
            <select
              id="birth-year"
              className="gf-select"
              value={year}
              onChange={handleYearChange}
              aria-label="Birth Year"
            >
              <option value="">Year</option>
              {yearsList.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="gf-field">
            <label htmlFor="birth-month" className="gf-label">
              Birth Month
            </label>
            <select
              id="birth-month"
              className="gf-select"
              value={month}
              onChange={handleMonthChange}
              aria-label="Birth Month"
            >
              <option value="">Month</option>
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="gf-field">
            <label htmlFor="birth-date" className="gf-label">
              Birth Date
            </label>
            <select
              id="birth-date"
              className="gf-select"
              value={day}
              onChange={handleDayChange}
              aria-label="Birth Date"
            >
              <option value="">Date</option>
              {daysList.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="gf-error-banner" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="gf-primary-btn">
          <Navigation size={18} />
          Start My Journey
        </button>

        <div className="gf-form-privacy">
          <Lock size={13} style={{ flexShrink: 0 }} />
          <span>On-device calculations only — your birth date is never stored or transmitted.</span>
        </div>
      </form>
    </FloatingCard3D>
  );
}
