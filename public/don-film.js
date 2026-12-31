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
      setTimeout(() => { curtain.classList.add('is-gone'); root.classList.remove('df-curtain-on'); recover(); }, 1300);
    };
    curtain.querySelector('.df-curtain-skip')?.addEventListener('click', open);
    curtain.addEventListener('click', open);
    addEventListener('keydown', open, { once: true });
    setTimeout(open, 2400);
  }

  /* ---- two-scene reel ---- */
  const videos = [...film.querySelectorAll('.df-video')];
  const scenes = [...film.querySelectorAll('.df-scene')];
  const ambient = [...film.querySelectorAll('.df-ambient img')];
  const steps = [...film.querySelectorAll('.df-progress button')];
  const toggle = film.querySelector('.df-toggle');
  let current = 0, userPaused = false, inView = true, raf = 0, retryArmed = false;
  let startupTimers = [];
  let hasPlayed = false;
  /* autoplay must never depend on the visitor pressing play: keep every clip muted + inline */
  videos.forEach((v) => { v.autoplay = v === videos[0]; if (v.autoplay) v.setAttribute('autoplay', ''); else v.removeAttribute('autoplay'); v.preload = v.autoplay ? 'auto' : 'none'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.removeAttribute('controls'); v.addEventListener('canplay', () => { if (v === videos[current] && v.paused) play(); }); });
  /* if the browser refuses to start (low-power mode, data saver), try again on the first touch, scroll or key, silently */
  const armRetry = () => {
    if (retryArmed) return; retryArmed = true;
    const again = () => { retryArmed = false; ['touchstart', 'pointerdown', 'scroll', 'keydown', 'wheel'].forEach((t) => removeEventListener(t, again, true)); play(); };
    ['touchstart', 'pointerdown', 'scroll', 'keydown', 'wheel'].forEach((t) => addEventListener(t, again, { capture: true, passive: true }));
  };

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
    v.preload = 'auto';
    if (restart) { try { v.currentTime = 0; } catch (e) {} }
    play();
  };

  // Recover a browser pause even after the startup timers have expired.
  const recover = () => {
    const v = videos[current];
    if (inView && !userPaused && !document.hidden && !v.ended && (v.paused || v.readyState < 3)) play();
  };
  videos.forEach(v => {
    v.addEventListener('pause', () => {
      if (v === videos[current] && !userPaused && inView) setTimeout(recover, 200);
    });
    v.addEventListener('timeupdate', () => {
      if (v === videos[current] && v.currentTime >= 2) {
        const next = videos[(current + 1) % videos.length];
        if (next.preload !== 'auto') next.preload = 'auto';
      }
    });
  });

  const play = () => {
    const v = videos[current];
    if (userPaused || (!inView && hasPlayed) || document.hidden || root.classList.contains('df-viewer-on')) { v.pause(); return; }
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => armRetry());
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
    new IntersectionObserver(([e]) => root.classList.toggle('df-film-inview', e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] }).observe(film);
  }
  videos.forEach(v => v.addEventListener('playing', () => { if (v === videos[current]) hasPlayed = true; }));
  document.addEventListener('visibilitychange', play);
  // Retry after first paint, media readiness and curtain opening without waiting for input.
  addEventListener('pageshow', play);
  addEventListener('load', play, { once: true });
  videos.forEach(v => ['loadeddata', 'canplaythrough'].forEach(type => v.addEventListener(type, () => {
    if (v === videos[current] && v.paused) play();
  })));
  startupTimers = [0, 100, 500, 1500, 2800, 4200, 6500, 10000].map(delay => setTimeout(() => {
    recover();
  }, delay));

  setScene(0, false);
  if (!reduced) raf = requestAnimationFrame(tick);
  addEventListener('pagehide', () => { cancelAnimationFrame(raf); startupTimers.forEach(clearTimeout); });

  /* ---- 3D model: a full-screen viewer opened by the floating button. The 3D engine and the
     ring model (~5 MB) download only the first time someone opens it, never on page load. ---- */
  const viewer = document.getElementById('cad-viewer');
  const floatBtn = document.querySelector('.df-float');
  let loaded = null, opener = null;
  const startExplore = () => {
    const explore = document.getElementById('explore-toggle');
    if (explore && explore.getAttribute('aria-pressed') !== 'true') explore.click();
  };
  const load3d = () => loaded || (loaded = new Promise((resolve) => {
    const sc = document.createElement('script');
    sc.type = 'module';
    sc.src = viewer.dataset.src;
    sc.onload = resolve; sc.onerror = resolve;
    document.body.appendChild(sc);
  }));
  const openViewer = (e) => {
    if (!viewer) return;
    e?.preventDefault();
    opener = document.activeElement;
    viewer.hidden = false;
    viewer.classList.add('is-open');
    root.classList.add('df-viewer-on');
    play(); /* pauses the film while the viewer covers it */
    viewer.querySelector('.df-viewer-close')?.focus({ preventScroll: true });
    load3d().then(() => setTimeout(startExplore, 60));
  };
  const closeViewer = () => {
    if (!viewer || viewer.hidden) return;
    viewer.classList.remove('is-open');
    viewer.hidden = true;
    root.classList.remove('df-viewer-on');
    play();
    opener?.focus?.({ preventScroll: true });
  };
  document.querySelectorAll('[data-df-open-3d]').forEach((a) => a.addEventListener('click', openViewer));
  viewer?.querySelector('.df-viewer-close')?.addEventListener('click', closeViewer);
  viewer?.querySelector('.cad-skip')?.addEventListener('click', closeViewer);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeViewer(); });
  if (location.hash === '#cad-stage' || location.hash === '#cad-viewer') openViewer();
  /* warm the 3D files once the visitor shows intent (hover or first touch on the button) */
  ['pointerenter', 'touchstart'].forEach((t) => floatBtn?.addEventListener(t, () => {
    if (loaded || floatBtn.dataset.warm) return;
    floatBtn.dataset.warm = '1';
    for (const href of ['/monarch/vendor/three.module.js', viewer?.dataset.src]) {
      if (!href) continue;
      const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = href; document.head.appendChild(l);
    }
  }, { passive: true }));
})();

