class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted() {
    return this.muted;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    slideTo?: number,
    delay = 0
  ) {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === 'suspended') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone(520, 0.06, 'triangle', 0.06, 660);
  }

  step() {
    this.tone(110 + Math.random() * 25, 0.045, 'triangle', 0.025, 80);
  }

  cratePush() {
    this.tone(125, 0.12, 'sawtooth', 0.045, 72);
    this.tone(92, 0.1, 'triangle', 0.055, 58, 0.02);
  }

  plateClick() {
    this.tone(360, 0.09, 'square', 0.04, 540);
    this.tone(540, 0.14, 'triangle', 0.07, 720, 0.06);
  }

  gateOpen() {
    const notes = [262, 330, 392, 523];
    notes.forEach((n, i) => this.tone(n, 0.18, 'triangle', 0.065, n * 1.03, i * 0.07));
  }

  pickupHerb() {
    this.tone(523, 0.1, 'triangle', 0.075, 659);
    this.tone(784, 0.16, 'sine', 0.07, 880, 0.07);
  }

  pickupRelic() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.24, 'triangle', 0.08, n * 1.02, i * 0.085));
  }

  dialogBlip(pitch = 420) {
    this.tone(pitch + Math.random() * 70, 0.04, 'triangle', 0.032);
  }

  swap() {
    this.tone(340, 0.07, 'sine', 0.055, 480);
  }

  invalidSwap() {
    this.tone(210, 0.09, 'square', 0.035, 150);
  }

  match(combo: number) {
    const base = [440, 494, 554, 622, 698, 784, 880, 988];
    const idx = Math.min(base.length - 1, Math.max(0, combo - 1));
    const f = base[idx];
    this.tone(f, 0.12, 'triangle', 0.075, f * 1.12);
    this.tone(f * 1.5, 0.14, 'sine', 0.045, f * 1.6, 0.035);
  }

  specialBurst() {
    this.tone(587, 0.18, 'triangle', 0.08, 1174);
    this.tone(880, 0.22, 'sine', 0.06, 440, 0.05);
  }

  shuffle() {
    this.tone(320, 0.08, 'triangle', 0.05, 520);
    this.tone(440, 0.08, 'triangle', 0.05, 620, 0.06);
    this.tone(560, 0.11, 'triangle', 0.05, 720, 0.12);
  }

  tickWarn() {
    this.tone(840, 0.055, 'square', 0.035, 760);
  }

  victory() {
    const fanfare = [523, 659, 784, 659, 1047];
    const delays = [0, 0.1, 0.2, 0.31, 0.42];
    const durs = [0.16, 0.16, 0.18, 0.12, 0.46];
    fanfare.forEach((n, i) => this.tone(n, durs[i], 'triangle', 0.085, undefined, delays[i]));
  }

  fail() {
    this.tone(350, 0.18, 'triangle', 0.07, 294);
    this.tone(262, 0.3, 'triangle', 0.07, 196, 0.16);
  }

  chop() {
    this.tone(180, 0.09, 'square', 0.045, 95);
    this.tone(120, 0.08, 'triangle', 0.06, 70, 0.02);
  }

  mine() {
    this.tone(720, 0.07, 'triangle', 0.055, 420);
    this.tone(1080, 0.09, 'sine', 0.04, 620, 0.02);
  }

  water() {
    this.tone(420, 0.12, 'sine', 0.05, 680);
    this.tone(580, 0.1, 'sine', 0.035, 360, 0.06);
  }

  buildPlace() {
    this.tone(240, 0.09, 'triangle', 0.07, 360);
    this.tone(480, 0.1, 'triangle', 0.05, 560, 0.05);
  }

  chime(order = 1) {
    const scale = [523, 659, 784, 988];
    const f = scale[Math.max(0, Math.min(scale.length - 1, order - 1))];
    this.tone(f, 0.38, 'sine', 0.085, f * 1.005);
    this.tone(f * 2, 0.25, 'triangle', 0.03, f * 2);
  }

  gift() {
    this.tone(587, 0.12, 'triangle', 0.07, 784);
    this.tone(880, 0.2, 'sine', 0.06, 1047, 0.08);
  }

  sleep() {
    this.tone(330, 0.25, 'sine', 0.05, 262);
    this.tone(262, 0.35, 'sine', 0.05, 196, 0.18);
  }

  warp() {
    const notes = [392, 523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.16, 'sine', 0.055, n * 1.06, i * 0.045));
  }

  merchantBell() {
    this.tone(988, 0.22, 'triangle', 0.065, 988);
    this.tone(1318, 0.32, 'sine', 0.06, 1318, 0.12);
  }

  coin() {
    this.tone(1047, 0.08, 'sine', 0.065, 1175);
    this.tone(1568, 0.18, 'triangle', 0.06, 1568, 0.055);
  }
}

export const sound = new SoundEngine();
