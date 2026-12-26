import { useMemo } from 'react';

const STAR_COUNT = 54;

/** Мерцающие звёзды на фоне. Позиции считаются один раз при загрузке. */
export default function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        top: Math.random() * 72,
        size: 1 + Math.random() * 2.2,
        opacity: 0.35 + Math.random() * 0.55,
        duration: 2.6 + Math.random() * 4.5,
        delay: -Math.random() * 6,
      })),
    [],
  );

  return (
    <div className="stars" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          className="star"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            '--opacity': star.opacity,
            '--duration': `${star.duration}s`,
            '--delay': `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
