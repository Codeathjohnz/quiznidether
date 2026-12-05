import { useEffect, useRef } from 'react';

const W = 600;
const H = 160;
const MIN_INK = 60; // a real signature, not a single dot / tap

/**
 * Draw-your-signature box (mouse, pen or finger). Calls onChange(pngDataUrl) after each stroke once there is
 * enough ink, or onChange(null) when cleared.
 */
export default function SignaturePad({ value, onChange, label }) {
  const canvas = useRef(null);
  const pad = useRef({ drawing: false, last: null, ink: 0 });

  // Cleared from outside (value set back to null): wipe the drawing.
  useEffect(() => {
    if (value) return;
    const c = canvas.current;
    c.getContext('2d').clearRect(0, 0, W, H);
    pad.current.ink = 0;
  }, [value]);

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const down = (e) => {
    e.preventDefault();
    canvas.current.setPointerCapture?.(e.pointerId);
    const p = point(e);
    pad.current.drawing = true;
    pad.current.last = p;
    const ctx = canvas.current.getContext('2d');
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  };

  const move = (e) => {
    const s = pad.current;
    if (!s.drawing) return;
    e.preventDefault();
    const p = point(e);
    const ctx = canvas.current.getContext('2d');
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(s.last.x, s.last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    s.ink += Math.hypot(p.x - s.last.x, p.y - s.last.y);
    s.last = p;
  };

  const up = () => {
    const s = pad.current;
    if (!s.drawing) return;
    s.drawing = false;
    onChange(s.ink >= MIN_INK ? canvas.current.toDataURL('image/png') : null);
  };

  const clear = () => {
    canvas.current.getContext('2d').clearRect(0, 0, W, H);
    pad.current.ink = 0;
    onChange(null);
  };

  return (
    <div className={`sig-pad ${value ? 'sig-done' : ''}`}>
      <canvas ref={canvas} width={W} height={H} aria-label={label || 'Signature box'}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
      {!value && <span className="sig-hint">✍️ Sign here</span>}
      <div className="sig-foot">
        <span className="small">{value ? '✅ Signed' : 'Use your mouse or finger to sign'}</span>
        <button type="button" className="btn btn-sm" onClick={clear}>Clear</button>
      </div>
    </div>
  );
}
