const CLICK_FREQUENCY = 660;
const CLICK_DURATION_SECONDS = 0.07;
const CLICK_ATTACK_SECONDS = 0.008;
const CLICK_VOLUME = 0.08;
const START_OFFSET_SECONDS = 0.004;

let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let activeOscillator: OscillatorNode | null = null;
let activeGain: GainNode | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new window.AudioContext();
    masterGain = audioContext.createGain();
    compressor = audioContext.createDynamicsCompressor();

    // A fixed master chain makes repeated UI feedback sound more uniform
    // across browsers without making the click loud or fatiguing.
    masterGain.gain.setValueAtTime(0.9, audioContext.currentTime);
    compressor.threshold.setValueAtTime(-18, audioContext.currentTime);
    compressor.knee.setValueAtTime(12, audioContext.currentTime);
    compressor.ratio.setValueAtTime(4, audioContext.currentTime);
    compressor.attack.setValueAtTime(0.003, audioContext.currentTime);
    compressor.release.setValueAtTime(0.08, audioContext.currentTime);
    masterGain.connect(compressor);
    compressor.connect(audioContext.destination);
  }

  return audioContext;
}

function playTone(context: AudioContext): void {
  if (context.state === 'closed' || !masterGain) return;

  const now = context.currentTime;
  if (activeOscillator && activeGain) {
    activeGain.gain.cancelScheduledValues(now);
    activeGain.gain.setTargetAtTime(0.0001, now, 0.0015);
    try {
      activeOscillator.stop(now + 0.005);
    } catch {
      // The oscillator may already have completed between clicks.
    }
  }

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startAt = now + START_OFFSET_SECONDS;
  const endAt = startAt + CLICK_DURATION_SECONDS;

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(CLICK_FREQUENCY, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(CLICK_VOLUME, startAt + CLICK_ATTACK_SECONDS);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(startAt);
  oscillator.stop(endAt);
  activeOscillator = oscillator;
  activeGain = gain;

  oscillator.addEventListener('ended', () => {
    if (activeOscillator === oscillator) {
      activeOscillator = null;
      activeGain = null;
    }
  }, { once: true });
}

/** Plays a short, quiet confirmation sound for deliberate canvas selections. */
export function playCanvasClickSound(): void {
  if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    const context = getAudioContext();
    if (context.state === 'suspended') {
      // Schedule during the original user gesture. The sound starts as soon
      // as the browser resumes the context instead of waiting for a promise.
      void context.resume().catch(() => undefined);
    }

    playTone(context);
  } catch {
    // Audio is an enhancement and must never interfere with the form flow.
  }
}
