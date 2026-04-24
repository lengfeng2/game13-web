import { ref } from 'vue';

export enum SoundType {
  DRAW = 'draw',
  DISCARD = 'discard',
  PENG = 'peng',
  GANG = 'gang',
  HU = 'hu',
  ZIMO = 'zimo',
  TING = 'ting',
  WIN = 'win',
  LOSE = 'lose',
  BUTTON = 'button',
  TIMER = 'timer'
}

const isEnabled = ref(true);
const audioContext = ref<AudioContext | null>(null);
const isInitialized = ref(false);

export function initAudio(): void {
  if (isInitialized.value) return;
  
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioContext.value = new AudioContextClass();
      isInitialized.value = true;
      
      if (audioContext.value.state === 'suspended') {
        audioContext.value.resume().catch(() => {});
      }
    }
  } catch (e) {
    console.warn('AudioContext initialization failed:', e);
  }
}

function ensureAudioContext(): AudioContext | null {
  if (!audioContext.value) {
    initAudio();
  }
  
  if (audioContext.value && audioContext.value.state === 'suspended') {
    audioContext.value.resume().catch(() => {});
  }
  
  return audioContext.value;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.3
): void {
  if (!isEnabled.value) return;

  const ctx = ensureAudioContext();
  if (!ctx) return;

  try {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn('Audio playback failed:', e);
  }
}

function playSequence(
  frequencies: { freq: number; dur: number; delay: number }[],
  volume: number = 0.3
): void {
  if (!isEnabled.value) return;

  const ctx = ensureAudioContext();
  if (!ctx) return;

  frequencies.forEach(({ freq, dur, delay }) => {
    setTimeout(() => {
      playTone(freq, dur, 'sine', volume);
    }, delay * 1000);
  });
}

export function playSound(type: SoundType): void {
  switch (type) {
    case SoundType.DRAW:
      playTone(523.25, 0.15, 'sine', 0.25);
      break;

    case SoundType.DISCARD:
      playTone(440.00, 0.12, 'square', 0.2);
      break;

    case SoundType.PENG:
      playSequence([
        { freq: 440.00, dur: 0.15, delay: 0 },
        { freq: 554.37, dur: 0.15, delay: 0.12 },
        { freq: 659.25, dur: 0.35, delay: 0.24 }
      ], 0.35);
      break;

    case SoundType.GANG:
      playSequence([
        { freq: 392.00, dur: 0.2, delay: 0 },
        { freq: 493.88, dur: 0.2, delay: 0.18 },
        { freq: 587.33, dur: 0.2, delay: 0.36 },
        { freq: 783.99, dur: 0.5, delay: 0.54 }
      ], 0.4);
      break;

    case SoundType.HU:
      playSequence([
        { freq: 523.25, dur: 0.25, delay: 0 },
        { freq: 659.25, dur: 0.25, delay: 0.2 },
        { freq: 783.99, dur: 0.25, delay: 0.4 },
        { freq: 1046.50, dur: 0.6, delay: 0.6 }
      ], 0.45);
      break;

    case SoundType.ZIMO:
      playSequence([
        { freq: 523.25, dur: 0.18, delay: 0 },
        { freq: 659.25, dur: 0.18, delay: 0.12 },
        { freq: 783.99, dur: 0.18, delay: 0.24 },
        { freq: 1046.50, dur: 0.18, delay: 0.36 },
        { freq: 1318.51, dur: 0.7, delay: 0.48 }
      ], 0.45);
      break;

    case SoundType.TING:
      playSequence([
        { freq: 659.25, dur: 0.12, delay: 0 },
        { freq: 783.99, dur: 0.12, delay: 0.1 },
        { freq: 659.25, dur: 0.12, delay: 0.2 },
        { freq: 783.99, dur: 0.35, delay: 0.3 }
      ], 0.3);
      break;

    case SoundType.WIN:
      playSequence([
        { freq: 523.25, dur: 0.35, delay: 0 },
        { freq: 659.25, dur: 0.35, delay: 0.3 },
        { freq: 783.99, dur: 0.35, delay: 0.6 },
        { freq: 1046.50, dur: 0.7, delay: 0.9 }
      ], 0.45);
      break;

    case SoundType.LOSE:
      playSequence([
        { freq: 440.00, dur: 0.35, delay: 0 },
        { freq: 392.00, dur: 0.35, delay: 0.3 },
        { freq: 349.23, dur: 0.35, delay: 0.6 },
        { freq: 329.63, dur: 0.7, delay: 0.9 }
      ], 0.35);
      break;

    case SoundType.BUTTON:
      playTone(880.00, 0.08, 'sine', 0.2);
      break;

    case SoundType.TIMER:
      playTone(1200.00, 0.06, 'square', 0.12);
      break;
  }
}

export function toggleSound(): boolean {
  isEnabled.value = !isEnabled.value;
  if (isEnabled.value) {
    initAudio();
  }
  return isEnabled.value;
}

export function getSoundEnabled(): boolean {
  return isEnabled.value;
}

export function setSoundEnabled(enabled: boolean): void {
  isEnabled.value = enabled;
  if (enabled) {
    initAudio();
  }
}

export function playClickSound(): void {
  initAudio();
  playSound(SoundType.BUTTON);
}
