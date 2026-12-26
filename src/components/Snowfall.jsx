import { useEffect, useRef } from 'react';

function createFlake(width, height) {
  const radius = 1.1 + Math.random() * 2.9;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius,
    speed: 0.35 + radius * 0.22 + Math.random() * 0.35,
    drift: (Math.random() - 0.5) * 0.32,
    phase: Math.random() * Math.PI * 2,
    wobble: 0.25 + Math.random() * 0.55,
    alpha: 0.35 + Math.random() * 0.5,
  };
}

/** Мягкий падающий снег на canvas. При prefers-reduced-motion — статичная картинка. */
export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = 0;
    let lastTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 30 : 52;
      flakes = Array.from({ length: count }, () => createFlake(width, height));
    };

    const render = (dt, animate) => {
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        if (animate) {
          flake.y += flake.speed * dt;
          flake.phase += 0.012 * dt;
          flake.x += Math.sin(flake.phase) * flake.wobble * 0.45 * dt + flake.drift * dt;
          if (flake.y - flake.radius > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x < -12) flake.x = width + 10;
          if (flake.x > width + 12) flake.x = -10;
        }

        ctx.beginPath();
        ctx.globalAlpha = flake.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.globalAlpha = flake.alpha * 0.35;
        ctx.arc(flake.x - flake.radius * 0.3, flake.y - flake.radius * 0.3, flake.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time) => {
      const dt = Math.min(34, time - lastTime || 16.67) / 16.67;
      lastTime = time;
      render(dt, true);
      rafId = window.requestAnimationFrame(loop);
    };

    const start = () => {
      resize();
      if (reduceMotion) {
        render(0, false);
        return;
      }
      window.cancelAnimationFrame(rafId);
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(loop);
    };

    start();
    window.addEventListener('resize', start);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', start);
    };
  }, []);

  return <canvas ref={canvasRef} className="snow" aria-hidden="true" />;
}
