// Shared UI behaviors: mobile navbar, scroll reveals, counters, toasts, and homepage telemetry

function initHeader() {
  const header = document.querySelector('.site-header');
  const toggleBtn = document.getElementById('mobileNavToggle');
  const drawer = document.getElementById('mobileDrawer');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        drawer.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }
}

function initScrollReveals() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  elements.forEach(el => observer.observe(el));
}

function animateCounter(el, targetVal) {
  const target = Number(targetVal);
  if (Number.isNaN(target)) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const suffix = el.dataset.suffix || '';
  if (prefersReduced) {
    el.textContent = target.toLocaleString() + suffix;
    return;
  }

  const duration = 900;
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased).toLocaleString() + suffix;
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;

  if (!('IntersectionObserver' in window)) {
    counters.forEach(el => animateCounter(el, el.dataset.countTo));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target, entry.target.dataset.countTo);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  counters.forEach(el => observer.observe(el));
}

// Escape HTML special characters before inserting user strings into templates
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(title, message, variant = 'info') {
  let stack = document.getElementById('toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${variant}`;
  toast.innerHTML = `
    <div>
      <div class="toast-title">${escapeHTML(title)}</div>
      <div class="toast-msg">${escapeHTML(message)}</div>
    </div>
  `;
  stack.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 220ms ease';
    setTimeout(() => toast.remove(), 230);
  }, 3200);
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function hydrateHomepageTelemetry() {
  const heroWorkouts = document.getElementById('heroLiveWorkouts');
  if (!heroWorkouts || !window.VelocityData) return;

  const workouts = VelocityData.readJSON(VelocityData.STORAGE_KEYS.WORKOUTS, []);
  const reaction = VelocityData.readJSON(VelocityData.STORAGE_KEYS.REACTION, { attemptsMs: [] });
  const scoreObj = VelocityData.computePerformanceScore();
  const streak = VelocityData.computeWorkoutStreak(workouts);
  const totalVolume = workouts.reduce((sum, w) => sum + (Number(w.volumeKg) || 0), 0);
  const bestReaction = reaction.attemptsMs && reaction.attemptsMs.length
    ? Math.min(...reaction.attemptsMs)
    : 232;

  heroWorkouts.textContent = workouts.length;
  const heroStreak = document.getElementById('heroLiveStreak');
  const heroScore = document.getElementById('heroLiveScore');
  if (heroStreak) heroStreak.textContent = `${streak}D`;
  if (heroScore) heroScore.textContent = scoreObj.total;

  const featVol = document.getElementById('featTotalVolume');
  const featRx = document.getElementById('featBestReaction');
  const featStreak = document.getElementById('featActiveStreak');
  const featWorkouts = document.getElementById('featSessionsLogged');

  if (featVol) featVol.dataset.countTo = String(totalVolume);
  if (featRx) featRx.dataset.countTo = String(bestReaction);
  if (featStreak) featStreak.dataset.countTo = String(streak);
  if (featWorkouts) featWorkouts.dataset.countTo = String(workouts.length);
}

window.VelocityUI = {
  showToast,
  escapeHTML,
  refreshIcons,
  animateCounter
};

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  hydrateHomepageTelemetry();
  initScrollReveals();
  initCounters();
  refreshIcons();
});