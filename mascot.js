// Bring Sol to life on touch, mouse or keyboard. CSS handles the idle poses.
(() => {
  const sol = document.querySelector('.mascot');
  const face = sol.querySelector('.face');
  const rest = () => {
    face.style.removeProperty('transform');
    sol.classList.remove('greeting');
    sol.querySelectorAll('.sparkle').forEach(el => el.remove());
  };
  sol.addEventListener('pointermove', event => {
    if (sol.disabled || event.pointerType !== 'mouse') return;
    const bounds = sol.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    face.style.transform = 'translate(' + x * 17 + 'px,' + y * 12 + 'px)';
  });
  sol.addEventListener('pointerleave', () => face.style.removeProperty('transform'));
  sol.addEventListener('click', () => {
    if (sol.disabled || sol.classList.contains('greeting')) return;
    sol.classList.add('greeting');
    for (let i = 0; i < 10; i++) {
      const el = document.createElement('i');
      el.className = 'sparkle';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = i%3 ? '✦' : '♥';
      const angle = (i / 9 * 1.24 - 1.12) * Math.PI;
      el.style.left = (48 + 37 * Math.cos(angle)) + '%';
      el.style.top = (49 + 35 * Math.sin(angle)) + '%';
      el.style.setProperty('--x', 4 * Math.cos(angle) + 'em');
      el.style.setProperty('--y', (3 * Math.sin(angle) - 1.5) + 'em');
      el.style.animationDelay = (i%4) * 60 + 'ms';
      sol.append(el);
    }
  });
  sol.addEventListener('animationend', e => { if (e.animationName === 'hop') rest(); });
  new MutationObserver(() => { if (sol.disabled) rest(); }).observe(sol,{attributes:true,attributeFilter:['disabled']});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      sol.closest('.land').classList.toggle('asleep', !entry.isIntersecting);
    }).observe(sol);
  }
})();
