// Ponto de entrada. A interface (menu, dúvidas, vídeo) funciona sempre;
// as animações só entram quando o GSAP carregou e a pessoa não pediu movimento reduzido.
import { hasGsap, mq, root } from './core/env.js';
import { initSmoothScroll } from './core/smooth-scroll.js';
import { initNav } from './ui/nav.js';
import { initFaq } from './ui/faq.js';
import { initVideoModal } from './ui/video-modal.js';
import { runPreloader } from './motion/preloader.js';
import { createHeroIntro, initHeroPointer } from './motion/hero.js';
import { initReveals } from './motion/reveals.js';
import { initCursor, initMagnetic, initTilt, linkMarqueeToScroll } from './motion/interactions.js';

/* Thumbnails do YouTube: usa a versão alternativa se a vertical não existir. */
function initThumbFallbacks() {
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    const swap = () => {
      if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap, { once: true });
  });
}

/* Letreiro de categorias: duplica o conteúdo para um loop contínuo. */
function initMarquee() {
  const marquee = document.querySelector('.marquee');
  const track = marquee?.querySelector('.marquee-track');
  if (!track) return;
  track.append(...[...track.children].map((n) => n.cloneNode(true)));
  marquee.classList.add('is-looping');
}

function boot() {
  const refresh = () => window.ScrollTrigger?.refresh();

  initNav();
  initFaq({ onResize: refresh });
  initVideoModal();
  initThumbFallbacks();
  initMarquee();

  const reduced = mq.reduced.matches;

  if (!hasGsap() || reduced) {
    // Sem animações: a página aparece imediatamente e completa.
    runPreloader({ reduced: true });
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('has-motion');

  const lenis = initSmoothScroll();
  const intro = createHeroIntro();
  initReveals();

  if (mq.finePointer.matches) {
    initHeroPointer();
    initCursor();
    initMagnetic();
    initTilt();
  }
  linkMarqueeToScroll(lenis);

  runPreloader().then(() => intro?.play());

  // Recalcula posições quando as fontes e imagens terminam de carregar.
  document.fonts?.ready.then(refresh);
  window.addEventListener('load', refresh, { once: true });
}

boot();
