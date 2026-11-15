(() => {
  const countdown = document.querySelector('[data-wedding-date]');
  const scrollButton = document.querySelector('[data-scroll-to]');
  const storyButton = document.querySelector('[data-open-story]');
  const storyDialog = document.querySelector('[data-story-dialog]');
  const program = document.querySelector('.program');

  if (scrollButton) {
    scrollButton.addEventListener('click', () => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      document.getElementById(scrollButton.dataset.scrollTo)?.scrollIntoView({ behavior, block: 'start' });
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
        units[unit].classList.remove('is-ticking');
        void units[unit].offsetWidth;
        units[unit].classList.add('is-ticking');
        previous[unit] = next;
      }
    });

    if (status) status.textContent = remaining === 0 ? 'Торжество уже состоялось' : '';
    if (remaining === 0 && ticker) window.clearInterval(ticker);
  };

  render();
  if (target.getTime() > Date.now()) ticker = window.setInterval(render, 1000);
})();
