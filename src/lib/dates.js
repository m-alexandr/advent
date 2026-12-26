const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

/** Локальная полночь для строки вида "2026-12-27". */
export function parseLocalDate(dateStr) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

/** Ключ даты в локальном времени: "2026-12-27". */
export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** "2026-12-27" → "27 декабря" (или "27 декабря 2026"). */
export function formatDate(dateStr, { withYear = false } = {}) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  const result = `${day} ${MONTHS_GENITIVE[month - 1] ?? ''}`.trim();
  return withYear ? `${result} ${year}` : result;
}

/** Миллисекунды → "05:12:33" или "2 д 05:12:33". */
export function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value) => String(value).padStart(2, '0');
  const core = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days} д ${core}` : core;
}

/**
 * Секретные параметры для проверки сайта:
 *   ?preview=1        — открыть все окошки
 *   ?date=2026-12-29  — притвориться, что сегодня эта дата
 */
export function readLaunchParams() {
  if (typeof window === 'undefined') {
    return { preview: false, simulatedDate: null };
  }
  const params = new URLSearchParams(window.location.search);
  const previewParam = params.get('preview');
  const preview = previewParam !== null && previewParam !== '0' && previewParam !== 'false';

  const dateParam = params.get('date');
  let simulatedDate = null;
  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    const parsed = parseLocalDate(dateParam);
    if (!Number.isNaN(parsed.getTime()) && toDateKey(parsed) === dateParam) {
      simulatedDate = dateParam;
    }
  }
  return { preview, simulatedDate };
}

/** Текущее время; если задана симулированная дата — берём её с реальным временем суток. */
export function makeNow(simulatedDate) {
  const real = new Date();
  if (!simulatedDate) return real;
  const simulated = parseLocalDate(simulatedDate);
  simulated.setHours(real.getHours(), real.getMinutes(), real.getSeconds(), real.getMilliseconds());
  return simulated;
}

export function isUnlocked(gift, todayKey, preview) {
  return preview || todayKey >= gift.date;
}
