import { useEffect, useRef } from 'react';

const COLORS = ['#ffd98a', '#ffb86b', '#ff7b7b', '#ff9ac2', '#8fe6d8', '#9db9ff', '#fff4d9', '#f7c948'];

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function makePiece({ x, y, angleDeg, speed, rain = false }) {
  const shapeRoll = Math.random();
  const shape = shapeRoll < 0.5 ? 'rect' : shapeRoll < 0.8 ? 'ribbon' : 'circle';
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    gravity: rain ? 0.03 : 0.23,
    drag: rain ? 0.995 : 0.988,
    width: shape === 'circle' ? randomBetween(5, 9) : randomBetween(6, 10),
    height: shape === 'circle' ? randomBetween(5, 9) : shape === 'ribbon' ? randomBetween(12, 18) : randomBetween(6, 10),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape,
    rotation: randomBetween(0, Math.PI * 2),
    rotationSpeed: randomBetween(-0.24, 0.24),
    flip: randomBetween(0, Math.PI * 2),
    flipSpeed: randomBetween(0.08, 0.2),
    life: 1,
    decay: rain ? randomBetween(0.003, 0.005) : randomBetween(0.005, 0.008),
  };
}

/** Конфетти на canvas: два залпа из нижних углов + дождик сверху. */
export default function Confetti({ fireKey }) {
  const canvasRef = useRef(null);
  const spawnRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let running = false;
    let lastTime = 0;
    const pieces = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const draw = (dt) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = pieces.length - 1; i >= 0; i -= 1) {
        const piece = pieces[i];
        piece.vx *= Math.pow(piece.drag, dt);
        piece.vy = piece.vy * Math.pow(piece.drag, dt) + piece.gravity * dt;
        piece.x += piece.vx * dt;
        piece.y += piece.vy * dt;
        piece.rotation += piece.rotationSpeed * dt;
        piece.flip += piece.flipSpeed * dt;
        piece.life -= piece.decay * dt;

        if (piece.life <= 0 || piece.y > height + 40 || piece.x < -80 || piece.x > width + 80) {
          pieces.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, piece.life * 2.4));
        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.rotation);
        ctx.fillStyle = piece.color;

        if (piece.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, piece.width / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const squash = Math.max(0.25, Math.abs(Math.cos(piece.flip)));
          ctx.scale(1, squash);
          ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        }

        ctx.restore();
      }
    };

    const tick = (time) => {
      const dt = Math.min(32, time - lastTime || 16.67) / 16.67;
      lastTime = time;
      draw(dt);

      if (pieces.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const startLoop = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    spawnRef.current = () => {
      if (reduceMotion) return;

      const splashCount = width < 600 ? 24 : 40;
      for (let i = 0; i < splashCount; i += 1) {
        pieces.push(makePiece({ x: -6, y: height * 0.92, angleDeg: randomBetween(-82, -48), speed: randomBetween(11, 20) }));
        pieces.push(makePiece({ x: width + 6, y: height * 0.92, angleDeg: randomBetween(-132, -98), speed: randomBetween(11, 20) }));
      }

      const rainCount = width < 600 ? 16 : 28;
      for (let i = 0; i < rainCount; i += 1) {
        pieces.push(
          makePiece({
            x: randomBetween(0, width),
            y: randomBetween(-36, -8),
            angleDeg: randomBetween(72, 108),
            speed: randomBetween(2.5, 5.5),
            rain: true,
          }),
        );
      }

      startLoop();
    };

    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      spawnRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (fireKey > 0) {
      spawnRef.current?.();
    }
  }, [fireKey]);

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
}
