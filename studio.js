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
    artButtons.forEach(button => { button.hidden = false; button.disabled = paused || !button.animate; });
    if (paused) {
      document.querySelectorAll('.confetti').forEach(el => el.remove());
      document.querySelectorAll('.cover img, .jumper').forEach(img => {
        if (img.getAnimations) img.getAnimations().forEach(effect => effect.cancel());
      });
    }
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
    // Leave real spaces between words for selection and accessible reading.
    const heading = document.querySelector('.games-heading [data-en]');
    const words = heading.textContent.split(' ');
    heading.replaceChildren();
    words.forEach((word, i) => {
      const part = document.createElement('span');
      part.textContent = word;
      part.style.setProperty('--beat', i * .115 + 's');
      if (i) heading.append(' ');
      heading.append(part);
    });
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
      const range = Math.max(1, root.scrollHeight - innerHeight);
      progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / range)) + ')';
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

  // The cottage stays usable with motion turned off.
  const about = document.querySelector('#about');
  const lights = about.querySelector('.light-switch');
  lights.hidden = false;
  lights.addEventListener('click', () => {
    lights.setAttribute('aria-pressed', String(about.classList.toggle('dusk')));
  });

  const progress = document.querySelector('.progress');
  const artButtons = document.querySelectorAll('.play-art');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  for (const button of artButtons) {
    const card = button.closest('.game');
    const cover = card.querySelector('.cover');
    const jumper = button.querySelector('.jumper');
    const pantry = card.classList.contains('pantry');
    const side = pantry ? -1 : 1;
    let frame, flip;
    function reset() {
      cancelAnimationFrame(frame);
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    }
    card.addEventListener('pointermove', event => {
      if (!finePointer.matches || button.disabled || event.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        const y = (event.clientY - box.top) / box.height - .5;
        card.style.setProperty('--ry', x * 9 + 'deg');
        card.style.setProperty('--rx', -y * 7 + 'deg');
      });
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);

    // Use local coordinates so the burst also follows a tap on a small screen.
    button.addEventListener('click', event => {
      if (button.disabled || !button.animate) return;
      const onImage = event.detail && !event.target.closest('.perch');
      const x = onImage ? event.offsetX : cover.clientWidth * .5;
      const y = onImage ? event.offsetY : cover.clientHeight * .52;
      // Tuck, turn over the rim, land, then spring back to the starting spot.
      const arc = Math.min(cover.clientWidth * .18, mobile.matches ? 80 : 104) * side;
      const peak = mobile.matches ? 22 : Math.min(cover.clientWidth * .1, 48);
      flip?.cancel();
      button.classList.add('flipping');
      flip = jumper.animate([
        {transform:'none'},
        {transform:'scale(1.16,.72)',offset:.1},
        {transform:`translate(${arc*.52}px,-${peak}px) rotate(${side*175}deg)`,offset:.29},
        {transform:`translateX(${arc}px) rotate(${side*360}deg) scale(1.15,.8)`,offset:.5},
        {transform:`translate(${arc*.4}px,-${peak*.78}px) rotate(${side*342}deg)`,offset:.73},
        {transform:`rotate(${side*360}deg) scale(1.08,.9)`,offset:.91},
        {transform:`rotate(${side*360}deg)`}
      ], {duration:990,easing:'ease-in-out'});
      flip.onfinish = flip.oncancel = event => {
        if (event.target === flip) button.classList.remove('flipping');
      };
      const colors = pantry ? ['#ff5476','#fff1d0','#ff7979'] : ['#ffdf4a','#fffef1','#83ffdf'];
      const radius = Math.min(cover.clientWidth * .28, 132);
      cover.querySelectorAll('.confetti').forEach(el => el.remove());
      for (let i = 0; i < 12; i++) {
        const dot = document.createElement('i');
        dot.className = 'confetti ' + (pantry ? 'heart' : 'star');
        dot.setAttribute('aria-hidden','true');
        dot.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + colors[i%3];
        cover.append(dot);
        const angle = i * Math.PI / 6;
        const distance = radius * (i%2 ? .62 : 1);
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance * .78 - 22;
        const fly = dot.animate([
          {transform:'scale(.12)',opacity:0},
          {opacity:1,offset:.14},
          {transform:'translate(' + dx*.75 + 'px,' + (dy*.75-10) + 'px) scale(1.1) rotate(' + dx*.35 + 'deg)',opacity:1,offset:.56},
          {transform:'translate(' + dx + 'px,' + dy + 'px) scale(.4) rotate(' + dx*.6 + 'deg)',opacity:0}
        ], {duration:680 + 80*(i%4), easing:'ease-out'});
        fly.onfinish = fly.oncancel = () => dot.remove();
      }
      cover.querySelector('img').animate([
        {transform:'scale(1)'},{transform:'scale(1.065)',offset:.35},{transform:'scale(1)'}
      ], {duration:480,easing:'ease-in-out'});
    });
  }

  // Replay entrances only after the whole item has left the viewport.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target;
        el.classList.toggle('in-view', entry.isIntersecting);
        if (entry.isIntersecting && !root.classList.contains('paused')) {
          el.classList.add('pop');
        } else if (!entry.isIntersecting && !el.getAnimations?.().some(a => a.animationName === 'arrive')) {
          el.classList.remove('pop');
        }
      }
    });
    // A tall screen may show both cards before the visitor chooses Games.
    document.querySelectorAll('a[href="#games"]').forEach(link => {
      link.addEventListener('click', () => {
        if (!root.classList.contains('motion-ok')) return;
        document.querySelectorAll('.launch.pop, #games-title.in-view').forEach(el => {
          if (!el.getAnimations) return;
          for (const effect of el.getAnimations({subtree:true})) {
            if (['word-jump', 'ink-line', 'card-land'].includes(effect.animationName)) {
              effect.currentTime = 0;
              effect.play();
            }
          }
        });
      });
    });
    // Keep the observer on a stationary grid cell while its card flies in.
    const cards = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const cell = entry.target;
        if (entry.intersectionRatio >= .18) {
          cell.classList.add('in-view', 'pop');
        } else if (!entry.isIntersecting) {
          cell.classList.remove('in-view', 'pop');
        }
      }
    }, {threshold:[0, .18]});
    document.querySelectorAll('.reveal').forEach(el => {
      (el.matches('.launch') ? cards : observer).observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
  }

  setLanguage(read('lang') === 'en' ? 'en' : 'vi');
  setMotion(reduce.matches || read('motion') === 'off');
  langs.hidden = menu.hidden = motion.hidden = false;
  highlight();
})();
