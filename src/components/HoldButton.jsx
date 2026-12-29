import { useState } from 'react';

/** Press and hold to see the whole scene as its drawing. Works by touch, mouse and keyboard. */
export default function HoldButton({ hold }) {
  const [on, setOn] = useState(false);
  const set = (v) => {
    if (v === on) return;
    setOn(v);
    hold(v);
  };
  const key = (e, v) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    set(v);
  };
  return (
    <button
      type="button"
      className="hold"
      aria-pressed={on}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      onKeyDown={(e) => key(e, true)}
      onKeyUp={(e) => key(e, false)}
      onBlur={() => set(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
      Hold to see the drawing
    </button>
  );
}
