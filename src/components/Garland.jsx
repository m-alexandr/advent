const BULBS = [
  { x: 8.33, color: '#ffd86b', glow: 'rgba(255, 216, 107, 0.75)', delay: '0s' },
  { x: 25, color: '#ff7b7b', glow: 'rgba(255, 123, 123, 0.7)', delay: '-0.5s' },
  { x: 41.67, color: '#7fe6d8', glow: 'rgba(127, 230, 216, 0.65)', delay: '-1s' },
  { x: 58.33, color: '#ffd86b', glow: 'rgba(255, 216, 107, 0.75)', delay: '-1.5s' },
  { x: 75, color: '#ffa3c8', glow: 'rgba(255, 163, 200, 0.7)', delay: '-2s' },
  { x: 91.67, color: '#9db9ff', glow: 'rgba(157, 185, 255, 0.7)', delay: '-2.5s' },
];

/** Гирлянда из шести лампочек: провод — SVG, лампочки — HTML поверх, чтобы не искажались. */
export default function Garland() {
  return (
    <div className="garland" aria-hidden="true">
      <svg className="garland__wire" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d="M0,10 Q8.33,80 16.67,10 Q25,80 33.33,10 Q41.67,80 50,10 Q58.33,80 66.67,10 Q75,80 83.33,10 Q91.67,80 100,10"
          fill="none"
          stroke="rgba(255, 228, 170, 0.38)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map((bulb) => (
        <span
          key={bulb.x}
          className="garland__bulb"
          style={{ left: `${bulb.x}%`, '--bulb': bulb.color, '--glow': bulb.glow, '--delay': bulb.delay }}
        >
          <span className="garland__socket" />
        </span>
      ))}
    </div>
  );
}
