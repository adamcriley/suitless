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
  // A page inside the frame (suitless.html holds the game in one): use the frame holder's sound, which keeps playing across pages.
  try { const P = parent !== window && parent.SL_SHELL && parent.SND; if (P) return P.inFrame(window); } catch (e) {}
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
  // Ears hear loudness on a curve, so the slider's position is squared: halfway sounds about half as loud.
  const mVol = () => set.musicOn ? set.music ** 2 : 0, sVol = () => set.sfxOn ? set.sfx ** 2 : 0;
  function levels(t = 0.15) {
    if (!ctx) return;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now); musicGain.gain.setTargetAtTime(mVol() * (track ? 1 : 0), now, t);
    sfxGain.gain.setValueAtTime(sVol(), now);
  }

  // The first tap anywhere starts sound (phones refuse it before that).
  let tapDoc = document;   // the page last tapped (the frame's page, usually): the iPhone buzz has to happen there
  function wake(e) {
    if (e && e.target && e.target.ownerDocument) tapDoc = e.target.ownerDocument;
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
  // Called on the page before (the map, when a fight is tapped): the next page then finds the files already downloaded.
  function warm(name) { if (!AC) return; if (name && set.musicOn) fetch(`sound/mus-${name}.mp3`).catch(() => {}); if (set.sfxOn) FIGHT.forEach(n => fetch(`sound/sfx-${n}.mp3`).catch(() => {})); }
  // The sounds every fight uses, fetched as soon as a fight opens so the first hit isn't late.
  const FIGHT = ['shuffle', 'turn', 'select', 'play', 'set', 'discard', 'end-turn', 'chain', 'chain-break', 'meter', 'ultimate', 'trigger', 'hit-physical', 'hit-fire', 'hit-water', 'hit-earth', 'hit-lightning', 'block', 'heal', 'status-bad', 'status-good', 'enemy-fall', 'ally-fall'].filter(n => n !== 'select');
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
    l.addEventListener('click', e => e.stopPropagation()); l.appendChild(i); (tapDoc.head || document.head).appendChild(l); l.click(); l.remove();
  }

  // A soft tap for buttons on pages that ask for it (SND.taps()). Anything inside [data-quiet] stays silent.
  let taps = false;
  const tapper = on => e => {
    if (!on()) return;
    const b = e.target.closest && e.target.closest('button,.btn,a,[role=button],[data-tap]');
    if (b && !b.closest('[data-quiet]') && !b.disabled) play('tap');
  };
  addEventListener('click', tapper(() => taps), true);
  // A page in the frame: its taps wake the sound and can make the tap sound; each page turns its own taps on.
  function inFrame(win) {
    let mine = false;
    ['pointerdown', 'keydown', 'touchend'].forEach(ev => win.addEventListener(ev, wake, { capture: true, passive: true }));
    win.addEventListener('click', tapper(() => mine), true);
    return { ...api, taps: (on = true) => { mine = on; } };
  }

  /* ---------- music ---------- */
  // Fetched whole and played from memory: works offline and on iPhones (which won't stream audio from the offline copy).
  const urls = {};
  const urlOf = name => urls[name] ??= fetch(`sound/mus-${name}.mp3`).then(r => { if (!r.ok) throw new Error(name); return r.blob(); })
    .then(b => URL.createObjectURL(b)).catch(() => { delete urls[name]; return null; });

  // On a slow connection a piece of music (about 1.4 MB) shouldn't hold up the page's pictures (23 December 2026). Waits for the
  // page, or the page in the frame holder's frame, to finish loading; 8 seconds at most.
  function afterPics(go) {
    const t0 = Date.now(), done = () => { const f = document.getElementById('game'); let d = null; try { d = f && f.contentDocument; } catch (e) {}
      return document.readyState === 'complete' && (!d || d.readyState === 'complete'); };
    const wait = () => done() || Date.now() - t0 > 8000 ? go() : setTimeout(wait, 250);
    wait();
  }
  function music(name) {
    if (!AC) return;
    if (name === want && el && !el.paused) return;
    want = name;
    if (!name) { fadeOut(); return; }
    if (!set.musicOn) return;   // turned off: nothing to download
    afterPics(() => urlOf(name));   // download once the page's pictures are in (a tap before then starts it straight away: startMusic)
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
  // Back to the tab: wake the sound again (no tap needed once this visit has had one) and carry on with the music.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (el) el.pause(); return; }
    if (ready && ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (el && track && ready && set.musicOn) el.play().catch(() => {});
  });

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
.snd-box input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:44px;margin:0;background:transparent;cursor:pointer}
.snd-box input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(90deg,#9c7a32,#f3d27e) 0 0/var(--p,50%) 100% no-repeat,#2c3630}
.snd-box input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-9px;border-radius:50%;background:#f3d27e;border:2px solid #1a1408;box-shadow:0 1px 5px rgba(0,0,0,.6)}
.snd-box input[type=range]::-moz-range-track{height:8px;border-radius:4px;background:#2c3630}
.snd-box input[type=range]::-moz-range-progress{height:8px;border-radius:4px;background:linear-gradient(90deg,#9c7a32,#f3d27e)}
.snd-box input[type=range]::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#f3d27e;border:2px solid #1a1408}
.snd-box input[type=range]:disabled{opacity:.35}
.snd-box input[type=range]:focus{outline:none}.snd-box input[type=range]:focus-visible{outline:2px solid #f3d27e;outline-offset:2px;border-radius:8px}
.snd-box .tg{height:40px;border-radius:20px;border:1px solid #6b5a33;background:#1d2620;color:#cfc6b2;font-weight:700;cursor:pointer}
.snd-box .tg[aria-pressed=true]{background:#e6c27a;color:#1a1408;border-color:#e6c27a}
.snd-box .sa{display:block;width:calc(100% - 32px);margin:8px 16px 16px;height:44px;border-radius:10px;border:1px solid #6b5a33;background:#1d2620;color:#efe6d2;font-weight:600;cursor:pointer}`;
  let box = null;
  function row(k, label) {
    const on = set[k + 'On'];
    return `<div class="sr"><span>${label}</span><input type="range" min="0" max="100" step="5" value="${Math.round(set[k] * 100)}" style="--p:${Math.round(set[k] * 100)}%" data-v="${k}" aria-label="${label} volume"${on ? '' : ' disabled'}><button class="tg" data-t="${k}" aria-pressed="${on}">${on ? 'On' : 'Off'}</button></div>`;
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
        set[k] = e.target.value / 100; e.target.style.setProperty('--p', e.target.value + '%'); keep(); levels(0.05);
      });
      box.addEventListener('change', e => { if (e.target.dataset?.v === 'sfx') play('tap'); });   // a sample at the new level
    }
    fill(); box.showModal();
  }

  const api = { music, play, sting, preload, warm, fight: () => preload(FIGHT.concat('sting-win', 'sting-lose')), open, taps: (on = true) => { taps = on; }, now: () => ({ track, playing: !!el && !el.paused, ctx: ctx && ctx.state }), settings: () => ({ ...set }) };
  return { ...api, inFrame };
})();
