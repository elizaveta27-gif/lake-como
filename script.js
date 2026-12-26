(() => {
  const gate = document.querySelector('[data-envelope-gate]');
  const openEnvelope = document.querySelector('[data-open-envelope]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (gate && openEnvelope) {
    gate.hidden = false;
    document.body.classList.add('envelope-active');
    openEnvelope.addEventListener('click', () => {
      if (gate.classList.contains('is-opening')) return;
      gate.classList.add('is-opening');
      openEnvelope.disabled = true;
      window.setTimeout(() => {
        gate.hidden = true;
        document.body.classList.remove('envelope-active');
        document.querySelector('#couple-names')?.focus({ preventScroll: true });
      }, reducedMotion.matches ? 0 : 1800);
    });
  }

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.id === 'venue' ? 1100 : 0;
          window.setTimeout(() => entry.target.classList.add('is-revealed'), delay);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.lake-reveal').forEach((element) => {
      element.classList.add('will-reveal');
      revealObserver.observe(element);
    });
  }

  const countdown = document.querySelector('[data-wedding-date]');
  const scrollButton = document.querySelector('[data-scroll-to]');
  const storyButton = document.querySelector('[data-open-story]');
  const storyDialog = document.querySelector('[data-story-dialog]');
  const program = document.querySelector('.program');

  if (scrollButton) {
    scrollButton.addEventListener('click', () => {
      const target = document.getElementById(scrollButton.dataset.scrollTo);
      if (!target) return;
      if (reducedMotion.matches) { target.scrollIntoView({ behavior: 'instant', block: 'start' }); return; }
      const start = window.scrollY;
      const end = Math.min(start + target.getBoundingClientRect().top, document.documentElement.scrollHeight - window.innerHeight);
      const duration = 1050;
      let startTime;
      let frame;
      const cancel = () => { cancelAnimationFrame(frame); cleanup(); };
      const cleanup = () => ['wheel', 'touchstart', 'keydown'].forEach(type => window.removeEventListener(type, cancel));
      const step = (now) => {
        if (startTime === undefined) startTime = now;
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        window.scrollTo({ top: start + (end - start) * eased, behavior: 'instant' });
        if (progress < 1) frame = requestAnimationFrame(step); else cleanup();
      };
      ['wheel', 'touchstart', 'keydown'].forEach(type => window.addEventListener(type, cancel, { passive: true, once: true }));
      frame = requestAnimationFrame(step);
    });
  }

  if (storyButton && storyDialog) {
    storyButton.addEventListener('click', () => storyDialog.showModal());
    storyDialog.querySelector('[data-close-story]')?.addEventListener('click', () => storyDialog.close());
    storyDialog.addEventListener('click', (event) => {
      if (event.target === storyDialog) storyDialog.close();
    });
    storyDialog.addEventListener('close', () => storyButton.focus());
  }

  if (program && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('has-motion');
    const items = [...program.querySelectorAll('.program__timeline li')];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -4% 0px' });
    items.forEach((item) => observer.observe(item));
  }

  if (!countdown) return;

  const target = new Date(countdown.dataset.weddingDate);
  const status = countdown.querySelector('[data-countdown-status]');
  const units = Object.fromEntries([...countdown.querySelectorAll('[data-unit]')].map((item) => [item.dataset.unit, item]));
  const pad = (value) => String(value).padStart(2, '0');
  const previous = {};
  let ticker;

  const render = () => {
    const remaining = Math.max(0, target.getTime() - Date.now());
    const totalSeconds = Math.ceil(remaining / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };

    Object.entries(values).forEach(([unit, value]) => {
      if (!units[unit]) return;
      const next = pad(value);
      if (previous[unit] !== next) {
        units[unit].textContent = next;
        previous[unit] = next;
      }
    });

    if (status) status.textContent = remaining === 0 ? 'Торжество уже состоялось' : '';
    if (remaining === 0 && ticker) window.clearInterval(ticker);
  };

  render();
  if (target.getTime() > Date.now()) ticker = window.setInterval(render, 1000);
})();
