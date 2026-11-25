import type { SoundId } from './types';

interface SoundNode {
  masterGain: GainNode;
  stop: () => void;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private nodes = new Map<SoundId, SoundNode>();

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private pinkNoise(sec = 4): AudioBuffer {
    const ctx = this.getCtx();
    const len = ctx.sampleRate * sec;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
      for (let i = 0; i < len; i++) {
        const w = Math.random()*2-1;
        b0=.99886*b0+w*.0555179; b1=.99332*b1+w*.0750759;
        b2=.969*b2+w*.153852;   b3=.8665*b3+w*.3104856;
        b4=.55*b4+w*.5329522;   b5=-.7616*b5-w*.016898;
        d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11; b6=w*.115926;
      }
    }
    return buf;
  }

  private brownNoise(sec = 5): AudioBuffer {
    const ctx = this.getCtx();
    const len = ctx.sampleRate * sec;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let p = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random()*2-1;
        p = (p+.02*w)/1.02; d[i] = p*6;
      }
    }
    return buf;
  }

  private src(buf: AudioBuffer): AudioBufferSourceNode {
    const s = this.getCtx().createBufferSource();
    s.buffer = buf; s.loop = true; return s;
  }

  private bq(type: BiquadFilterType, freq: number, Q = 1): BiquadFilterNode {
    const f = this.getCtx().createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = Q; return f;
  }

  private fadeIn(g: GainNode, vol: number, dur = 0.9): void {
    const t = this.getCtx().currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + dur);
  }

  private fadeOut(g: GainNode, dur = 0.65): void {
    const t = this.getCtx().currentTime;
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + dur);
  }

  private buildRain(): SoundNode {
    const ctx = this.getCtx();
    const mg = ctx.createGain(); mg.connect(ctx.destination);
    const s1 = this.src(this.pinkNoise(3));
    const s2 = this.src(this.pinkNoise(5)); s2.playbackRate.value = .84;
    const lpf = this.bq('lowpass', 5800, .5);
    const hpf = this.bq('highpass', 380, .5);
    s1.connect(lpf); s2.connect(lpf); lpf.connect(hpf); hpf.connect(mg);
    s1.start(); s2.start();
    return { masterGain: mg, stop: () => { try { s1.stop(); s2.stop(); } catch (_) {} } };
  }

  private buildThunder(): SoundNode {
    const ctx = this.getCtx();
    const mg = ctx.createGain(); mg.connect(ctx.destination);
    const r  = this.src(this.brownNoise(6));
    const lp = this.bq('lowpass', 280, 1.2);
    r.connect(lp); lp.connect(mg); r.start();
    let timer: ReturnType<typeof setTimeout>;
    const sched = () => {
      timer = setTimeout(() => {
        if (!this.nodes.has('thunder')) return;
        const now = ctx.currentTime;
        const cg = ctx.createGain();
        const cs = ctx.createBufferSource(); cs.buffer = this.pinkNoise(2);
        const cf = this.bq('lowpass', 720, .9);
        cg.gain.setValueAtTime(0, now);
        cg.gain.linearRampToValueAtTime(.88, now+.06);
        cg.gain.exponentialRampToValueAtTime(.001, now+2.1);
        cs.connect(cf); cf.connect(cg); cg.connect(mg);
        cs.start(now); cs.stop(now+2.3); sched();
      }, 3500 + Math.random()*11000);
    };
    sched();
    return { masterGain: mg, stop: () => { clearTimeout(timer); try { r.stop(); } catch (_) {} } };
  }

  private buildWind(): SoundNode {
    const ctx = this.getCtx();
    const mg  = ctx.createGain(); mg.connect(ctx.destination);
    const g   = ctx.createGain(); g.gain.value = 1;
    const s   = this.src(this.pinkNoise(8)); s.playbackRate.value = .6;
    const lp  = this.bq('lowpass', 680, 1.4);
    const hp  = this.bq('highpass', 75, .5);
    const lfo = ctx.createOscillator();
    const lg  = ctx.createGain(); lg.gain.value = .28;
    lfo.frequency.value = .09; lfo.connect(lg); lg.connect(g.gain); lfo.start();
    s.connect(lp); lp.connect(hp); hp.connect(g); g.connect(mg); s.start();
    return { masterGain: mg, stop: () => { try { s.stop(); lfo.stop(); } catch (_) {} } };
  }

  private buildFireplace(): SoundNode {
    const ctx = this.getCtx();
    const mg  = ctx.createGain(); mg.connect(ctx.destination);
    const g   = ctx.createGain(); g.gain.value = 1;
    const s   = this.src(this.brownNoise(5));
    const lp  = this.bq('lowpass', 1100, 1);
    const hp  = this.bq('highpass', 90, .5);
    const lfo = ctx.createOscillator();
    const lg  = ctx.createGain(); lg.gain.value = .09;
    lfo.frequency.value = .28; lfo.connect(lg); lg.connect(g.gain); lfo.start();
    s.connect(lp); lp.connect(hp); hp.connect(g); g.connect(mg); s.start();
    let timer: ReturnType<typeof setTimeout>;
    const sched = () => {
      timer = setTimeout(() => {
        if (!this.nodes.has('fireplace')) return;
        const now = ctx.currentTime;
        const cg = ctx.createGain();
        const cb = ctx.createBuffer(1, ctx.sampleRate*.4, ctx.sampleRate);
        const cd = cb.getChannelData(0);
        for (let i = 0; i < cd.length; i++) cd[i] = Math.random()*2-1;
        const cs = ctx.createBufferSource(); cs.buffer = cb;
        const cf = this.bq('bandpass', 1800+Math.random()*3000, 2.5);
        cg.gain.setValueAtTime(.3+Math.random()*.35, now);
        cg.gain.exponentialRampToValueAtTime(.001, now+.32);
        cs.connect(cf); cf.connect(cg); cg.connect(mg);
        cs.start(now); cs.stop(now+.4); sched();
      }, 400+Math.random()*2800);
    };
    sched();
    return { masterGain: mg, stop: () => { clearTimeout(timer); try { s.stop(); lfo.stop(); } catch (_) {} } };
  }

  private buildForest(): SoundNode {
    const ctx = this.getCtx();
    const mg  = ctx.createGain(); mg.connect(ctx.destination);
    const g   = ctx.createGain(); g.gain.value = 1;
    const s   = this.src(this.pinkNoise(6)); s.playbackRate.value = .92;
    const hp  = this.bq('highpass', 1100, .5);
    const lp  = this.bq('lowpass', 9000, .5);
    s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(mg); s.start();
    let timer: ReturnType<typeof setTimeout>;
    const sched = () => {
      timer = setTimeout(() => {
        if (!this.nodes.has('forest')) return;
        const now = ctx.currentTime;
        const base = 2200+Math.random()*1800;
        const n = 1+Math.floor(Math.random()*3);
        for (let c = 0; c < n; c++) {
          const t = now+c*(.18+Math.random()*.12);
          const osc = ctx.createOscillator(); osc.type = 'sine';
          const cg = ctx.createGain();
          osc.frequency.setValueAtTime(base*(1+c*.08), t);
          osc.frequency.exponentialRampToValueAtTime(base*(1.35+c*.05), t+.09);
          cg.gain.setValueAtTime(0, t);
          cg.gain.linearRampToValueAtTime(.07-c*.01, t+.02);
          cg.gain.exponentialRampToValueAtTime(.001, t+.22);
          osc.connect(cg); cg.connect(mg); osc.start(t); osc.stop(t+.25);
        }
        sched();
      }, 1800+Math.random()*5500);
    };
    sched();
    return { masterGain: mg, stop: () => { clearTimeout(timer); try { s.stop(); } catch (_) {} } };
  }

  play(id: SoundId, volume: number): void {
    if (this.nodes.has(id)) return;
    const map: Record<SoundId, () => SoundNode> = {
      rain:      () => this.buildRain(),
      thunder:   () => this.buildThunder(),
      wind:      () => this.buildWind(),
      fireplace: () => this.buildFireplace(),
      forest:    () => this.buildForest(),
    };
    const node = map[id]();
    this.nodes.set(id, node);
    this.fadeIn(node.masterGain, volume);
  }

  stop(id: SoundId): void {
    const node = this.nodes.get(id);
    if (!node) return;
    this.fadeOut(node.masterGain);
    setTimeout(() => { node.stop(); this.nodes.delete(id); }, 750);
  }

  setVolume(id: SoundId, volume: number): void {
    const node = this.nodes.get(id);
    if (!node) return;
    const t = this.getCtx().currentTime;
    node.masterGain.gain.setValueAtTime(node.masterGain.gain.value, t);
    node.masterGain.gain.linearRampToValueAtTime(volume, t+.12);
  }

  stopAll(): void {
    [...this.nodes.keys()].forEach(id => this.stop(id));
  }
}

let _engine: AudioEngine | null = null;
export function getAudioEngine(): AudioEngine {
  if (!_engine) _engine = new AudioEngine();
  return _engine;
}