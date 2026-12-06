import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Cake,
  Calendar,
  Compass,
  ImagePlus,
  Lock,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { BIRTHDAY_THEMES } from '../data/themes.js';
import {
  MIN_BIRTH_YEAR,
  MONTH_OPTIONS,
  getDaysInMonth,
  validateBirthInput,
} from '../utils/ageCalculator.js';
import FloatingCard3D from './FloatingCard3D.jsx';

export default function UserSetupPage({
  initialProfile,
  onExploreAge,
  onCreateRoom,
}) {
  const currentYear = new Date().getFullYear();

  const [name, setName] = useState(initialProfile?.name || '');
  const [year, setYear] = useState(initialProfile?.year ? String(initialProfile.year) : '');
  const [month, setMonth] = useState(initialProfile?.month ? String(initialProfile.month) : '');
  const [day, setDay] = useState(initialProfile?.day ? String(initialProfile.day) : '');
  const [themeId, setThemeId] = useState(initialProfile?.themeId || 'galaxy-world');
  const [avatarDataUrl, setAvatarDataUrl] = useState(initialProfile?.avatarDataUrl || null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const yearsList = useMemo(() => {
    const arr = [];
    for (let y = currentYear; y >= MIN_BIRTH_YEAR; y -= 1) arr.push(y);
    return arr;
  }, [currentYear]);

  const maxDaysInSelection = useMemo(() => {
    const yNum = year ? Number(year) : 2000;
    const mNum = month ? Number(month) : 1;
    return getDaysInMonth(yNum, mNum);
  }, [year, month]);

  const daysList = useMemo(() => {
    const arr = [];
    for (let d = 1; d <= maxDaysInSelection; d += 1) arr.push(d);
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
          `Day ${day} is not valid for ${MONTH_OPTIONS[Number(month) - 1].label} ${nextYear}.`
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
        setError(`Day ${day} is not valid for ${MONTH_OPTIONS[Number(nextMonth) - 1].label}.`);
      }
    }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Profile image must be 1.5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarDataUrl(typeof reader.result === 'string' ? reader.result : null);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const validateAndBuildProfile = (requireName = true) => {
    const trimmedName = name.trim();
    if (requireName && trimmedName.length < 2) {
      setError('Please enter your name (at least 2 characters) to personalize your universe.');
      return null;
    }

    const dobCheck = validateBirthInput({ year, month, day });
    if (!dobCheck.valid) {
      setError(dobCheck.error);
      return null;
    }

    return {
      name: trimmedName || 'Explorer',
      birthDate: dobCheck.birthDate,
      year: Number(year),
      month: Number(month),
      day: Number(day),
      themeId,
      avatarDataUrl,
    };
  };

  const handleAction = async (mode) => {
    const profile = validateAndBuildProfile(mode === 'room');
    if (!profile) return;

    setError('');
    setIsSubmitting(true);
    try {
      if (mode === 'room') {
        await onCreateRoom(profile);
      } else {
        onExploreAge(profile);
      }
    } catch (err) {
      setError(err.message || 'Unable to set up your birthday universe.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="gf-setup-section">
      <div className="gf-container" style={{ maxWidth: 820 }}>
        <div className="gf-chapter-header" style={{ marginBottom: '1.75rem' }}>
          <span className="gf-pill-badge">
            <Sparkles size={14} />
            Birthday Setup &amp; Universe Personalization
          </span>
          <h1 className="gf-chapter-title">Personalize Your Birthday Universe</h1>
          <p className="gf-chapter-sub">
            Enter your name, date of birth, optional avatar, and preferred 3D theme. Everyone can freely pick any theme.
          </p>
        </div>

        <FloatingCard3D className="gf-form-panel" maxTilt={2.2}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAction('room');
            }}
            noValidate
          >
            {/* Name & Optional Avatar */}
            <div className="gf-setup-identity-row">
              <div className="gf-field" style={{ flex: 1 }}>
                <label htmlFor="setup-name" className="gf-label">
                  Your Name
                </label>
                <div className="gf-input-with-icon">
                  <User size={16} className="gf-input-icon" />
                  <input
                    id="setup-name"
                    type="text"
                    className="gf-text-input"
                    placeholder="e.g., Alex"
                    maxLength={45}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError('');
                    }}
                  />
                </div>
              </div>

              <div className="gf-field">
                <span className="gf-label">Profile Picture (Optional)</span>
                <div className="gf-avatar-picker">
                  {avatarDataUrl ? (
                    <div className="gf-avatar-preview-wrap">
                      <img src={avatarDataUrl} alt="Profile preview" className="gf-avatar-preview" />
                      <button
                        type="button"
                        className="gf-avatar-remove-btn"
                        onClick={() => setAvatarDataUrl(null)}
                        title="Remove photo"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="gf-secondary-btn gf-upload-btn">
                      <ImagePlus size={15} />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Date of Birth */}
            <div className="gf-form-grid" style={{ marginTop: '1rem' }}>
              <div className="gf-field">
                <label htmlFor="setup-year" className="gf-label">
                  Birth Year
                </label>
                <select
                  id="setup-year"
                  className="gf-select"
                  value={year}
                  onChange={handleYearChange}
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
                <label htmlFor="setup-month" className="gf-label">
                  Birth Month
                </label>
                <select
                  id="setup-month"
                  className="gf-select"
                  value={month}
                  onChange={handleMonthChange}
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
                <label htmlFor="setup-day" className="gf-label">
                  Birth Date
                </label>
                <select
                  id="setup-day"
                  className="gf-select"
                  value={day}
                  onChange={(e) => {
                    setDay(e.target.value);
                    setError('');
                  }}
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

            {/* Preferred Birthday Theme */}
            <div className="gf-field" style={{ marginTop: '1rem', marginBottom: '1.15rem' }}>
              <span className="gf-label">Preferred Birthday Universe</span>
              <div className="gf-theme-mini-grid">
                {BIRTHDAY_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setThemeId(theme.id)}
                    className={`gf-theme-mini-card ${themeId === theme.id ? 'is-selected' : ''}`}
                  >
                    <span
                      className="gf-theme-swatch"
                      style={{
                        background: `linear-gradient(135deg, ${theme.primaryHex}, ${theme.secondaryHex})`,
                      }}
                    />
                    <div>
                      <div className="gf-theme-mini-name">{theme.name}</div>
                      <div className="gf-theme-mini-badge">{theme.badge}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="gf-error-banner" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="gf-setup-actions">
              <button
                type="submit"
                className="gf-primary-btn"
                disabled={isSubmitting}
              >
                <Cake size={18} />
                {isSubmitting ? 'Creating Birthday Universe...' : 'Create My Birthday Room'}
              </button>

              <button
                type="button"
                className="gf-secondary-btn"
                style={{ height: 50, padding: '0 1.4rem' }}
                disabled={isSubmitting}
                onClick={() => handleAction('age')}
              >
                <Compass size={17} />
                Discover My Age &amp; Journey
              </button>
            </div>

            <div className="gf-form-privacy">
              <Lock size={13} style={{ flexShrink: 0 }} />
              <span>
                <Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />
                Supports leap years and birth years from {MIN_BIRTH_YEAR} onwards.
              </span>
            </div>
          </form>
        </FloatingCard3D>
      </div>
    </section>
  );
}
