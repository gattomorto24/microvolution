// Lingua, tuffo guidato dallo scorrimento, video, sistema di chi visita. Nessun dato esce da questa pagina.
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const num = (v) => Math.round(v).toLocaleString(root.lang === 'it' ? 'it-IT' : 'en-US', { useGrouping: 'always' });
  const TITLES = { it: "MICROVOLUTION — dalla goccia all'oceano", en: 'MICROVOLUTION — from droplet to ocean' };
  const TIERS = [[0, 'Micro', 'Micro'], [25, 'Piccolo', 'Small'], [80, 'Sviluppato', 'Developed'], [160, 'Dominante', 'Dominant'], [300, 'Larva', 'Larva'], [900, 'Girino', 'Tadpole'], [2500, 'Protopesce', 'Proto-fish'], [5000, 'Corazzato', 'Armored'], [10000, 'Pesciolino', 'Fry'], [16000, 'Pesce', 'Fish'], [25000, 'Pesce predatore', 'Hunter fish'], [35000, 'Pesce grande', 'Big fish'], [50000, 'Gigante', 'Giant'], [70000, 'Titano', 'Titan'], [100000, 'Leviatano', 'Leviathan'], [200000, 'Behemoth', 'Behemoth'], [500000, 'Colosso', 'Colossus'], [1000000, 'Sovrano degli oceani', 'Sovereign of the oceans'], [2500000, 'Leggenda vivente', 'Living legend'], [5000000, 'Forza della natura', 'Force of nature'], [10000000, 'Isola vivente', 'Living island'], [25000000, 'Continente vivente', 'Living continent'], [50000000, 'Pianeta vivente', 'Living planet'], [100000000, 'Divinità del mare', 'Deity of the sea']];
  const worlds = $$('.mondo').map((el) => ({ el, beast: $('.bestia', el), text: $('.didascalia', el), a: +el.dataset.da, b: +el.dataset.a }));

  // --- lingua
  let paint = () => {};
  function speak(lang) {
    root.lang = lang;
    if (worlds.length) document.title = TITLES[lang];
    for (const w of worlds) $('.misura', w.el).textContent = `${num(w.a)} → ${w === worlds.at(-1) ? '∞' : num(w.b)}`;
    for (const t of $$('.tacche span')) t.textContent = num(+t.dataset.m);
    paint();
  }
  $('.lingua')?.addEventListener('click', () => {
    const lang = root.lang === 'it' ? 'en' : 'it';
    try { localStorage.setItem('lingua', lang); } catch { /* memoria del browser spenta: vale per questa visita */ }
    speak(lang);
  });

  // --- tuffo: la massa cresce scorrendo, e quando un'acqua non basta se ne apre una più grande
  const dive = $('.tuffo');
  if (dive && root.classList.contains('moto')) {
    const scene = $('.scena'), intro = $('.apertura'), mass = $('.massa'), tier = $('.livello'), dot = $('.cursore'), marks = $('.tacche');
    const place = (m) => (Math.log10(m) - 1) / 7;
    for (const m of [10, ...worlds.map((w) => w.b)]) {
      const s = document.createElement('span'); s.dataset.m = m; s.style.left = place(m) * 100 + '%'; marks.append(s);
    }
    const rim = document.createElement('div'); rim.className = 'orlo'; scene.append(rim);
    let queued = false;
    paint = () => {
      queued = false;
      const W = scene.clientWidth, H = scene.clientHeight, small = W < 800;
      const p = clamp(-dive.getBoundingClientRect().top / (dive.offsetHeight - H)) * worlds.length;
      const full = Math.hypot(W, H) * 0.62, home = small ? { x: W * .5, y: H * .28, r: Math.min(W * .38, H * .2) } : { x: W * .72, y: H * .48, r: Math.min(H * .36, W * .23) };
      const mid = small ? { x: W * .5, y: H * .36 } : { x: W * .6, y: H * .44 };
      const opened = worlds.map((_, i) => i ? smooth((p - i + .22) / .34) : smooth(p / .3));
      let ring = null;
      worlds.forEach((w, i) => {
        const e = opened[i], t = p - i, hidden = (i > 0 && e <= 0) || opened[i + 1] >= 1;
        w.el.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) return;
        const x = i ? mid.x : mix(home.x, mid.x, e), y = i ? mid.y : mix(home.y, mid.y, e), r = i ? e * full * 1.25 : mix(home.r, full * 1.25, e);
        w.el.style.setProperty('--x', x + 'px'); w.el.style.setProperty('--y', y + 'px'); w.el.style.setProperty('--r', r + 'px');
        const fit = small ? 1 : Math.min(1, H / 760);
        w.beast.style.setProperty('--s', (i ? mix(.34, 1.3, clamp((t + .1) / 1.05)) : mix(home.r * 1.45 / w.beast.offsetWidth, 1.25, smooth(p / .95)) / fit) * fit);
        w.text.style.setProperty('--v', smooth((t - (i ? .14 : .26)) / .14) * (i === worlds.length - 1 ? 1 : 1 - smooth((t - .74) / .1)));
        if (e < 1) ring = { x, y, r };
      });
      if (ring) { rim.style.cssText = `width:${ring.r * 2}px;height:${ring.r * 2}px;transform:translate(${ring.x - ring.r}px,${ring.y - ring.r}px)`; } else rim.style.cssText = 'display:none';
      const v = 1 - smooth(p / .2);
      intro.style.setProperty('--v', v); intro.classList.toggle('via', v <= 0);
      const i = Math.min(worlds.length - 1, Math.floor(p)), w = worlds[i], m = 10 ** mix(Math.log10(w.a), Math.log10(w.b), clamp(p - i));
      mass.textContent = num(m); tier.textContent = TIERS.findLast((x) => m + .5 >= x[0])[root.lang === 'it' ? 1 : 2]; dot.style.left = place(m) * 100 + '%';
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    for (const w of worlds) w.beast.addEventListener('load', ask);
  }

  const bar = $('.testata'), solid = () => bar.classList.toggle('piena', !dive || dive.getBoundingClientRect().bottom < 60);
  addEventListener('scroll', solid, { passive: true }); solid();

  // --- video: parte da solo solo quando si vede, e si può fermare
  const video = $('video'), stop = $('.ferma');
  if (video) {
    let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
    const apply = () => { if (wanted && seen) video.play().catch(() => {}); else video.pause(); stop.dataset.moto = wanted ? 1 : 0; };
    stop.hidden = false; apply();
    stop.addEventListener('click', () => { wanted = !wanted; apply(); });
    new IntersectionObserver((r) => { seen = r[0].isIntersecting; apply(); }, { threshold: .3 }).observe(video);
  }

  // --- il file giusto per primo
  const ua = navigator.userAgent, mine = /Android/.test(ua) ? 'android' : /iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iphone' : /Windows/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'mac' : /Linux/.test(ua) ? 'linux' : '';
  const row = mine && $(`[data-sistema="${mine}"]`);
  if (row) { row.classList.add('tuo'); root.classList.add('noto'); }

  speak(root.lang === 'it' ? 'it' : 'en');
})();
