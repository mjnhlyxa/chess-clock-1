import { getSoundEnabled } from './player';

class AudioManager {
  private audioContext: AudioContext | null = null;
  private switchBuffer: AudioBuffer | null = null;
  private warningBuffer: AudioBuffer | null = null;
  private flagBuffer: AudioBuffer | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized || typeof window === 'undefined') return;

    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

      // Generate beep sounds programmatically
      this.switchBuffer = this.createBeep(800, 0.05, 'square');
      this.warningBuffer = this.createBeep(600, 0.1, 'sine');
      this.flagBuffer = this.createBeep(400, 0.3, 'sawtooth');

      this.initialized = true;
    } catch {
      console.warn('Audio not available');
    }
  }

  private createBeep(frequency: number, duration: number, type: OscillatorType): AudioBuffer {
    if (!this.audioContext) throw new Error('No audio context');

    const sampleRate = this.audioContext.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      let sample = 0;

      switch (type) {
        case 'sine':
          sample = Math.sin(2 * Math.PI * frequency * t);
          break;
        case 'square':
          sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 0.5 : -0.5;
          break;
        case 'sawtooth':
          sample = 2 * ((frequency * t) % 1) - 1;
          break;
        default:
          sample = Math.sin(2 * Math.PI * frequency * t);
      }

      // Apply envelope
      const envelope = Math.min(1, (length - i) / (sampleRate * 0.01));
      data[i] = sample * envelope * 0.3;
    }

    return buffer;
  }

  private play(buffer: AudioBuffer): void {
    if (!getSoundEnabled() || !this.audioContext || !buffer) return;

    // Resume audio context if suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);
    source.start();
  }

  playSwitch(): void {
    this.play(this.switchBuffer!);
  }

  playWarning(): void {
    this.play(this.warningBuffer!);
  }

  playFlag(): void {
    this.play(this.flagBuffer!);
  }
}

export const audio = new AudioManager();
