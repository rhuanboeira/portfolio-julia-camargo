// Preloader proporcional ao carregamento real: espera as fontes e a foto principal
// (com limite máximo), é rápido em visitas repetidas e nunca bloqueia a página.
import { root } from '../core/env.js';

const MAX_WAIT = 2800;

const wait = (ms) => new Promise((r) => window.setTimeout(r, ms));

function imageReady(img) {
  if (!img) return Promise.resolve();
  if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  return new Promise((resolve) => {
    img.addEventListener('load', resolve, { once: true });
    img.addEventListener('error', resolve, { once: true });
  });
}

function visitedBefore() {
  try {
    const seen = sessionStorage.getItem('jc:visited') === '1';
    sessionStorage.setItem('jc:visited', '1');
    return seen;
  } catch {
    return false;
  }
}

/**
 * Executa o preloader. Resolve quando a cortina começa a revelar a página,
 * para que a entrada do hero aconteça em sequência.
 */
export function runPreloader({ reduced = false } = {}) {
  const el = document.querySelector('.preloader');
  if (!el || reduced || root.classList.contains('is-ready')) {
    root.classList.add('is-ready');
    return Promise.resolve();
  }

  const fill = el.querySelector('.preloader-bar-fill');
  const tasks = [
    document.fonts ? document.fonts.ready : Promise.resolve(),
    imageReady(document.querySelector('.hero-photo img')),
  ];
  let done = 0;
  const setProgress = (p) => fill?.style.setProperty('--progress', p.toFixed(3));
  tasks.forEach((t) => t.then(() => setProgress(++done / tasks.length)));
  setProgress(0.08);

  const minTime = reduced ? 0 : visitedBefore() ? 200 : 650;
  const ready = Promise.race([Promise.all([Promise.all(tasks), wait(minTime)]), wait(MAX_WAIT)]);

  return ready.then(() => new Promise((resolve) => {
    setProgress(1);
    const { gsap } = window;

    if (reduced || !gsap) {
      root.classList.add('is-ready');
      resolve();
      return;
    }

    gsap.timeline({
      delay: 0.1,
      onComplete: () => {
        root.classList.add('is-ready');
        gsap.set(el, { clearProps: 'all' });
      },
    })
      .to(el.querySelector('.preloader-inner'), { y: -24, autoAlpha: 0, duration: 0.4, ease: 'power2.in' })
      .to(el, { yPercent: -115, duration: 1, ease: 'expo.inOut' }, '-=0.1')
      .call(resolve, null, '<0.25');
  }));
}
