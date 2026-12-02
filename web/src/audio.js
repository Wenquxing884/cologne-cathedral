/**
 * Zero-Asset Procedural Web Audio Spatial Soundscape for Cologne Cathedral (Kölner Dom)
 * Synthesizes 100% offline inside the browser:
 *   1. Gentle Rhine River outdoor breeze (bandpass-filtered pink noise)
 *   2. Deep reverberant Gothic Pipe Organ ambient chord inside the 43.35m vaulted nave
 *      (16' Bourdon + 8' Principal + 4' Octave partials, automatically cross-fades with indoorBlend!)
 *   3. Authentic Cologne Cathedral "Dicker Pitter" (St. Peter's 24-ton C0/C2 Bronze Bell) strike!
 */
export class CathedralAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.windGain = null;
    this.rainGain = null;
    this.rainFilter = null;
    this.organGain = null;
    this.reverbNode = null;
    this.indoorBlend = 0.0;
    this.isRaining = false;
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0;
    this.masterGain.connect(this.ctx.destination);

    // 1. Procedural Cathedral Reverb Impulse Response (~4.2s lush Gothic stone decay!)
    const sr = this.ctx.sampleRate;
    const irLen = Math.floor(sr * 4.2);
    const irBuf = this.ctx.createBuffer(2, irLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = irBuf.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        const t = i / irLen;
        const env = Math.pow(1 - t, 2.8) * (1 - Math.exp(-i / (sr * 0.03)));
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    this.reverbNode = this.ctx.createConvolver();
    this.reverbNode.buffer = irBuf;
    const revWet = this.ctx.createGain();
    revWet.gain.value = 0.65;
    this.reverbNode.connect(revWet);
    revWet.connect(this.masterGain);

    // 2. Outdoor Rhine River Breeze (soft bandpass filtered pink-ish noise)
    const noiseLen = sr * 4;
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, sr);
    const nd = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      nd[i] = (b0 + b1 + b2) * 0.35;
    }
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = noiseBuf;
    windSrc.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 0.9;

    // Slow gentle LFO modulating breeze swell
    const windLfo = this.ctx.createOscillator();
    const windLfoGain = this.ctx.createGain();
    windLfo.frequency.value = 0.11;
    windLfoGain.gain.value = 130;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start();

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.22;
    windSrc.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    windSrc.start();

    // 2b. Optional Cologne Rain Patter (crisp rainfall outdoors -> cozy muffled rain through stone walls indoors!)
    const rainBuf = this.ctx.createBuffer(1, sr * 3, sr);
    const rd = rainBuf.getChannelData(0);
    for (let i = 0; i < rd.length; i++) {
      const w = Math.random() * 2 - 1;
      // Add subtle random raindrop micro-clicks over steady rain hiss
      const drop = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 1.4 : 0.0;
      rd[i] = w * 0.22 + drop;
    }
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;
    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'lowpass';
    this.rainFilter.frequency.value = 3200;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    rainSrc.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSrc.start();

    // 3. Sacred Gothic Pipe Organ Drone (Warm sustained D-minor / D-major open cathedral 5th chord!)
    this.organGain = this.ctx.createGain();
    this.organGain.gain.value = 0.0;
    const organFilter = this.ctx.createBiquadFilter();
    organFilter.type = 'lowpass';
    organFilter.frequency.value = 920;
    organFilter.connect(this.organGain);
    this.organGain.connect(this.masterGain);
    this.organGain.connect(this.reverbNode);

    // Classic cathedral organ registration: D2 (73.4Hz), A2 (110Hz), D3 (146.8Hz), F#3 (185Hz), A3 (220Hz)
    const pipeFreqs = [
      { f: 73.42,  type: 'triangle', g: 0.26 }, // 16' Subbass Bourdon
      { f: 110.00, type: 'sine',     g: 0.16 }, // Quint
      { f: 146.83, type: 'sawtooth', g: 0.06 }, // 8' Principal
      { f: 185.00, type: 'triangle', g: 0.09 }, // Warm Major Third
      { f: 220.00, type: 'sine',     g: 0.11 }, // 4' Octave Fifth
      { f: 293.66, type: 'sine',     g: 0.06 }, // Upper Octave shimmer
    ];
    pipeFreqs.forEach((p, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.value = p.f;
      // Subtle slow cathedral pipe detune breathing
      const lfo = this.ctx.createOscillator();
      const lg = this.ctx.createGain();
      lfo.frequency.value = 0.07 + idx * 0.023;
      lg.gain.value = 0.28;
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start();

      const pg = this.ctx.createGain();
      pg.gain.value = p.g;
      osc.connect(pg);
      pg.connect(organFilter);
      osc.start();
    });
  }

  toggle() {
    this._initContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.52 : 0.0, now, 0.35);
    this.setIndoorBlend(this.indoorBlend);
    return this.enabled;
  }

  setIndoorBlend(blend) {
    this.indoorBlend = Math.max(0, Math.min(1, blend));
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    // Breeze softens indoors while deep pipe organ swells majestically!
    this.windGain.gain.setTargetAtTime(0.24 * (1.0 - 0.85 * this.indoorBlend), now, 0.35);
    this.organGain.gain.setTargetAtTime(0.02 + 0.36 * this.indoorBlend, now, 0.45);
    if (this.rainGain && this.rainFilter) {
      const targetRain = this.isRaining ? (0.34 * (1.0 - 0.72 * this.indoorBlend)) : 0.0;
      this.rainGain.gain.setTargetAtTime(targetRain, now, 0.35);
      this.rainFilter.frequency.setTargetAtTime(3400 - 2700 * this.indoorBlend, now, 0.35);
    }
  }

  setRaining(flag) {
    this.isRaining = !!flag;
    this.setIndoorBlend(this.indoorBlend);
  }

  /**
   * Ring Cologne Cathedral's famous 24-ton St. Peter's Bell ("Dicker Pitter" — deep C2 fundamental!)
   * Synthesized using real European church bell minor-third inharmonic partial ratios!
   */
  ringDickerPitter() {
    this._initContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.enabled) {
      // Automatically unmute briefly or turn audio on when user explicitly rings the bell!
      this.enabled = true;
      this.masterGain.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.08);
      this.setIndoorBlend(this.indoorBlend);
    }

    const now = this.ctx.currentTime;
    const fundamental = 130.81; // C3 prime (with deep C2 65.4Hz hum tone like the real 24-ton Dicker Pitter!)
    const partials = [
      { ratio: 0.500, gain: 0.42, decay: 7.5 }, // Deep Hum tone (C2 = 65.4 Hz)
      { ratio: 1.000, gain: 0.38, decay: 6.2 }, // Prime strike tone (C3)
      { ratio: 1.188, gain: 0.24, decay: 4.8 }, // Classic European bronze bell Minor Third (Eb3)!
      { ratio: 1.500, gain: 0.18, decay: 4.0 }, // Fifth (G3)
      { ratio: 2.000, gain: 0.22, decay: 3.4 }, // Nominal octave (C4)
      { ratio: 2.514, gain: 0.10, decay: 2.2 }, // Metallic bronze shimmer
      { ratio: 3.011, gain: 0.08, decay: 1.7 }, // Upper clang partial
    ];

    const bellBus = this.ctx.createGain();
    bellBus.gain.value = 0.72;
    bellBus.connect(this.masterGain);
    bellBus.connect(this.reverbNode);

    for (const part of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * part.ratio, now);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(part.gain, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + part.decay);

      osc.connect(env);
      env.connect(bellBus);
      osc.start(now);
      osc.stop(now + part.decay + 0.1);
    }
    setTimeout(() => {
      try { bellBus.disconnect(); } catch {}
    }, 8500);
  }
}
