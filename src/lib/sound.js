let audioContext = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) {
    audioContext = new AudioContextClass();
  }
  return audioContext;
}

/** Мягкий новогодний перезвон: четыре нотки, синтез через Web Audio (без файлов). */
export function playChime() {
  try {
    const context = getContext();
    if (!context) return;
    if (context.state === 'suspended') {
      context.resume();
    }

    const start = context.currentTime + 0.02;
    const notes = [659.25, 783.99, 987.77, 1318.51]; // E5, G5, B5, E6

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const at = start + index * 0.095;

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, at);

      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.11, at + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + 1.15);
    });
  } catch {
    // Звук — необязательное украшение, молча пропускаем любые сбои.
  }
}
