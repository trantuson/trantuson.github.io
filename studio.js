(() => {
  'use strict';
  const root = document.documentElement;
  const nav = document.querySelector('nav');
  const menu = document.querySelector('#menu');
  const motion = document.querySelector('#motion');
  const langs = document.querySelector('.lang');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const anchors = Array.from(nav.querySelectorAll('a'));
  const sections = anchors.map(a => document.querySelector(a.hash));
  const read = key => { try { return localStorage.getItem('monsolia.' + key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem('monsolia.' + key, value); } catch {} };
  const texts = Array.from(document.querySelectorAll('[data-en], [data-alt], [data-label]'), el => {
    const attr = el.hasAttribute('data-alt') ? 'alt' : el.hasAttribute('data-label') ? 'aria-label' : '';
    return {el, attr, vi: attr ? el.getAttribute(attr) : el.textContent, en: el.dataset.en || el.dataset.alt || el.dataset.label};
  });
  const title = document.title;
  const description = document.querySelector('meta[name="description"]');
  const original = description.content;

  function setMotion(paused) {
    root.classList.toggle('paused', paused);
    root.classList.toggle('motion-ok', !paused);
    motion.setAttribute('aria-pressed', String(paused));
    document.querySelector('.mascot').disabled = paused;
    const label = root.lang === 'vi'
      ? (paused ? 'Bật chuyển động' : 'Dừng chuyển động')
      : (paused ? 'Resume motion' : 'Pause motion');
    motion.setAttribute('aria-label', label);
    motion.title = label;
  }

  function setLanguage(lang) {
    root.lang = lang;
    for (const text of texts) {
      if (text.attr) text.el.setAttribute(text.attr, text[lang]);
      else text.el.textContent = text[lang];
    }
    for (const button of langs.children) button.setAttribute('aria-pressed', String(button.lang === lang));
    document.title = lang === 'vi' ? title : 'Monsolia Games — Indie Mobile Games | MindQuest & Pantry Pals';
    description.content = lang === 'vi' ? original : 'Discover MindQuest picture puzzles and the relaxing food sorting game Pantry Pals: Cozy Sort from Monsolia Games.';
    setMotion(root.classList.contains('paused'));
  }

  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('header')) setOpen(false);
  });
  mobile.addEventListener('change', () => setOpen(false));
  for (const button of langs.children) {
    button.addEventListener('click', () => {
      setLanguage(button.lang);
      save('lang', button.lang);
      highlight();
    });
  }
  motion.addEventListener('click', () => {
    const pause = !root.classList.contains('paused');
    setMotion(pause);
    save('motion', pause ? 'off' : 'on');
  });
  reduce.addEventListener('change', e => setMotion(e.matches || read('motion') === 'off'));

  // Track the active section even when the last block is shorter than the screen.
  let queued = false;
  function highlight() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      let index = 0;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= Math.max(100, innerHeight * .3)) index = i;
      });
      if (scrollY + innerHeight >= root.scrollHeight - 2) {
        const about = document.getElementById("about");
        const nearAbout = location.hash === "#about" && about.getBoundingClientRect().top >= -5;
        index = nearAbout ? sections.indexOf(about) : sections.length - 1;
      }
      anchors.forEach((a, i) => {
        if (i === index) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  window.addEventListener('load', highlight);
  window.addEventListener("hashchange", highlight);

  setLanguage(read('lang') === 'en' ? 'en' : 'vi');
  setMotion(reduce.matches || read('motion') === 'off');
  langs.hidden = menu.hidden = motion.hidden = false;
  highlight();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!root.classList.contains('paused') && !reduce.matches) entry.target.classList.add('pop');
        observer.unobserve(entry.target);
      }
    }, {threshold: .08});
    document.querySelectorAll('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) observer.observe(el);
    });
  }
})();
