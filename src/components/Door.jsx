import { formatDate } from '../lib/dates.js';

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.6" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5c.6 4.9 2.6 7 7.5 7.5-4.9.6-6.9 2.6-7.5 7.5-.6-4.9-2.6-6.9-7.5-7.5 4.9-.5 6.9-2.6 7.5-7.5Z" />
      <path d="M18.6 15.2c.25 2 .95 2.7 2.9 2.9-1.95.25-2.65.95-2.9 2.9-.25-1.95-.95-2.65-2.9-2.9 1.95-.2 2.65-.9 2.9-2.9Z" opacity=".7" />
    </svg>
  );
}

function HourglassIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 3.5h11M6.5 20.5h11" />
      <path d="M8 3.5c0 4.3 1.9 6.4 4 8.5-2.1 2.1-4 4.2-4 8.5" />
      <path d="M16 3.5c0 4.3-1.9 6.4-4 8.5 2.1 2.1 4 4.2 4 8.5" />
      <path d="M9.8 17.6h4.4" />
    </svg>
  );
}

/**
 * Окошко календаря.
 * state: 'locked' | 'today' | 'available' | 'preparing' | 'opened'
 */
export default function Door({ gift, state, index, isFinal, shaking, onSelect }) {
  const isLocked = state === 'locked';
  const isPreparing = state === 'preparing';
  const isOpened = state === 'opened';
  const isToday = state === 'today';
  const dateLabel = formatDate(gift.date);

  const actionLabel = isLocked
    ? `Окошко откроется ${dateLabel}`
    : isPreparing
      ? 'Подарок ещё готовится, загляни позже'
      : isOpened
        ? 'Открыть открытку ещё раз'
        : 'Открыть подарок';

  const classes = ['door', `door--${state}`];
  if (shaking) classes.push('door--shake');
  if (isFinal) classes.push('door--final');

  return (
    <div className={`door-wrap${isFinal ? ' door-wrap--final' : ''}`} style={{ '--i': index }}>
      <button
        type="button"
        className={classes.join(' ')}
        onClick={() => onSelect(gift)}
        aria-label={`День ${gift.day}, ${dateLabel}. ${actionLabel}`}
      >
        <span className="door__shine" aria-hidden="true" />

        <span className="door__top">
          <span className="door__labels">
            <span className="door__label">День {gift.day}</span>
            {isToday && <span className="door__today">сегодня</span>}
            {isFinal && !isPreparing && <span className="door__final-tag">финал</span>}
          </span>
          <span className="door__status" aria-hidden="true">
            {isLocked ? <LockIcon /> : isPreparing ? <HourglassIcon /> : isOpened ? <CheckIcon /> : <SparkleIcon />}
          </span>
        </span>

        <span className="door__center" aria-hidden="true">
          {isOpened ? (
            <span className="door__emoji">{gift.emoji}</span>
          ) : (
            <span className="door__num">{String(gift.day).padStart(2, '0')}</span>
          )}
        </span>

        <span className="door__bottom">
          <span className="door__date">{dateLabel}</span>
          <span className="door__action">
            {isLocked ? 'заперто' : isPreparing ? 'готовится' : isOpened ? 'открыто' : 'открыть'}
          </span>
        </span>
      </button>
    </div>
  );
}
