const CLICK_FREQUENCY = 660;
const CLICK_DURATION_SECONDS = 0.045;

let audioContext: AudioContext | null = null;

/** Plays a short, quiet confirmation sound for deliberate canvas selections. */
export function playCanvasClickSound(): void {
  if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    audioContext ??= new window.AudioContext();
    const context = audioContext;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(CLICK_FREQUENCY, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.035, startAt + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + CLICK_DURATION_SECONDS);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + CLICK_DURATION_SECONDS);
  } catch {
    // Audio is an enhancement and must never interfere with the form flow.
  }
}
