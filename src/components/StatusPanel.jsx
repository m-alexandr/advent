import { formatCountdown } from '../lib/dates.js';

/** «№2 и №3» / «№2, №3 и №4». */
function formatDayList(days) {
  const labels = days.map((day) => `№${day}`);
  if (labels.length <= 1) return labels.join('');
  return `${labels.slice(0, -1).join(', ')} и ${labels[labels.length - 1]}`;
}

/** Нижний блок: что происходит сегодня, обратный отсчёт или финальное поздравление. */
export default function StatusPanel({ status, nowMs }) {
  if (!status) return null;

  if (status.type === 'preview') {
    return (
      <div className="status status--preview">
        <span className="status__badge">режим предпросмотра</span>
        <p className="status__text">
          Все окошки открыты для проверки. Без <code>?preview=1</code> Ксения увидит запертые дни до их даты.
          Подарки с <code>isReady: true</code> показывают состояние «готовится».
        </p>
        <p className="status__note">
          Проверить конкретный день: добавь к адресу <code>?date=2026-12-29</code>
        </p>
      </div>
    );
  }

  if (status.type === 'finale') {
    return (
      <div className="status status--finale">
        <span className="status__ornament" aria-hidden="true">✦</span>
        <p className="status__finale-text">{status.text}</p>
      </div>
    );
  }

  if (status.type === 'today') {
    return (
      <div className="status status--today">
        <span className="status__icon" aria-hidden="true">✨</span>
        <div>
          <p className="status__title">Сегодня тебя ждёт подарок {formatDayList(status.days)}</p>
          <p className="status__text">Нажми на золотое окошко — внутри подсказка, где его искать.</p>
        </div>
      </div>
    );
  }

  if (status.type === 'missed') {
    return (
      <div className="status status--missed">
        <span className="status__icon" aria-hidden="true">🎁</span>
        <div>
          <p className="status__title">Тебя ещё ждут подарки {formatDayList(status.days)}</p>
          <p className="status__text">Эти окошки уже открыты — загляни в них, когда будет минутка.</p>
        </div>
      </div>
    );
  }

  if (status.type === 'pending') {
    const list = formatDayList(status.days);
    const plural = status.days.length > 1;
    const who = status.today
      ? plural
        ? 'Сегодняшние подарки'
        : 'Сегодняшний подарок'
      : plural
        ? 'Подарки'
        : 'Подарок';
    const verb = plural ? 'готовятся' : 'готовится';
    return (
      <div className="status status--pending">
        <span className="status__icon" aria-hidden="true">⏳</span>
        <div>
          <p className="status__title">
            {who} {list} ещё {verb}
          </p>
          <p className="status__text">
            Я уже заканчиваю последние приготовления — загляни чуть позже и обнови страницу ✨
          </p>
        </div>
      </div>
    );
  }

  if (status.type === 'countdown') {
    const remaining = Math.max(0, status.target - nowMs);
    return (
      <div className="status status--countdown">
        <p className="status__label">{status.label}</p>
        <p className="status__timer">{formatCountdown(remaining)}</p>
        <p className="status__note">{status.note}</p>
      </div>
    );
  }

  return null;
}
