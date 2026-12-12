// Ambiente e motion design system.
// Os valores espelham os tokens de style.css (--ease-*, --dur-*).

export const mq = {
  reduced: window.matchMedia('(prefers-reduced-motion: reduce)'),
  finePointer: window.matchMedia('(hover: hover) and (pointer: fine)'),
  desktop: window.matchMedia('(min-width: 900px)'),
};

export const motion = {
  ease: {
    silk: 'expo.out',      // entradas principais (títulos, imagens)
    soft: 'power3.out',    // textos e elementos secundários
    curtain: 'expo.inOut', // cortinas e máscaras
    none: 'none',          // animações ligadas ao scroll
  },
  dur: { xs: 0.2, sm: 0.45, md: 0.8, lg: 1.2, xl: 1.6 },
  dist: { sm: 24, md: 48 },
  stagger: { chars: 0.04, words: 0.035, items: 0.1 },
  // Ponto em que elementos começam a aparecer: 85% da altura da janela.
  start: 'top 85%',
};

export const hasGsap = () =>
  typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

export const root = document.documentElement;
