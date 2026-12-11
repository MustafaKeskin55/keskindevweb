import React, { useEffect, useRef, useState } from 'react';

const OB_COLORS = ['#ff8a65', '#8bd17c', '#c9a7ff', '#ff5d8f'];

export default function MiniGame() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('seyir-best')) || 0);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width;
    const H = cv.height;
    const GROUND = H - 56;

    let bestLocal = Number(localStorage.getItem('seyir-best')) || 0;
    let visible = true;
    let last = performance.now();
    let rafId = 0;

    const makeState = (mode) => ({
      mode,
      y: GROUND,
      vy: 0,
      obs: [],
      t: 0,
      speed: 300,
      spawn: 1.2,
      score: 0,
      clouds: [
        { x: 80, y: 60 },
        { x: 360, y: 40 },
        { x: 560, y: 90 }
      ],
      squash: 0
    });

    let state = makeState('idle');

    const jump = () => {
      if (state.mode === 'idle' || state.mode === 'over') {
        const wasOver = state.mode === 'over';
        state = makeState('run');
        setScore(0);
        if (wasOver) return;
      }
      if (state.y >= GROUND - 0.5) {
        state.vy = -720;
        state.squash = 0.25;
      }
    };

    const onPointer = (e) => {
      e.preventDefault();
      jump();
    };

    const onKey = (e) => {
      if (
        (e.code === 'Space' || e.code === 'ArrowUp') &&
        visible &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        const r = cv.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          e.preventDefault();
          jump();
        }
      }
    };

    cv.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);

    const rr = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    };

    const update = (dt) => {
      state.clouds.forEach((c) => {
        c.x -= dt * 20;
        if (c.x < -80) c.x = W + 40;
      });
      if (state.mode !== 'run') return;

      state.t += dt;
      state.speed += dt * 6;
      const prevFloor = Math.floor(state.score);
      state.score += dt * 10;
      const nextFloor = Math.floor(state.score);
      if (nextFloor !== prevFloor) setScore(nextFloor);

      state.vy += 2200 * dt;
      state.y = Math.min(GROUND, state.y + state.vy * dt);
      if (state.y === GROUND) state.vy = 0;
      state.squash = Math.max(0, state.squash - dt);

      state.spawn -= dt;
      if (state.spawn <= 0) {
        const h = 28 + Math.random() * 34;
        state.obs.push({
          x: W + 20,
          w: 26 + Math.random() * 18,
          h,
          c: OB_COLORS[(Math.random() * OB_COLORS.length) | 0]
        });
        state.spawn = 0.9 + Math.random() * 0.9 - Math.min(0.4, state.t / 120);
      }

      state.obs.forEach((o) => {
        o.x -= state.speed * dt;
      });
      state.obs = state.obs.filter((o) => o.x + o.w > -10);

      const px = 110;
      const pr = 20;
      for (const o of state.obs) {
        const cx = Math.max(o.x, Math.min(px, o.x + o.w));
        const cy = Math.max(GROUND - o.h, Math.min(state.y - pr, GROUND));
        if ((px - cx) ** 2 + (state.y - pr - cy) ** 2 < (pr - 3) ** 2) {
          state.mode = 'over';
          const sc = Math.floor(state.score);
          if (sc > bestLocal) {
            bestLocal = sc;
            localStorage.setItem('seyir-best', String(sc));
            setBest(sc);
          }
        }
      }
    };

    const draw = () => {
      ctx.fillStyle = '#87d3f8';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff6d6';
      ctx.beginPath();
      ctx.arc(W - 90, 70, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      state.clouds.forEach((c) => {
        rr(c.x, c.y, 76, 22, 11);
        ctx.fill();
        rr(c.x + 18, c.y - 12, 40, 24, 12);
        ctx.fill();
      });

      ctx.fillStyle = '#6cc070';
      ctx.beginPath();
      ctx.ellipse(160, GROUND + 10, 260, 70, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#5bb05f';
      ctx.beginPath();
      ctx.ellipse(520, GROUND + 10, 220, 50, 0, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = '#f2d39a';
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#1f1b16';
      ctx.fillRect(0, GROUND, W, 3);

      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1f1b16';
      state.obs.forEach((o) => {
        ctx.fillStyle = o.c;
        rr(o.x, GROUND - o.h, o.w, o.h + 2, 6);
        ctx.fill();
        ctx.stroke();
      });

      const px = 110;
      const k = state.squash * 1.2;
      ctx.save();
      ctx.translate(px, state.y);
      ctx.scale(1 - k * 0.3, 1 + k * 0.3);
      ctx.fillStyle = '#ffc53d';
      ctx.beginPath();
      ctx.arc(0, -20, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1f1b16';
      ctx.beginPath();
      ctx.arc(7, -24, 3.2, 0, Math.PI * 2);
      ctx.arc(-3, -24, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.arc(3, -16, 5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();

      if (state.mode !== 'run') {
        ctx.fillStyle = 'rgba(31, 27, 22, 0.55)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#f7f4ee';
        ctx.textAlign = 'center';
        ctx.font = '600 34px "Bricolage Grotesque", sans-serif';
        ctx.fillText(state.mode === 'over' ? `Skor ${Math.floor(state.score)}` : 'Seyir Zıpla', W / 2, H / 2 - 8);
        ctx.font = '400 17px "Bricolage Grotesque", sans-serif';
        ctx.fillText(
          state.mode === 'over' ? 'Tekrar oynamak için dokun' : 'Başlamak için dokun ya da boşluğa bas',
          W / 2,
          H / 2 + 24
        );
      }
    };

    const loop = (now) => {
      if (!visible) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      update(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    });
    io.observe(cv);
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      cv.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="rounded-[20px] border-2 border-ink bg-ink p-3 text-paper shadow-[8px_8px_0_#ffc53d]">
      <div className="flex items-center justify-between px-2 pb-3 pt-1 font-mono text-[12px] text-[#aaa398]">
        <span>seyir-zipla.exe</span>
        <span className="tabular-nums">
          Skor <b className="font-medium text-sun">{score}</b> · En iyi <b className="font-medium text-sun">{best}</b>
        </span>
      </div>
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        aria-label="Mini oyun: zıplayarak engellerden kaç"
        className="block aspect-video w-full cursor-pointer touch-manipulation rounded-[10px] bg-[#87d3f8]"
      />
      <div className="flex items-center gap-2.5 px-2 pb-1 pt-3 text-[13px] text-[#8a847a]">
        <span className="rounded-[4px] border-b-2 border-[#12110f] bg-[#3a332b] px-2 py-0.5 font-mono text-[12px] text-paper">
          Boşluk
        </span>
        <span>ya da ekrana dokun, zıpla</span>
      </div>
    </div>
  );
}
