import React, { useEffect, useRef } from 'react';

export default function HeroGlobe() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const COUNT = 260;
    const points = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const accent = i % 15 === 0 ? 'ember' : i % 11 === 0 ? 'blue' : 'base';
      points.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, accent });
    }

    let angle = 0;
    let tiltX = 0.25;
    let targetTiltX = 0.25;
    let tiltZ = 0;
    let targetTiltZ = 0;
    let visible = true;
    let raf = 0;

    const onPointer = (e) => {
      if (reduced) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 0.45;
      const ny = (e.clientY / window.innerHeight - 0.5) * 0.45;
      targetTiltX = 0.25 + ny;
      targetTiltZ = nx;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth || 560;
      const h = cv.clientHeight || 560;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.52;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.4;

      // Soft atmospheric studio backlight
      const glow = ctx.createRadialGradient(cx - radius * 0.2, cy - radius * 0.15, radius * 0.1, cx, cy, radius * 1.25);
      glow.addColorStop(0, 'rgba(37, 99, 235, 0.24)');
      glow.addColorStop(0.55, 'rgba(232, 93, 42, 0.10)');
      glow.addColorStop(1, 'rgba(14, 15, 18, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(angle + tiltZ);
      const sinY = Math.sin(angle + tiltZ);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      // Orbit rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.06, radius * 0.3, -0.22, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(37, 99, 235, 0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 0.94, radius * 0.24, 0.42, 0, Math.PI * 2);
      ctx.stroke();

      const projected = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const scale = 2.4 / (2.4 - z2 * 0.75);
        return {
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          accent: p.accent
        };
      });

      // Subtle network connections between close front nodes
      const front = projected.filter((p) => p.z > 0.15);
      ctx.lineWidth = 0.7;
      for (let i = 0; i < front.length; i += 2) {
        const a = front[i];
        for (let j = i + 1; j < front.length; j += 3) {
          const b = front[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < 2400) {
            const op = (1 - d2 / 2400) * 0.22;
            ctx.strokeStyle = a.accent === 'ember' ? `rgba(232, 93, 42, ${op})` : `rgba(96, 165, 250, ${op})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      projected.sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        const depth = (pt.z + 1) / 2;
        const alpha = 0.14 + depth * 0.84;
        const size = 1.2 + depth * 1.9;
        if (pt.accent === 'ember') {
          ctx.fillStyle = `rgba(232, 93, 42, ${Math.min(1, alpha + 0.15)})`;
        } else if (pt.accent === 'blue') {
          ctx.fillStyle = `rgba(59, 130, 246, ${Math.min(1, alpha + 0.15)})`;
        } else {
          ctx.fillStyle = `rgba(241, 245, 249, ${alpha * 0.8})`;
        }
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (!visible) return;
      angle += 0.0042;
      tiltX += (targetTiltX - tiltX) * 0.06;
      tiltZ += (targetTiltZ - tiltZ) * 0.06;
      draw();
      if (!reduced) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        if (reduced) draw();
        else raf = requestAnimationFrame(loop);
      }
    });
    io.observe(cv);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -right-12 top-1/2 h-[460px] w-[460px] -translate-y-1/2 opacity-95 sm:-right-4 sm:h-[540px] sm:w-[540px] lg:right-6 lg:h-[600px] lg:w-[600px]"
    />
  );
}
