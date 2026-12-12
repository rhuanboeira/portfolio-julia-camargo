// Revelações ligadas ao scroll, declaradas no HTML com data-split / data-reveal / data-parallax.
// Os estados "escondidos" só são aplicados por JS: sem JS (ou sem GSAP) tudo fica visível.
import { motion } from '../core/env.js';
import { splitText } from '../core/split.js';

const once = (trigger, start = motion.start) => ({ trigger, start, once: true });

/** Títulos: palavras sobem de dentro de uma máscara. */
function splitLines(gsap) {
  gsap.utils.toArray('[data-split="lines"]').forEach((el) => {
    const { targets } = splitText(el, 'mask');
    gsap.from(targets, {
      yPercent: 115,
      duration: 1.1,
      ease: motion.ease.silk,
      stagger: motion.stagger.words,
      scrollTrigger: once(el),
    });
  });
}

/** Parágrafo de abertura do "Sobre": as palavras ganham cor conforme a leitura. */
function wordsScrub(gsap) {
  gsap.utils.toArray('[data-split="words-scrub"]').forEach((el) => {
    const { targets } = splitText(el, 'plain');
    gsap.fromTo(targets, { opacity: 0.18 }, {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 58%', scrub: 0.5 },
    });
  });
}

/** Chamada emocional: frase em grande escala que se forma com o scroll. */
function statement(gsap) {
  gsap.utils.toArray('[data-split="statement"]').forEach((el) => {
    const { targets } = splitText(el, 'mask');
    gsap.fromTo(targets, { yPercent: 105, rotation: 3 }, {
      yPercent: 0,
      rotation: 0,
      ease: 'power2.out',
      stagger: 0.12,
      scrollTrigger: { trigger: el, start: 'top 88%', end: 'center 55%', scrub: 0.8 },
    });
  });

  // Ramo que se desenha durante a leitura.
  document.querySelectorAll('.vine').forEach((svg) => {
    const paths = svg.querySelectorAll('path');
    paths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.to(paths, {
      strokeDashoffset: 0,
      ease: 'none',
      stagger: 0.08,
      scrollTrigger: { trigger: svg.parentElement, start: 'top 75%', end: 'center 35%', scrub: 1 },
    });
  });
}

/** Elementos simples: sobem suavemente; irmãos entram em sequência. */
function fades(gsap) {
  gsap.utils.toArray('[data-reveal="fade"]').forEach((el) => {
    const siblings = [...el.parentElement.children].filter((n) => n.matches('[data-reveal="fade"]'));
    const order = Math.min(siblings.indexOf(el), 5);

    // Rótulos de seção: o traço se desenha e o texto desliza, em vez de um fade genérico.
    if (el.matches('.section-label')) {
      gsap.timeline({ delay: order * motion.stagger.items, scrollTrigger: once(el, 'top 92%') })
        .fromTo(el, { '--line': 0 }, { '--line': 1, duration: 1.1, ease: 'power3.inOut' }, 0)
        .from(el, { autoAlpha: 0, x: -12, duration: 0.9, ease: motion.ease.soft }, 0);
      return;
    }

    gsap.from(el, {
      autoAlpha: 0,
      y: motion.dist.sm + 4,
      duration: 1,
      ease: motion.ease.soft,
      delay: order * motion.stagger.items,
      scrollTrigger: once(el, 'top 92%'),
    });
  });
}

/** Fotografias: cortina que sobe + leve aproximação; a foto do "Sobre" ganha parallax interno. */
function images(gsap) {
  gsap.utils.toArray('[data-reveal="image"]').forEach((frame) => {
    const img = frame.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: once(frame, 'top 82%') });
    tl.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: motion.ease.curtain })
      .from(img, { scale: 1.25, duration: 1.8, ease: motion.ease.silk }, 0.1);

    if (frame.classList.contains('about-photo')) {
      gsap.fromTo(img, { yPercent: -10 }, {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  });
}

/** Serviços e diferenciais: linhas editoriais que entram em sequência. */
function rows(gsap) {
  gsap.utils.toArray('[data-reveal="service"]').forEach((row) => {
    const q = gsap.utils.selector(row);
    gsap.timeline({ scrollTrigger: once(row, 'top 88%') })
      .fromTo(row, { '--line': 0 }, { '--line': 1, duration: 1.4, ease: 'power3.inOut' }, 0)
      .from(q('.service-num'), { autoAlpha: 0, x: -20, duration: motion.dur.md, ease: motion.ease.soft }, 0.1)
      .from(q('.service-title'), { autoAlpha: 0, y: 40, duration: 1, ease: motion.ease.silk }, 0.15)
      .from(q('.service-desc'), { autoAlpha: 0, y: 24, duration: 1, ease: motion.ease.soft }, 0.25)
      .from(q('.service-link'), { autoAlpha: 0, x: 16, duration: 0.9, ease: motion.ease.soft }, 0.35);
  });

  gsap.utils.toArray('[data-reveal="diff"]').forEach((row) => {
    const q = gsap.utils.selector(row);
    const strokes = q('.diff-icon path, .diff-icon rect, .diff-icon circle');
    strokes.forEach((s) => {
      const len = typeof s.getTotalLength === 'function' ? s.getTotalLength() : 200;
      gsap.set(s, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.timeline({ scrollTrigger: once(row, 'top 86%') })
      .fromTo(row, { '--line': 0 }, { '--line': 1, duration: 1.4, ease: 'power3.inOut' }, 0)
      .to(strokes, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.12 }, 0)
      .from(q('h3, p'), { autoAlpha: 0, y: 22, duration: 0.9, ease: motion.ease.soft, stagger: 0.08 }, 0.1);
  });
}

/** Assinatura manuscrita: revelada da esquerda para a direita, como se fosse escrita. */
function signatures(gsap) {
  gsap.utils.toArray('[data-reveal="signature"]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(-20% 100% -20% 0%)' }, {
      clipPath: 'inset(-20% 0% -20% 0%)',
      duration: 2,
      ease: 'power2.inOut',
      scrollTrigger: once(el, 'top 92%'),
    });
  });
}

/** Parallax discreto em elementos decorativos (valor = deslocamento em %). */
function parallax(gsap) {
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const v = parseFloat(el.dataset.parallax) || 10;
    gsap.fromTo(el, { yPercent: -v }, {
      yPercent: v,
      ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

export function initReveals() {
  const { gsap } = window;
  splitLines(gsap);
  wordsScrub(gsap);
  statement(gsap);
  fades(gsap);
  images(gsap);
  rows(gsap);
  signatures(gsap);
  parallax(gsap);
}
