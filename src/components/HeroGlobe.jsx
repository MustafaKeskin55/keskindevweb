import React, { useEffect, useRef } from 'react';

export default function HeroGlobe() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const COUNT = 340;
    const points = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const accent = i % 17 === 0 ? 'ember' : i % 13 === 0 ? 'blue' : 'base';
      points.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, accent });
    }

    let angle = 0;
    let visible = true;
    let raf = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth || 520;
      const h = cv.clientHeight || 520;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.52;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.41;

      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const tilt = 0.28;
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);

      // Subtle latitude ring
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * 0.28, -0.18, 0, Math.PI * 2);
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

      projected.sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        const depth = (pt.z + 1) / 2;
        const alpha = 0.12 + depth * 0.78;
        const size = 1.1 + depth * 1.65;
        if (pt.accent === 'ember') {
          ctx.fillStyle = `rgba(232, 93, 42, ${Math.min(1, alpha + 0.15)})`;
        } else if (pt.accent === 'blue') {
          ctx.fillStyle = `rgba(59, 130, 246, ${Math.min(1, alpha + 0.15)})`;
        } else {
          ctx.fillStyle = `rgba(241, 245, 249, ${alpha * 0.75})`;
        }
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (!visible) return;
      angle += 0.0032;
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
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -right-16 top-1/2 h-[440px] w-[440px] -translate-y-1/2 opacity-85 sm:-right-8 sm:h-[520px] sm:w-[520px] lg:right-4 lg:h-[560px] lg:w-[560px]"
    />
  );
}
