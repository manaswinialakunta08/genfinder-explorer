import React, { useState } from 'react';
import { Check, Copy, Eye, Link2, MessageCircle, Share2 } from 'lucide-react';
import { buildShareableUrlWithFallback } from '../services/roomService.js';
import FloatingCard3D from './FloatingCard3D.jsx';

export default function InviteFriendsPanel({
  room,
  syncMode,
  onPreviewGuestView,
}) {
  const [copied, setCopied] = useState(false);
  const shareUrl = buildShareableUrlWithFallback(room, syncMode === 'live-backend');
  const displayPath = room ? `/birthday/${room.id}` : '';

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${room.hostName}'s 3D Birthday Universe`,
          text: `You're invited to celebrate ${room.hostName}'s birthday in 3D!`,
          url: shareUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopy();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `You're invited to ${room?.hostName}'s 3D Birthday Universe! Join and send a birthday wish: ${shareUrl}`
  )}`;

  return (
    <FloatingCard3D className="gf-invite-panel" maxTilt={2.2}>
      <div className="gf-invite-header">
        <div>
          <span className="gf-holo-chip">
            <Link2 size={13} />
            Invite Friends &amp; Family
          </span>
          <h3 className="gf-form-card-title" style={{ marginTop: '0.6rem' }}>
            Share Your Personal Room Link
          </h3>
          <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.88rem' }}>
            Guests can open your birthday universe directly without registration and leave wishes on your wall.
          </p>
        </div>
      </div>

      <div className="gf-invite-url-box">
        <span className="gf-invite-url-path">{displayPath}</span>
        <button type="button" className="gf-secondary-btn" onClick={handleCopy}>
          {copied ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
      </div>

      <div className="gf-invite-actions">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="gf-secondary-btn gf-whatsapp-btn"
        >
          <MessageCircle size={15} />
          Share on WhatsApp
        </a>

        <button type="button" className="gf-secondary-btn" onClick={handleNativeShare}>
          <Share2 size={15} />
          More Share Options
        </button>

        {onPreviewGuestView && (
          <button type="button" className="gf-secondary-btn" onClick={onPreviewGuestView}>
            <Eye size={15} />
            Preview Guest View
          </button>
        )}
      </div>
    </FloatingCard3D>
  );
}
