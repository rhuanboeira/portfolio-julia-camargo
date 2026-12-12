// Rolagem suave com Lenis, sincronizada com o ScrollTrigger.
// Desativada com prefers-reduced-motion. Em telas touch o Lenis mantém a rolagem nativa.

let lenis = null;

export function initSmoothScroll() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (typeof Lenis === 'undefined' || !gsap) return null;

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export const getLenis = () => lenis;

/** Rola até um elemento, usando o Lenis quando ativo. */
export function scrollToTarget(target, { immediate = false } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { offset: 0, duration: 1.4, immediate });
  } else {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: immediate || reduced ? 'auto' : 'smooth', block: 'start' });
  }
}

export function lockScroll(locked) {
  document.body.classList.toggle('is-locked', locked);
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}
