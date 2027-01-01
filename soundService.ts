
class SoundService {
  private ctx: AudioContext | null = null;
  private isMusicPlaying: boolean = false;
  private currentLoop: any = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1, fadeOut: boolean = true) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    if (fadeOut) {
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
    } else {
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
    return { osc, gain };
  }

  playClick() {
    this.playTone(800, 'sine', 0.1, 0.05);
  }

  playCapture() {
    this.playTone(1200, 'square', 0.05, 0.1);
    setTimeout(() => this.playTone(600, 'sine', 0.3, 0.08), 50);
  }

  playSuccess() {
    this.playTone(523.25, 'triangle', 0.15, 0.1); 
    setTimeout(() => this.playTone(659.25, 'triangle', 0.15, 0.1), 100); 
    setTimeout(() => this.playTone(783.99, 'triangle', 0.3, 0.1), 200); 
  }

  playFailure() {
    this.playTone(180, 'sawtooth', 0.3, 0.08);
    setTimeout(() => this.playTone(120, 'sawtooth', 0.5, 0.08), 200);
  }

  playLevelSelect() {
    this.playTone(440, 'sine', 0.1, 0.1);
    setTimeout(() => this.playTone(880, 'sine', 0.1, 0.05), 80);
  }

  playVictory() {
    const tones = [523, 659, 783, 1046, 1318];
    tones.forEach((t, i) => {
      setTimeout(() => this.playTone(t, 'sine', 0.6, 0.08), i * 120);
    });
  }

  startMusic(isGameplay: boolean = false) {
    if (this.isMusicPlaying) this.stopMusic();
    this.init();
    if (!this.ctx) return;
    this.isMusicPlaying = true;
    
    const playNote = (freq: number, startTime: number, vol: number = 0.02) => {
      if (!this.isMusicPlaying) return;
      this.playToneAt(freq, 'sine', startTime, isGameplay ? 0.3 : 0.5, vol);
    };

    const loop = () => {
      if (!this.isMusicPlaying) return;
      const now = this.ctx!.currentTime;
      
      if (isGameplay) {
        // More energetic rhythm
        const notes = [130.81, 146.83, 164.81, 174.61];
        notes.forEach((note, i) => {
          playNote(note, now + i * 0.4, 0.03);
          playNote(note * 1.5, now + i * 0.4 + 0.2, 0.015);
        });
        this.currentLoop = setTimeout(loop, 1600);
      } else {
        // Chill menu loop
        const notes = [130.81, 98, 110, 87.31];
        notes.forEach((note, i) => {
          playNote(note, now + i * 1.5);
          playNote(note * 2, now + i * 1.5 + 0.75, 0.01);
        });
        this.currentLoop = setTimeout(loop, 6000);
      }
    };
    loop();
  }

  private playToneAt(freq: number, type: OscillatorType, startTime: number, duration: number, volume: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.currentLoop) clearTimeout(this.currentLoop);
  }
}

export const sounds = new SoundService();
