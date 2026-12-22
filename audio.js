/* Suitless sound: music and sound effects for every page.
   Files are in sound/: mus-<place>.mp3 (music that loops), sting-<name>.mp3 (a few seconds), sfx-<name>.mp3 (effects).
   Pages call:  SND.music('battle')   which piece plays here (it fades from the last one, and carries on across pages)
                SND.play('hit-fire')  an effect; SND.play('chain', {rate:1.2}) plays it higher
                SND.sting('win')      stops the music and plays a short piece
                SND.open()            the Sound settings box (music and effects sliders, on/off, mute all)
                SND.taps()            a soft tap sound for every button on this page
   Settings are kept in localStorage 'suitless.sound'. Phones only allow sound after a tap, so nothing plays until the first one.
   Music goes through the same audio graph as the effects (not audio.volume, which iPhones ignore). */
window.SND = (() => {
  const KEY = 'suitless.sound', POS = 'suitless.musicAt';
  const DEF = { music: 0.6, sfx: 0.8, musicOn: true, sfxOn: true };
  let set = { ...DEF };
  try { Object.assign(set, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} };

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, musicGain = null, sfxGain = null, el = null, track = null, want = null, ready = false;
  const bufs = {};

  function graph() {
    if (ctx || !AC) return ctx;
    ctx = new AC();
    musicGain = ctx.createGain(); sfxGain = ctx.createGain();
    musicGain.connect(ctx.destination); sfxGain.connect(ctx.destination);
    levels(0);
    return ctx;
  }
  const mVol = () => set.musicOn ? set.music : 0, sVol = () => set.sfxOn ? set.sfx : 0;
  function levels(t = 0.15) {
    if (!ctx) return;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now); musicGain.gain.setTargetAtTime(mVol() * (track ? 1 : 0), now, t);
    sfxGain.gain.setValueAtTime(sVol(), now);
  }

  // The first tap anywhere starts sound (phones refuse it before that).
  function wake() {
    graph(); if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    ready = true;
    if (want && set.musicOn && (!el || el.paused)) startMusic(want);
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, wake, { capture: true, passive: true }));

  /* ---------- effects ---------- */
  function load(name) {
    return bufs[name] ??= fetch(`sound/${name}.mp3`).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
      .then(a => new Promise((ok, no) => graph().decodeAudioData(a, ok, no))).catch(() => { delete bufs[name]; return null; });
  }
  function preload(names) { if (AC) names.forEach(n => load(n.includes('-') && /^(sfx|sting|mus)-/.test(n) ? n : 'sfx-' + n)); }
  // One card can set off a hit, a status, a chain link and a full meter at once: the same sound twice within 80 ms plays once,
  // and no more than 4 start within 150 ms, so a big turn doesn't turn into noise.
  const last = {}, recent = [];
  function crowded(name) {
    const now = performance.now();
    if (now - (last[name] || 0) < 80) return true;
    while (recent.length && now - recent[0] > 150) recent.shift();
    if (recent.length >= 4) return true;
    last[name] = now; recent.push(now); return false;
  }
  async function play(name, o = {}) {
    if (!AC || !sVol() || document.hidden || crowded(name)) return;
    graph(); if (!ready && ctx.state !== 'running') return;   // before the first tap: stay quiet rather than pile up sounds
    if (SYNTH[name]) { buzz(); return SYNTH[name](ctx.currentTime, o.vol ?? 1); }
    const b = await load(name.startsWith('sting-') ? name : 'sfx-' + name); if (!b) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = (o.vol ?? 1) * (MIX[name] ?? 1);
    s.connect(g);
    if (SOFT.test(name)) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3200; g.connect(f); f.connect(sfxGain); }   // takes the hiss and crack off
    else g.connect(sfxGain);
    s.start();
  }

  // How loud each effect sits against the rest (1 = as the file is). Hits come often, so they sit lower, and SOFT ones lose their harsh top.
  const MIX = { 'hit-physical': 0.45, 'hit-fire': 0.45, 'hit-water': 0.45, 'hit-earth': 0.45, 'hit-lightning': 0.4, block: 0.5, 'status-bad': 0.55, 'status-good': 0.6, heal: 0.6, 'enemy-fall': 0.7, 'ally-fall': 0.7 };
  const SOFT = /^(hit-|block$|status-)/;
  // Sounds made on the spot instead of from a file. select: a tiny, soft knock, more felt than heard, for picking a card.
  const SYNTH = {
    select(t, v) {
      const o = ctx.createOscillator(), e = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = 'sine'; o.frequency.setValueAtTime(440, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.03);
      f.type = 'lowpass'; f.frequency.value = 900;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.32 * v, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0008, t + 0.05);
      o.connect(f); f.connect(e); e.connect(sfxGain); o.start(t); o.stop(t + 0.06);
    },
  };
  // A light buzz of the phone with it, when the phone can: Android through vibrate, iPhones (iOS 18 and later) through
  // a hidden switch, which iPhones answer with a tick. Only while effects are on.
  function buzz() {
    if (navigator.vibrate) { navigator.vibrate(8); return; }
    if (!/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent))) return;
    const l = document.createElement('label'), i = document.createElement('input');
    i.type = 'checkbox'; i.setAttribute('switch', ''); l.setAttribute('aria-hidden', 'true'); l.style.display = 'none';
    l.addEventListener('click', e => e.stopPropagation()); l.appendChild(i); document.head.appendChild(l); l.click(); l.remove();
  }

  // A soft tap for buttons on pages that ask for it (SND.taps()). Anything inside [data-quiet] stays silent.
  let taps = false;
  addEventListener('click', e => {
    if (!taps) return;
    const b = e.target.closest('button,.btn,a,[role=button],[data-tap]');
    if (b && !b.closest('[data-quiet]') && !b.disabled) play('tap');
  }, true);

  /* ---------- music ---------- */
  // Fetched whole and played from memory: works offline and on iPhones (which won't stream audio from the offline copy).
  const urls = {};
  const urlOf = name => urls[name] ??= fetch(`sound/mus-${name}.mp3`).then(r => { if (!r.ok) throw new Error(name); return r.blob(); })
    .then(b => URL.createObjectURL(b)).catch(() => { delete urls[name]; return null; });

  function music(name) {
    if (!AC) return;
    if (name === want && el && !el.paused) return;
    want = name;
    if (!name) { fadeOut(); return; }
    if (!set.musicOn) return;   // turned off: nothing to download
    urlOf(name);   // start downloading now
    if (ready) startMusic(name);
    else { graph(); if (ctx.state === 'running') { ready = true; startMusic(name); } }   // a browser that already allows sound
  }
  let switching = 0;
  async function startMusic(name) {
    const my = ++switching;
    if (track && track !== name) await fadeOut(0.6);
    const url = await urlOf(name);
    if (!url || my !== switching || want !== name) return;
    graph();
    if (!el) {
      el = new Audio(); el.loop = true; el.preload = 'auto';
      ctx.createMediaElementSource(el).connect(musicGain);
    }
    if (track !== name) {
      el.src = url; track = name;
      const at = carried(name);
      if (at) { const go = () => { try { el.currentTime = at % (el.duration || Infinity); } catch (e) {} }; if (el.readyState >= 1) go(); else el.addEventListener('loadedmetadata', go, { once: true }); }
    }
    musicGain.gain.setValueAtTime(0, ctx.currentTime);
    try { await el.play(); } catch (e) { return; }   // still waiting for a tap
    levels(0.4);
  }
  function fadeOut(sec = 0.5) {
    if (!el || !ctx || el.paused) { track = null; return Promise.resolve(); }
    musicGain.gain.setTargetAtTime(0, ctx.currentTime, sec / 3);
    return new Promise(ok => setTimeout(() => { el.pause(); track = null; ok(); }, sec * 1000));
  }
  // The same piece carries on from where it was when a new page opens (the map to camp and back, one fight to the next).
  function carried(name) { try { const c = JSON.parse(sessionStorage.getItem(POS) || 'null'); return c && c.n === name && Date.now() - c.at < 60000 ? c.t : 0; } catch (e) { return 0; } }
  addEventListener('pagehide', () => { if (el && track) try { sessionStorage.setItem(POS, JSON.stringify({ n: track, t: el.currentTime, at: Date.now() })); } catch (e) {} });
  // A phone in a pocket: stop the music while the page is hidden.
  document.addEventListener('visibilitychange', () => { if (!el) return; if (document.hidden) el.pause(); else if (track && ready) el.play().catch(() => {}); });

  async function sting(name) {
    want = null; await fadeOut(0.3);
    play('sting-' + name);
  }

  /* ---------- settings box ---------- */
  const CSS = `.snd-box{border:1px solid #6b5a33;border-radius:14px;background:#141b17;color:#efe6d2;padding:0;width:min(360px,92vw);box-shadow:0 20px 50px rgba(0,0,0,.6)}
.snd-box::backdrop{background:rgba(0,0,0,.55)}
.snd-box .sh{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 6px}
.snd-box .sh b{font:700 1.15rem Cinzel,Georgia,serif;color:#e6c27a;letter-spacing:.02em}
.snd-box .sx{background:none;border:0;color:#efe6d2;font-size:1.2rem;width:44px;height:44px;cursor:pointer}
.snd-box .sr{display:grid;grid-template-columns:5.2rem 1fr 4.2rem;align-items:center;gap:10px;padding:10px 16px}
.snd-box .sr span{font-weight:600}
.snd-box input[type=range]{width:100%;accent-color:#e6c27a;height:44px;margin:0}
.snd-box input[type=range]:disabled{opacity:.35}
.snd-box .tg{height:40px;border-radius:20px;border:1px solid #6b5a33;background:#1d2620;color:#cfc6b2;font-weight:700;cursor:pointer}
.snd-box .tg[aria-pressed=true]{background:#e6c27a;color:#1a1408;border-color:#e6c27a}
.snd-box .sa{display:block;width:calc(100% - 32px);margin:8px 16px 16px;height:44px;border-radius:10px;border:1px solid #6b5a33;background:#1d2620;color:#efe6d2;font-weight:600;cursor:pointer}`;
  let box = null;
  function row(k, label) {
    const on = set[k + 'On'];
    return `<div class="sr"><span>${label}</span><input type="range" min="0" max="100" step="5" value="${Math.round(set[k] * 100)}" data-v="${k}" aria-label="${label} volume"${on ? '' : ' disabled'}><button class="tg" data-t="${k}" aria-pressed="${on}">${on ? 'On' : 'Off'}</button></div>`;
  }
  function fill() {
    const all = set.musicOn || set.sfxOn;
    box.querySelector('.sb').innerHTML = row('music', 'Music') + row('sfx', 'Effects') + `<button class="sa" data-a>${all ? 'Mute all' : 'Sound on'}</button>`;
  }
  function open() {
    if (!box) {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      box = document.createElement('dialog'); box.className = 'snd-box'; box.setAttribute('aria-labelledby', 'sndT');
      box.innerHTML = '<div class="sh"><b id="sndT">Sound</b><button class="sx" aria-label="Close">✕</button></div><div class="sb"></div>';
      document.body.appendChild(box);
      box.addEventListener('click', e => {
        if (e.target === box || e.target.closest('.sx')) { box.close(); return; }
        const t = e.target.closest('[data-t]'), a = e.target.closest('[data-a]');
        if (t) { const k = t.dataset.t; set[k + 'On'] = !set[k + 'On']; if (set[k + 'On'] && !set[k]) set[k] = DEF[k]; }
        else if (a) { const all = set.musicOn || set.sfxOn; set.musicOn = set.sfxOn = !all; }
        else return;
        keep(); wake(); levels(); fill();
        if (!set.musicOn) fadeOut(0.3); else if (want && (!el || el.paused)) startMusic(want);
        if (set.sfxOn && (t?.dataset.t === 'sfx' || a)) play('tap');
      });
      box.addEventListener('input', e => {
        const k = e.target.dataset?.v; if (!k) return;
        set[k] = e.target.value / 100; keep(); levels(0.05);
      });
      box.addEventListener('change', e => { if (e.target.dataset?.v === 'sfx') play('tap'); });   // a sample at the new level
    }
    fill(); box.showModal();
  }

  return { music, play, sting, preload, open, taps: (on = true) => { taps = on; }, now: () => ({ track, playing: !!el && !el.paused, ctx: ctx && ctx.state }), settings: () => ({ ...set }) };
})();
