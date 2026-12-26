import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Confetti from './components/Confetti.jsx';
import Door from './components/Door.jsx';
import Garland from './components/Garland.jsx';
import GiftModal from './components/GiftModal.jsx';
import PendingModal from './components/PendingModal.jsx';
import Snowfall from './components/Snowfall.jsx';
import Stars from './components/Stars.jsx';
import StatusPanel from './components/StatusPanel.jsx';
import { formatDate, isUnlocked, makeNow, parseLocalDate, readLaunchParams, toDateKey } from './lib/dates.js';
import { loadAdventConfig } from './lib/loadConfig.js';
import { loadOpened, loadSoundOn, saveOpened, saveSoundOn } from './lib/storage.js';
import { playChime } from './lib/sound.js';

function SoundIcon({ on }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" fillOpacity={on ? 0.2 : 0} />
      {on ? (
        <>
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
        </>
      ) : (
        <>
          <path d="M16 9.5l5 5" />
          <path d="M21 9.5l-5 5" />
        </>
      )}
    </svg>
  );
}

function WinterLandscape() {
  return (
    <div className="landscape" aria-hidden="true">
      <svg viewBox="0 0 1440 260" preserveAspectRatio="none">
        <path
          d="M0,168 C180,118 330,188 560,160 C800,130 980,190 1180,150 C1300,128 1380,142 1440,120 L1440,260 L0,260 Z"
          fill="rgba(126, 150, 224, 0.15)"
        />
        <path
          d="M0,210 C220,170 430,226 680,200 C920,176 1150,228 1440,190 L1440,260 L0,260 Z"
          fill="rgba(160, 180, 240, 0.13)"
        />
        <path
          d="M0,238 C260,216 520,246 800,230 C1060,216 1280,244 1440,228 L1440,260 L0,260 Z"
          fill="rgba(224, 232, 255, 0.12)"
        />
      </svg>
    </div>
  );
}

/** Подбирает число колонок и ширину финального окошка под количество дней из конфига. */
function getCalendarLayout(count) {
  if (count <= 1) {
    return { cols: 1, colsWide: 1, finalSpan: 1, finalSpanWide: 1 };
  }
  if (count === 2) {
    return { cols: 2, colsWide: 2, finalSpan: 1, finalSpanWide: 1 };
  }

  const regular = count - 1;
  let colsWide = 4;
  let finalSpanWide = 2;

  // Ищем колонки, в которых последнее окошко ровно закрывает ряд:
  // одно занимает последнюю колонку, два — две последние.
  for (const cols of [4, 3, 5]) {
    const remaining = cols - (regular % cols);
    if (remaining === 1) {
      colsWide = cols;
      finalSpanWide = 1;
      break;
    }
    if (remaining === 2) {
      colsWide = cols;
      finalSpanWide = 2;
      break;
    }
  }

  return { cols: 2, colsWide, finalSpan: 2, finalSpanWide };
}

function AdventCalendar({ config }) {
  const gifts = useMemo(
    () => [...config.gifts].sort((a, b) => a.day - b.day || a.date.localeCompare(b.date)),
    [config],
  );
  const layout = useMemo(() => getCalendarLayout(gifts.length), [gifts.length]);
  const firstDate = gifts.length > 0 ? gifts[0].date : null;

  // ?preview=1 — открыть всё, ?date=YYYY-MM-DD — притвориться, что сегодня эта дата.
  const { preview, simulatedDate } = useMemo(() => readLaunchParams(), []);

  const [now, setNow] = useState(() => makeNow(simulatedDate));

  useEffect(() => {
    setNow(makeNow(simulatedDate));
    const intervalId = window.setInterval(() => setNow(makeNow(simulatedDate)), 1000);
    return () => window.clearInterval(intervalId);
  }, [simulatedDate]);

  const todayKey = simulatedDate ?? toDateKey(now);

  const [opened, setOpened] = useState(loadOpened);
  const openedSet = useMemo(() => new Set(opened), [opened]);
  const [activeGift, setActiveGift] = useState(null);
  const [pendingGift, setPendingGift] = useState(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [toast, setToast] = useState(null);
  const [shakeDay, setShakeDay] = useState(null);
  const [soundOn, setSoundOn] = useState(loadSoundOn);
  const timersRef = useRef({ toast: 0, shake: 0 });

  useEffect(
    () => () => {
      window.clearTimeout(timersRef.current.toast);
      window.clearTimeout(timersRef.current.shake);
    },
    [],
  );

  const showToast = useCallback((text) => {
    window.clearTimeout(timersRef.current.toast);
    setToast({ id: Date.now(), text });
    timersRef.current.toast = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const handleSelect = useCallback(
    (gift) => {
      if (!isUnlocked(gift, todayKey, preview)) {
        // Перезапускаем анимацию «запертого» окошка, даже если по нему кликают подряд.
        setShakeDay(null);
        window.requestAnimationFrame(() => setShakeDay(gift.day));
        window.clearTimeout(timersRef.current.shake);
        timersRef.current.shake = window.setTimeout(() => setShakeDay(null), 600);
        showToast(`Окошко №${gift.day} откроется ${formatDate(gift.date)}`);
        return;
      }

      // Подарок ещё готовится (isReady: true): не открываем и не отмечаем открытым.
      if (gift.isReady) {
        setActiveGift(null);
        setPendingGift(gift);
        return;
      }

      setPendingGift(null);
      setActiveGift(gift);
      setConfettiKey((key) => key + 1);
      if (soundOn) playChime();

      if (!openedSet.has(gift.day)) {
        const next = [...opened, gift.day];
        setOpened(next);
        // В режиме проверки не запоминаем открытые окошки, чтобы не испортить сюрприз.
        if (!preview && !simulatedDate) saveOpened(next);
      }
    },
    [todayKey, preview, simulatedDate, opened, openedSet, showToast, soundOn],
  );

  const handleClose = useCallback(() => setActiveGift(null), []);
  const handleClosePending = useCallback(() => setPendingGift(null), []);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    saveSoundOn(next);
    if (next) playChime();
  };

  const unlockedGifts = gifts.filter((gift) => isUnlocked(gift, todayKey, preview));
  const unopenedReady = unlockedGifts.filter((gift) => !openedSet.has(gift.day) && !gift.isReady);
  const unopenedPending = unlockedGifts.filter((gift) => !openedSet.has(gift.day) && gift.isReady);
  const todayReady = unopenedReady.filter((gift) => gift.date === todayKey);
  const todayPending = unopenedPending.filter((gift) => gift.date === todayKey);
  const allOpened = gifts.length > 0 && gifts.every((gift) => openedSet.has(gift.day));
  const beforeStart = Boolean(firstDate && todayKey < firstDate);
  const nextFutureGift = gifts.find((gift) => gift.date > todayKey);

  let status;
  if (preview) {
    status = { type: 'preview' };
  } else if (allOpened) {
    status = { type: 'finale', text: config.finale };
  } else if (beforeStart && firstDate) {
    status = {
      type: 'countdown',
      label: 'До первого подарка осталось',
      target: parseLocalDate(firstDate).getTime(),
      note: `Первое окошко откроется ${formatDate(firstDate)}`,
    };
  } else if (todayReady.length > 0) {
    status = { type: 'today', days: todayReady.map((gift) => gift.day) };
  } else if (todayPending.length > 0) {
    status = { type: 'pending', today: true, days: todayPending.map((gift) => gift.day) };
  } else if (unopenedReady.length > 0) {
    status = { type: 'missed', days: unopenedReady.map((gift) => gift.day) };
  } else if (unopenedPending.length > 0) {
    status = { type: 'pending', today: false, days: unopenedPending.map((gift) => gift.day) };
  } else if (nextFutureGift) {
    status = {
      type: 'countdown',
      label: 'Следующий подарок откроется через',
      target: parseLocalDate(nextFutureGift.date).getTime(),
      note: `${formatDate(nextFutureGift.date)} — не пропусти!`,
    };
  } else {
    status = { type: 'finale', text: config.finale };
  }

  const getDoorState = (gift) => {
    if (!isUnlocked(gift, todayKey, preview)) return 'locked';
    if (openedSet.has(gift.day)) return 'opened';
    if (gift.isReady) return 'preparing';
    return gift.date === todayKey ? 'today' : 'available';
  };

  const soundLabel = soundOn ? 'Выключить звук' : 'Включить звук';

  return (
    <div className="app">
      <div className="sky" aria-hidden="true" />
      <WinterLandscape />
      <Snowfall />
      <Stars />
      <Garland />

      {preview && <div className="preview-flag">предпросмотр</div>}

      <button
        type="button"
        className={`sound-toggle${soundOn ? ' is-on' : ''}`}
        onClick={handleToggleSound}
        aria-label={soundLabel}
        aria-pressed={soundOn}
        title={soundLabel}
      >
        <SoundIcon on={soundOn} />
      </button>

      <main className="page">
        <header className="hero">
          <p className="hero__eyebrow">
            <span className="hero__sparkle" aria-hidden="true">✦</span>
            {config.eyebrow}
            <span className="hero__sparkle" aria-hidden="true">✦</span>
          </p>
          <h1 className="hero__title">{config.title}</h1>
          <p className="hero__subtitle">{config.subtitle}</p>
        </header>

        <section className="calendar" aria-label="Новогодний календарь подарков">
          <div
            className="doors"
            data-cols={layout.cols}
            data-cols-wide={layout.colsWide}
            style={{
              '--cols': String(layout.cols),
              '--cols-wide': String(layout.colsWide),
              '--final-span': String(layout.finalSpan),
              '--final-span-wide': String(layout.finalSpanWide),
              '--final-ratio-mobile': layout.finalSpan === 2 ? '1.95 / 1' : '1 / 1.08',
              '--final-ratio-wide': layout.finalSpanWide === 2 ? '1.95 / 1' : '1 / 1.08',
            }}
          >
            {gifts.map((gift, index) => (
              <Door
                key={gift.day}
                gift={gift}
                state={getDoorState(gift)}
                index={index}
                isFinal={index === gifts.length - 1}
                shaking={shakeDay === gift.day}
                onSelect={handleSelect}
              />
            ))}
          </div>

          <StatusPanel status={status} nowMs={now.getTime()} />
        </section>

        <footer className="footer">
          <span className="footer__line" aria-hidden="true" />
          <p>{config.signature}</p>
          <span className="footer__line" aria-hidden="true" />
        </footer>
      </main>

      <GiftModal
        gift={activeGift}
        isLast={Boolean(activeGift) && activeGift === gifts[gifts.length - 1]}
        finale={config.finale}
        onClose={handleClose}
      />
      <PendingModal gift={pendingGift} onClose={handleClosePending} />
      <Confetti fireKey={confettiKey} />

      {toast && (
        <div key={toast.id} className="toast" role="status" aria-live="polite">
          <span className="toast__icon" aria-hidden="true">🔒</span>
          <span className="toast__text">{toast.text}</span>
        </div>
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <div className="sky" aria-hidden="true" />
      <div className="boot__content">
        <span className="boot__spinner" aria-hidden="true">✦</span>
        <p>Загружаем подарки…</p>
      </div>
    </div>
  );
}

function ConfigError({ message, onRetry }) {
  return (
    <div className="boot">
      <div className="sky" aria-hidden="true" />
      <div className="boot__content boot__content--error">
        <span className="boot__emoji" aria-hidden="true">🔌</span>
        <h1>Не получилось загрузить подарки</h1>
        <p>
          Проверь файл <code>config.js</code> рядом с сайтом: в нём должен быть объект{' '}
          <code>window.ADVENT_CONFIG</code>.
        </p>
        <p className="boot__detail">{message}</p>
        <button type="button" className="btn-gold boot__retry" onClick={onRetry}>
          Попробовать снова
        </button>
      </div>
    </div>
  );
}

/** Загружает config.js при каждом открытии страницы и только потом показывает календарь. */
export default function App() {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setConfig(null);

    loadAdventConfig()
      .then((loaded) => {
        if (!cancelled) setConfig(loaded);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError?.message || 'Неизвестная ошибка');
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (error) {
    return <ConfigError message={error} onRetry={() => setAttempt((value) => value + 1)} />;
  }

  if (!config) {
    return <LoadingScreen />;
  }

  return <AdventCalendar config={config} />;
}
