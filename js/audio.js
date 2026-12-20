
// Procedural Web Audio Engine for "Chuyến Tàu Cuối" (The Last Train)
window.TrainAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let started = false;
  let rainGain = null;
  let tunnelGain = null;
  let humGain = null;
  let railTimer = null;
  let inTunnel = false;
  let powerOn = false;
  let adSuspended = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended" && !adSuspended) ctx.resume().catch(() => {});
    return ctx;
  }

  function createNoiseBuffer(seconds) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function startAmbience() {
    if (started) return;
    const c = ensureCtx();
    if (!c) return;
    started = true;

    const noiseBuf = createNoiseBuffer(4.0);

    // 1. Storm rain on window glass
    const rainSrc = c.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    const rainFilter = c.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1850;
    rainFilter.Q.value = 0.7;
    rainGain = c.createGain();
    rainGain.gain.value = 0.085;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    rainSrc.start();

    // 2. Low train carriage rumble
    const rumbleSrc = c.createBufferSource();
    rumbleSrc.buffer = noiseBuf;
    rumbleSrc.loop = true;
    const rumbleFilter = c.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.value = 135;
    const rumbleGain = c.createGain();
    rumbleGain.gain.value = 0.22;
    rumbleSrc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(masterGain);
    rumbleSrc.start();

    // 3. Tunnel resonant roar (faded in during tunnels)
    const tunSrc = c.createBufferSource();
    tunSrc.buffer = noiseBuf;
    tunSrc.loop = true;
    const tunFilter = c.createBiquadFilter();
    tunFilter.type = "bandpass";
    tunFilter.frequency.value = 260;
    tunFilter.Q.value = 1.6;
    tunnelGain = c.createGain();
    tunnelGain.gain.value = 0.0001;
    tunSrc.connect(tunFilter);
    tunFilter.connect(tunnelGain);
    tunnelGain.connect(masterGain);
    tunSrc.start();

    // 4. 50Hz brass lamp hum (silent until fuse solved)
    const humOsc = c.createOscillator();
    humOsc.type = "sine";
    humOsc.frequency.value = 100;
    humGain = c.createGain();
    humGain.gain.value = 0.0001;
    humOsc.connect(humGain);
    humGain.connect(masterGain);
    humOsc.start();

    // 5. Rhythmic clickety-clack train wheels (da-dum ... da-dum)
    let beat = 0;
    function scheduleClack() {
      if (!ctx || ctx.state !== "running" || adSuspended) return;
      const now = ctx.currentTime;
      const subDelays = [0, 0.145, 0.44, 0.585];
      subDelays.forEach((d, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(idx % 2 === 0 ? 78 : 66, now + d);
        osc.frequency.exponentialRampToValueAtTime(28, now + d + 0.085);
        const amp = (inTunnel ? 0.14 : 0.095) * (idx < 2 ? 1.0 : 0.82);
        g.gain.setValueAtTime(0.0001, now + d);
        g.gain.linearRampToValueAtTime(amp, now + d + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.09);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + d);
        osc.stop(now + d + 0.1);
      });
      beat++;
    }
    railTimer = setInterval(scheduleClack, 1320);
    scheduleClack();
  }

  function setTunnel(active) {
    inTunnel = active;
    if (!ctx || !tunnelGain || !rainGain) return;
    const now = ctx.currentTime;
    tunnelGain.gain.cancelScheduledValues(now);
    tunnelGain.gain.linearRampToValueAtTime(active ? 0.24 : 0.0001, now + 0.65);
    rainGain.gain.cancelScheduledValues(now);
    rainGain.gain.linearRampToValueAtTime(active ? 0.025 : 0.085, now + 0.55);
  }

  function setPower(on) {
    powerOn = on;
    if (!ctx || !humGain) return;
    const now = ctx.currentTime;
    humGain.gain.cancelScheduledValues(now);
    humGain.gain.linearRampToValueAtTime(on ? 0.018 : 0.0001, now + 0.4);
  }

  function playThunder() {
    const c = ensureCtx();
    if (!c || muted) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(3.2);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(220, now);
    f.frequency.exponentialRampToValueAtTime(55, now + 2.8);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 3.1);
  }

  function playSwitch() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playPowerSurge() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [160, 240, 320].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq * 0.6, now + i * 0.05);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.45);
      g.gain.setValueAtTime(0.001, now + i * 0.05);
      g.gain.linearRampToValueAtTime(0.08, now + i * 0.05 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + i * 0.05);
      osc.stop(now + 0.6);
    });
  }

  function playDialClick() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.03);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  function playUnlock() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [520, 780, 1040].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      g.gain.setValueAtTime(0.15, now + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.22);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.24);
    });
  }

  function playPaper() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(0.25);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 2600;
    f.Q.value = 1.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 0.22);
  }

  function playWipe() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(0.5);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(900, now);
    f.frequency.linearRampToValueAtTime(1650, now + 0.22);
    f.frequency.linearRampToValueAtTime(1000, now + 0.45);
    f.Q.value = 3.0;
    const g = c.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    src.connect(f);
    f.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 0.5);
  }

  function playBrassClink() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [1320, 1980].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(i === 0 ? 0.14 : 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }

  function playBrakeScreech() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    // Metallic brake squeal + steam hiss
    [2450, 2610, 3180].forEach((freq) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.72, now + 1.8);
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = freq;
      bp.Q.value = 12;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      osc.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.0);
    });
    const hiss = c.createBufferSource();
    hiss.buffer = createNoiseBuffer(2.0);
    const hf = c.createBiquadFilter();
    hf.type = "highpass";
    hf.frequency.value = 1800;
    const hg = c.createGain();
    hg.gain.setValueAtTime(0.16, now + 0.3);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    hiss.connect(hf);
    hf.connect(hg);
    hg.connect(masterGain);
    hiss.start(now + 0.3);
    hiss.stop(now + 2.0);
  }

  // Ad lifecycle: mute master output and suspend the AudioContext while an ad plays.
  function suspendForAd() {
    adSuspended = true;
    try {
      if (masterGain && ctx) masterGain.gain.setValueAtTime(0, ctx.currentTime);
      if (ctx && ctx.state === "running") { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}
  }
  function resumeAfterAd() {
    adSuspended = false;
    try {
      if (ctx && ctx.state === "suspended") { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
      if (masterGain && ctx) masterGain.gain.setValueAtTime(muted ? 0 : 0.72, ctx.currentTime);
    } catch (e) {}
  }


  function playSteamHiss() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = createNoiseBuffer(0.9);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.85);
    bp.Q.value = 1.4;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + 0.9);
  }

  function playMorseBeep(isDash) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const dur = isDash ? 0.24 : 0.09;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(740, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.012);
    g.gain.setValueAtTime(0.16, now + dur - 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function toggleMute() {
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(muted ? 0 : 0.72, ctx.currentTime);
    }
    return muted;
  }

  return {
    startAmbience,
    setTunnel,
    setPower,
    playThunder,
    playSwitch,
    playPowerSurge,
    playDialClick,
    playUnlock,
    playPaper,
    playWipe,
    playBrassClink,
    playBrakeScreech,
    playSteamHiss,
    playMorseBeep,
    toggleMute,
    suspendForAd,
    resumeAfterAd,
    isAdSuspended: () => adSuspended,
    isMuted: () => muted
  };
})();
