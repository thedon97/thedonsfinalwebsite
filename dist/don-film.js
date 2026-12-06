/* The Don — homepage opening film: entrance curtain, two-scene reel, 3D invitation. */
(() => {
  const film = document.getElementById('df-film');
  if (!film) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---- entrance curtain (first visit of the session only) ---- */
  const curtain = document.querySelector('.df-curtain');
  if (curtain && root.classList.contains('df-curtain-on')) {
    let closed = false;
    const open = () => {
      if (closed) return; closed = true;
      try { sessionStorage.setItem('df-curtain-seen', '1'); } catch (e) {}
      curtain.classList.add('is-open');
      setTimeout(() => { curtain.classList.add('is-gone'); root.classList.remove('df-curtain-on'); }, 1300);
    };
    curtain.querySelector('.df-curtain-skip')?.addEventListener('click', open);
    curtain.addEventListener('click', open);
    addEventListener('keydown', open, { once: true });
    setTimeout(open, 1900);
  }

  /* ---- two-scene reel ---- */
  const videos = [...film.querySelectorAll('.df-video')];
  const scenes = [...film.querySelectorAll('.df-scene')];
  const ambient = [...film.querySelectorAll('.df-ambient img')];
  const steps = [...film.querySelectorAll('.df-progress button')];
  const toggle = film.querySelector('.df-toggle');
  let current = 0, userPaused = reduced, inView = true, raf = 0;

  const setScene = (i, restart = true) => {
    current = i;
    videos.forEach((v, k) => {
      v.classList.toggle('is-active', k === i);
      if (k !== i) v.pause();
    });
    scenes.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.toggleAttribute('inert', k !== i);
      s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
    ambient.forEach((a, k) => a.classList.toggle('is-active', k === i));
    steps.forEach((b, k) => { b.setAttribute('aria-current', k === i ? 'true' : 'false'); if (k !== i) b.style.setProperty('--p', k < i ? 1 : 0); });
    const v = videos[i];
    if (restart) { try { v.currentTime = 0; } catch (e) {} }
    play();
    /* warm the next clip once this one is running */
    const next = videos[(i + 1) % videos.length];
    if (next.preload !== 'auto') next.preload = 'auto';
  };

  const play = () => {
    const v = videos[current];
    if (userPaused || !inView || document.hidden) { v.pause(); return; }
    const p = v.play();
    if (p && p.catch) p.catch(() => { userPaused = true; sync(); });
    sync();
  };
  const sync = () => film.classList.toggle('is-paused', userPaused);

  /* fit the opening exactly between the header/banner and the bottom of the screen */
  const fit = () => {
    const top = film.getBoundingClientRect().top + scrollY;
    if (top > 0 && top < 400) film.style.setProperty('--df-top', `${Math.round(top)}px`);
  };
  fit();
  addEventListener('resize', fit, { passive: true });
  addEventListener('load', fit);

  /* live ambient: a tiny cover-cropped copy of the playing clip, blurred by CSS (desktop only) */
  const live = film.querySelector('.df-live');
  /* desktop now plays its own widescreen film full-bleed, so the blurred canvas copy is retired */
  const ctx = null;
  let frame = 0;
  const drawLive = () => {
    const v = videos[current];
    if (!ctx || v.readyState < 2 || !v.videoWidth) return;
    const cw = live.width, ch = live.height, vr = v.videoWidth / v.videoHeight, cr = cw / ch;
    let sw = v.videoWidth, sh = v.videoHeight, sx = 0, sy = 0;
    if (vr < cr) { sh = sw / cr; sy = (v.videoHeight - sh) * 0.45; } else { sw = sh * cr; sx = (v.videoWidth - sw) / 2; }
    try { ctx.drawImage(v, sx, sy, sw, sh, 0, 0, cw, ch); film.classList.add('has-live'); } catch (e) {}
  };

  const tick = () => {
    const v = videos[current];
    if (v.duration) steps[current]?.style.setProperty('--p', Math.min(1, v.currentTime / v.duration));
    if (ctx && inView && !v.paused && (frame++ % 3 === 0)) drawLive();
    raf = requestAnimationFrame(tick);
  };

  videos.forEach((v, k) => v.addEventListener('ended', () => setScene((k + 1) % videos.length)));
  steps.forEach((b, k) => b.addEventListener('click', () => { userPaused = false; setScene(k); }));
  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    toggle.setAttribute('aria-label', userPaused ? 'Play the film' : 'Pause the film');
    play();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; play(); }, { threshold: 0.15 }).observe(film);
  }
  document.addEventListener('visibilitychange', play);

  setScene(0, false);
  if (!reduced) raf = requestAnimationFrame(tick);
  addEventListener('pagehide', () => cancelAnimationFrame(raf));

  /* ---- "View in 3D": glide to the 3D ring and switch on free rotation ---- */
  document.querySelectorAll('[data-df-open-3d]').forEach((a) => a.addEventListener('click', (e) => {
    const stage = document.getElementById('cad-stage');
    if (!stage) return;
    e.preventDefault();
    const story = stage.closest('.cad-story') || stage;
    scrollTo({ top: scrollY + story.getBoundingClientRect().top, behavior: reduced ? 'instant' : 'smooth' });
    setTimeout(() => {
      const explore = document.getElementById('explore-toggle');
      if (explore && explore.getAttribute('aria-pressed') !== 'true') explore.click();
    }, reduced ? 50 : 900);
  }));
})();
