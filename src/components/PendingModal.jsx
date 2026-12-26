import { formatDate } from '../lib/dates.js';
import { useModalBehavior } from '../lib/useModalBehavior.js';

/** Открытка для подарка с isReady: true — он ещё готовится, нужно немного подождать. */
export default function PendingModal({ gift, onClose }) {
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
        className="modal__panel modal__panel--pending"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pending-title"
        aria-describedby="pending-text"
      >
        <div className="modal__handle" aria-hidden="true" />

        <button ref={closeRef} type="button" className="modal__close" onClick={onClose} aria-label="Закрыть">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="modal__scroll">
          <p className="modal__meta">
            {formatDate(gift.date)} <span aria-hidden="true">·</span> день {gift.day}
          </p>

          <div className="gift-emoji gift-emoji--pending" aria-hidden="true">
            <span className="gift-emoji__ring" />
            <span className="pending-orbit" />
            <span className="gift-emoji__char pending-sand">⏳</span>
          </div>

          <p className="gift-tagline pending-tagline">совсем скоро</p>
          <h2 id="pending-title" className="gift-title">
            Подарок ещё готовится
          </h2>
          <p id="pending-text" className="gift-text">
            Я уже заканчиваю последние приготовления. Загляни сюда чуть позже и обнови страницу — как только всё
            будет готово, окошко откроется.
          </p>

          <div className="pending-progress" aria-hidden="true">
            <span />
          </div>
          <p className="pending-note">Немного терпения — сюрприз того стоит ✨</p>

          <button type="button" className="btn-gold" onClick={onClose}>
            Хорошо, загляну позже
          </button>
        </div>
      </div>
    </div>
  );
}
