import { formatDate } from '../lib/dates.js';
import { useModalBehavior } from '../lib/useModalBehavior.js';

/** Открытка с подарком: выезжает снизу на телефоне, показывается по центру на десктопе. */
export default function GiftModal({ gift, isLast, finale, onClose }) {
  const { panelRef, closeRef } = useModalBehavior(Boolean(gift), onClose);

  if (!gift) return null;

  return (
    <div
      className="modal"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-title"
        aria-describedby="gift-text"
      >
        <div className="modal__handle" aria-hidden="true" />

        <button ref={closeRef} type="button" className="modal__close" onClick={onClose} aria-label="Закрыть открытку">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="modal__scroll">
          <p className="modal__meta">
            {formatDate(gift.date)} <span aria-hidden="true">·</span> день {gift.day}
          </p>

          <div className="gift-emoji" aria-hidden="true">
            <span className="gift-emoji__ring" />
            <span className="gift-emoji__char">{gift.emoji}</span>
          </div>

          {gift.tagline && <p className="gift-tagline">{gift.tagline}</p>}
          <h2 id="gift-title" className="gift-title">
            {gift.title}
          </h2>
          <p id="gift-text" className="gift-text">
            {gift.text}
          </p>

          <section className="gift-hint" aria-label="Где искать подарок">
            <div className="gift-hint__head">
              <span className="gift-hint__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 21s6.5-5.4 6.5-11a6.5 6.5 0 1 0-13 0c0 5.6 6.5 11 6.5 11Z" />
                  <circle cx="12" cy="10" r="2.4" />
                </svg>
              </span>
              <span>Где искать</span>
            </div>
            <p className="gift-hint__text">{gift.hint}</p>
          </section>

          {isLast && finale && (
            <div className="gift-finale">
              <span className="gift-finale__heart" aria-hidden="true">❤</span>
              <p>{finale}</p>
            </div>
          )}

          <button type="button" className="btn-gold" onClick={onClose}>
            Понятно!
          </button>
        </div>
      </div>
    </div>
  );
}
