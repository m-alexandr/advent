import { formatDate } from './dates.js';

const CONFIG_FILENAME = 'config.js';
const LOAD_TIMEOUT_MS = 8000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_HINT = 'Подарок уже ждёт тебя дома — оглянись по сторонам ✨';

/** «1 день», «2 дня», «5 дней» — для подстановки {days}. */
function pluralDays(count) {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return `${count} дней`;
  if (mod10 === 1) return `${count} день`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} дня`;
  return `${count} дней`;
}

/**
 * Приводим конфиг к предсказуемому виду и понятно ругаемся, если в нём что-то не так.
 *
 * Количество дней всегда равно числу подарков в массиве gifts: подарки сортируются
 * по дате, после чего им присваиваются номера 1…N. Поле day в config.js не нужно.
 */
function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('В config.js нет объекта window.ADVENT_CONFIG');
  }

  const prepared = (Array.isArray(raw.gifts) ? raw.gifts : [])
    .filter((gift) => gift && typeof gift === 'object')
    .map((gift, index) => ({
      order: index,
      declaredDay: Number.isFinite(Number(gift.day)) && Number(gift.day) > 0 ? Number(gift.day) : null,
      date: String(gift.date ?? ''),
      emoji: gift.emoji || '🎁',
      title: String(gift.title ?? ''),
      tagline: String(gift.tagline ?? ''),
      text: String(gift.text ?? ''),
      hint: String(gift.hint || DEFAULT_HINT),
      isReady: Boolean(gift.isReady),
    }))
    .filter((gift) => gift.title && DATE_RE.test(gift.date));

  if (prepared.length === 0) {
    throw new Error('В config.js не найдено ни одного подарка с полями date и title');
  }

  prepared.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      (a.declaredDay ?? a.order + 1) - (b.declaredDay ?? b.order + 1) ||
      a.order - b.order,
  );

  const gifts = prepared.map((gift, index) => ({
    day: index + 1,
    date: gift.date,
    emoji: gift.emoji,
    title: gift.title,
    tagline: gift.tagline,
    text: gift.text,
    hint: gift.hint,
    isReady: gift.isReady,
  }));

  const tokens = {
    count: String(gifts.length),
    days: pluralDays(gifts.length),
    start: formatDate(gifts[0].date),
    end: formatDate(gifts[gifts.length - 1].date),
  };

  const fill = (value) =>
    String(value ?? '').replace(/\{(count|days|start|end)\}/g, (_, key) => tokens[key]);

  return {
    eyebrow: fill(raw.eyebrow),
    title: fill(raw.title || 'С Новым годом!'),
    subtitle: fill(raw.subtitle),
    finale: fill(raw.finale),
    signature: fill(raw.signature),
    gifts: gifts.map((gift) => ({
      ...gift,
      title: fill(gift.title),
      tagline: fill(gift.tagline),
      text: fill(gift.text),
      hint: fill(gift.hint),
    })),
  };
}

/** Уникальный адрес при каждом открытии: браузер и CDN видят новый файл, а не копию из кэша. */
function makeFreshConfigUrl() {
  const url = new URL(`./${CONFIG_FILENAME}`, document.baseURI);
  url.searchParams.set('v', `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  return url.href;
}

/** Убираем прошлый тег и старый результат, чтобы не подхватить устаревшие данные. */
function clearPreviousConfig() {
  document.querySelectorAll('script[data-advent-config]').forEach((node) => node.remove());
  try {
    delete window.ADVENT_CONFIG;
  } catch {
    window.ADVENT_CONFIG = undefined;
  }
}

function loadViaScriptTag(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.dataset.adventConfig = 'true';
    script.onload = () => {
      script.remove();
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`Не удалось загрузить ${CONFIG_FILENAME}. Проверь, что файл лежит рядом с index.html`));
    };
    document.head.appendChild(script);
  });
}

/**
 * На http(s) скачиваем config.js через fetch с cache: 'no-store' и уникальным адресом —
 * так файл не отдаётся из кэша браузера, прокси или CDN. Если fetch недоступен
 * (например, сайт открыт с диска по file://), загружаем обычным <script> с тем же
 * уникальным адресом.
 */
async function loadFreshConfig() {
  clearPreviousConfig();

  const canFetch = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  if (canFetch) {
    const url = makeFreshConfigUrl();
    let response = null;
    try {
      response = await fetch(url, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });
    } catch {
      response = null;
    }

    if (response && response.ok) {
      const source = await response.text();
      try {
        // Выполняем исходник config.js как обычный скрипт: он выставляет window.ADVENT_CONFIG.
        new Function(`${source}\n//# sourceURL=${url}`)();
      } catch (error) {
        throw new Error(`Ошибка в ${CONFIG_FILENAME}: ${error?.message || error}`);
      }
      return normalizeConfig(window.ADVENT_CONFIG);
    }
  }

  await loadViaScriptTag(makeFreshConfigUrl());
  return normalizeConfig(window.ADVENT_CONFIG);
}

export function loadAdventConfig() {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return Promise.reject(new Error('Нет доступа к странице'));
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const timerId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`Файл ${CONFIG_FILENAME} не загрузился за ${LOAD_TIMEOUT_MS / 1000} секунд`));
    }, LOAD_TIMEOUT_MS);

    loadFreshConfig().then(
      (config) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timerId);
        resolve(config);
      },
      (error) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timerId);
        reject(error);
      },
    );
  });
}
