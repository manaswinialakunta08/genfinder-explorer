import React, { useRef, useState } from 'react';
import { ArrowUp, Hand } from 'lucide-react';

export default function TouchControlsHUD({ joystickRef, onJump, onInteract, interactLabel }) {
  const padRef = useRef(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const updateStick = (clientX, clientY) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnobOffset({ x: dx, y: dy });
    if (joystickRef?.current) {
      joystickRef.current.x = dx / maxR;
      joystickRef.current.y = dy / maxR;
    }
  };

  const resetStick = () => {
    setKnobOffset({ x: 0, y: 0 });
    if (joystickRef?.current) {
      joystickRef.current.x = 0;
      joystickRef.current.y = 0;
    }
  };

  return (
    <div className="gf-touch-hud">
      {/* Virtual Joystick */}
      <div
        ref={padRef}
        className="gf-joystick-pad"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pressure > 0) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
      >
        <div
          className="gf-joystick-knob"
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
        />
      </div>

      {/* Touch Action Buttons */}
      <div className="gf-touch-buttons">
        {interactLabel && (
          <button type="button" className="gf-touch-btn is-interact" onClick={onInteract}>
            <Hand size={16} />
            <span>Use</span>
          </button>
        )}
        <button type="button" className="gf-touch-btn" onClick={onJump} aria-label="Jump">
          <ArrowUp size={18} />
          <span>Jump</span>
        </button>
      </div>
    </div>
  );
}
