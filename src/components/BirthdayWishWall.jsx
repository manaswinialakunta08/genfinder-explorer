import React, { useState } from 'react';
import { AlertCircle, Heart, MessageSquareHeart, Send, User } from 'lucide-react';
import FloatingCard3D from './FloatingCard3D.jsx';

export default function BirthdayWishWall({
  wishes = [],
  hostName,
  onSubmitWish,
  defaultGuestName = '',
}) {
  const [guestName, setGuestName] = useState(defaultGuestName);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSending(true);
    try {
      await onSubmitWish({ guestName, message });
      setMessage('');
    } catch (err) {
      setError(err.message || 'Unable to post your birthday wish.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="gf-wish-section">
      <div className="gf-chapter-header" style={{ marginBottom: '1.75rem' }}>
        <span className="gf-pill-badge">
          <MessageSquareHeart size={14} />
          Birthday Wish Wall
        </span>
        <h2 className="gf-chapter-title">Send Wishes to {hostName}</h2>
        <p className="gf-chapter-sub">
          No account needed — enter your name and share a heartfelt note on the floating wish wall.
        </p>
      </div>

      <div className="gf-wish-layout">
        <FloatingCard3D className="gf-form-panel" maxTilt={2.2}>
          <form onSubmit={handleSubmit} noValidate>
            <h3 className="gf-form-card-title" style={{ marginBottom: '1rem' }}>
              Write a Birthday Wish
            </h3>

            <div className="gf-field" style={{ marginBottom: '0.85rem' }}>
              <label htmlFor="wish-guest-name" className="gf-label">
                Your Name
              </label>
              <div className="gf-input-with-icon">
                <User size={15} className="gf-input-icon" />
                <input
                  id="wish-guest-name"
                  type="text"
                  className="gf-text-input"
                  placeholder="Enter your name"
                  maxLength={45}
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setError('');
                  }}
                />
              </div>
            </div>

            <div className="gf-field" style={{ marginBottom: '0.9rem' }}>
              <label htmlFor="wish-message" className="gf-label">
                Birthday Message
              </label>
              <textarea
                id="wish-message"
                className="gf-textarea"
                placeholder={`Write a warm birthday wish for ${hostName}...`}
                maxLength={240}
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setError('');
                }}
              />
              <span style={{ fontSize: '0.74rem', color: '#94a3b8', textAlign: 'right' }}>
                {message.length}/240
              </span>
            </div>

            {error && (
              <div className="gf-error-banner" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="gf-primary-btn" disabled={isSending}>
              <Send size={16} />
              {isSending ? 'Posting Wish...' : 'Post Birthday Wish'}
            </button>
          </form>
        </FloatingCard3D>

        <div className="gf-wish-wall-grid">
          {wishes.length === 0 ? (
            <FloatingCard3D className="gf-wish-empty" maxTilt={1.5}>
              <Heart size={28} color="#f472b6" style={{ marginBottom: '0.6rem' }} />
              <div style={{ fontWeight: 700, fontSize: '1.02rem', color: '#f8fafc' }}>
                Be the first to sign the wish wall!
              </div>
              <p style={{ margin: '0.35rem 0 0', color: '#94a3b8', fontSize: '0.88rem' }}>
                Wishes posted here float in {hostName}&apos;s birthday universe for everyone invited to read.
              </p>
            </FloatingCard3D>
          ) : (
            wishes.map((wish, idx) => (
              <FloatingCard3D
                key={wish.id}
                floatDelay={(idx % 5) * 0.25}
                maxTilt={3.2}
                className="gf-wish-bubble"
              >
                <div className="gf-wish-bubble-head">
                  <span className="gf-wish-author-badge">
                    <Heart size={12} />
                    {wish.guestName}
                  </span>
                  <span className="gf-wish-time">
                    {new Date(wish.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <p className="gf-wish-text">&ldquo;{wish.message}&rdquo;</p>
              </FloatingCard3D>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
