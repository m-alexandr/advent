const OPENED_KEY = 'ksenia-advent-opened-v1';
const SOUND_KEY = 'ksenia-advent-sound-v1';

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Приватный режим или переполненное хранилище — просто живём без сохранения.
  }
}

export function loadOpened() {
  const value = read(OPENED_KEY, []);
  return Array.isArray(value) ? value.filter((day) => Number.isFinite(day)) : [];
}

export function saveOpened(days) {
  write(OPENED_KEY, Array.from(new Set(days)));
}

export function loadSoundOn() {
  return read(SOUND_KEY, false) === true;
}

export function saveSoundOn(on) {
  write(SOUND_KEY, Boolean(on));
}
