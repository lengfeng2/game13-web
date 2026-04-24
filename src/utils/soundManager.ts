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

function initAudioContext(): AudioContext {
  if (!audioContext.value) {
    audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)();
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

  try {
    const ctx = initAudioContext();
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

  frequencies.forEach(({ freq, dur, delay }) => {
    setTimeout(() => {
      playTone(freq, dur, 'sine', volume);
    }, delay * 1000);
  });
}

export function playSound(type: SoundType): void {
  switch (type) {
    case SoundType.DRAW:
      playTone(523.25, 0.1, 'sine', 0.2);
      break;

    case SoundType.DISCARD:
      playTone(392.00, 0.1, 'square', 0.15);
      break;

    case SoundType.PENG:
      playSequence([
        { freq: 523.25, dur: 0.15, delay: 0 },
        { freq: 659.25, dur: 0.15, delay: 0.1 },
        { freq: 783.99, dur: 0.3, delay: 0.2 }
      ], 0.3);
      break;

    case SoundType.GANG:
      playSequence([
        { freq: 392.00, dur: 0.2, delay: 0 },
        { freq: 493.88, dur: 0.2, delay: 0.15 },
        { freq: 587.33, dur: 0.2, delay: 0.3 },
        { freq: 783.99, dur: 0.4, delay: 0.45 }
      ], 0.35);
      break;

    case SoundType.HU:
      playSequence([
        { freq: 523.25, dur: 0.2, delay: 0 },
        { freq: 659.25, dur: 0.2, delay: 0.15 },
        { freq: 783.99, dur: 0.2, delay: 0.3 },
        { freq: 1046.50, dur: 0.5, delay: 0.45 }
      ], 0.4);
      break;

    case SoundType.ZIMO:
      playSequence([
        { freq: 523.25, dur: 0.15, delay: 0 },
        { freq: 659.25, dur: 0.15, delay: 0.1 },
        { freq: 783.99, dur: 0.15, delay: 0.2 },
        { freq: 1046.50, dur: 0.15, delay: 0.3 },
        { freq: 1318.51, dur: 0.6, delay: 0.4 }
      ], 0.4);
      break;

    case SoundType.TING:
      playSequence([
        { freq: 659.25, dur: 0.1, delay: 0 },
        { freq: 783.99, dur: 0.1, delay: 0.08 },
        { freq: 659.25, dur: 0.1, delay: 0.16 },
        { freq: 783.99, dur: 0.3, delay: 0.24 }
      ], 0.25);
      break;

    case SoundType.WIN:
      playSequence([
        { freq: 523.25, dur: 0.3, delay: 0 },
        { freq: 659.25, dur: 0.3, delay: 0.25 },
        { freq: 783.99, dur: 0.3, delay: 0.5 },
        { freq: 1046.50, dur: 0.6, delay: 0.75 }
      ], 0.4);
      break;

    case SoundType.LOSE:
      playSequence([
        { freq: 440.00, dur: 0.3, delay: 0 },
        { freq: 392.00, dur: 0.3, delay: 0.25 },
        { freq: 349.23, dur: 0.3, delay: 0.5 },
        { freq: 329.63, dur: 0.6, delay: 0.75 }
      ], 0.3);
      break;

    case SoundType.BUTTON:
      playTone(880.00, 0.05, 'sine', 0.15);
      break;

    case SoundType.TIMER:
      playTone(1200.00, 0.05, 'square', 0.1);
      break;
  }
}

export function toggleSound(): boolean {
  isEnabled.value = !isEnabled.value;
  return isEnabled.value;
}

export function getSoundEnabled(): boolean {
  return isEnabled.value;
}

export function setSoundEnabled(enabled: boolean): void {
  isEnabled.value = enabled;
}
