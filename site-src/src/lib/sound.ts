/**
 * 程序化 Web Audio API 精密机械/电子硬件微音效合成器（零外部音频文件依赖）
 * 支持惰性 AudioContext 唤醒、prefers-reduced-motion 静默容错及随时静音切换
 */
class PrecisionSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private listeners = new Set<() => void>();
  private lastRatchetAt = 0;

  isMuted(): boolean {
    return this.muted;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    this.emit();
    if (!this.muted) {
      this.click();
    }
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** 微动开关清脆咔哒声 */
  click() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.028);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch {
      /* noop */
    }
  }

  /** 机械棘轮 / 精密阻尼旋钮刻度音 */
  ratchet(pitchOffset = 0) {
    const perfNow = performance.now();
    if (perfNow - this.lastRatchetAt < 34) return;
    this.lastRatchetAt = perfNow;

    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = Math.max(420, Math.min(2200, 920 + pitchOffset * 16));
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.56, now + 0.018);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.025);
    } catch {
      /* noop */
    }
  }

  /** 物理拨杆 / 继电器双段吸合厚重声 */
  relay(on: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const offsets = [0, 0.042];
      offsets.forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'square' : 'triangle';
        const f0 = idx === 0 ? (on ? 420 : 620) : on ? 880 : 340;
        const f1 = idx === 0 ? 150 : on ? 560 : 180;
        osc.frequency.setValueAtTime(f0, now + delay);
        osc.frequency.exponentialRampToValueAtTime(f1, now + delay + 0.036);

        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.034 : 0.024, now + delay + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.044);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.048);
      });
    } catch {
      /* noop */
    }
  }

  /** 光学激光扫描脉冲音（X-Ray / 冷启动校准 / Override） */
  scan() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.28);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.46);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } catch {
      /* noop */
    }
  }

  /** CNC 机械印章 / 确认顿挫声 */
  stamp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(195, now);
      thud.frequency.exponentialRampToValueAtTime(58, now + 0.075);
      thudGain.gain.setValueAtTime(0.0001, now);
      thudGain.gain.linearRampToValueAtTime(0.044, now + 0.004);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.095);

      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(1320, now + 0.01);
      ping.frequency.exponentialRampToValueAtTime(980, now + 0.11);
      pingGain.gain.setValueAtTime(0.0001, now + 0.01);
      pingGain.gain.linearRampToValueAtTime(0.018, now + 0.015);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(now + 0.01);
      ping.stop(now + 0.125);
    } catch {
      /* noop */
    }
  }

  /** 热敏打印步进轻敲音 */
  printerTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1750, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.012);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.015, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.016);
    } catch {
      /* noop */
    }
  }
}

export const soundEngine = new PrecisionSoundEngine();
