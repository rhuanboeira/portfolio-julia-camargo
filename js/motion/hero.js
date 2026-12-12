// Hero: entrada cinematográfica em camadas, parallax de saída no scroll,
// profundidade que responde ao cursor e a borboleta que atravessa a composição.
import { motion, mq } from '../core/env.js';
import { splitText } from '../core/split.js';

/**
 * Monta a timeline de entrada (pausada). Os estados iniciais são aplicados agora,
 * enquanto o preloader ainda cobre a tela.
 */
export function createHeroIntro() {
  const { gsap } = window;
  const hero = document.querySelector('.hero');
  if (!hero) return null;

  const q = gsap.utils.selector(hero);
  const title = q('.hero-title')[0];
  title?.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
  const chars = q('.hero-title-line').flatMap((line) => splitText(line, 'chars').targets);
  const butterfly = q('.butterfly--hero')[0];

  const tl = gsap.timeline({ paused: true, defaults: { ease: motion.ease.silk } });

  tl.from(q('.hero-backdrop'), { scale: 0.86, autoAlpha: 0, transformOrigin: '50% 100%', duration: motion.dur.lg }, 0)
    .from(q('.hero-lily, .hero-sprig'), { autoAlpha: 0, scale: 0.8, rotation: -14, duration: motion.dur.xl, stagger: 0.15 }, 0.05)
    .fromTo(q('.hero-photo'),
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: motion.ease.curtain }, 0.1)
    .from(q('.hero-photo img'), { scale: 1.32, duration: 1.9 }, 0.25)
    // O nome entra enquanto a foto ainda se revela: leitura imediata, sem fila de animações.
    // 145%: as letras começam inteiramente abaixo da folga inferior da máscara.
    .from(chars, { yPercent: 145, rotation: 4, duration: 1.1, stagger: 0.035 }, 0.38)
    .from(q('.hero-eyebrow'), { autoAlpha: 0, y: 16, duration: motion.dur.md, ease: motion.ease.soft }, 0.55)
    .from(q('.hero-profession, .hero-location'), { autoAlpha: 0, y: 22, duration: 0.9, ease: motion.ease.soft, stagger: 0.07 }, 0.78)
    .from(q('.hero-actions > *'), { autoAlpha: 0, y: 22, duration: 0.9, ease: motion.ease.soft, stagger: 0.07 }, 0.88)
    .from(q('.hero-reel'), { autoAlpha: 0, y: 70, rotation: -12, duration: 1.3 }, 0.9)
    .from(q('.hero-scroll'), { autoAlpha: 0, duration: motion.dur.md }, 1.3);

  if (butterfly) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Trajetória orgânica: atravessa o nome em curvas e pousa no ombro do arco da foto.
    tl.fromTo(butterfly,
      { x: -w * 0.55, y: h * 0.5, rotation: 35, autoAlpha: 0 },
      {
        keyframes: {
          x: [-w * 0.55, -w * 0.4, -w * 0.24, -w * 0.1, 0],
          y: [h * 0.5, h * 0.2, h * 0.3, -h * 0.06, 0],
          rotation: [35, 10, -18, 6, 0],
          autoAlpha: [0, 1, 1, 1, 1],
          easeEach: 'sine.inOut',
        },
        duration: 2.5,
        ease: 'power1.out',
        onComplete: () => butterfly.classList.add('is-perched'),
      }, 0.8);
  }

  tl.eventCallback('onComplete', () => initHeroScroll(hero));
  return tl;
}

/** Parallax de saída: as camadas se afastam em velocidades diferentes. */
function initHeroScroll(hero) {
  const { gsap } = window;
  const q = gsap.utils.selector(hero);
  const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
  const mm = gsap.matchMedia();

  mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)' }, (ctx) => {
    const k = ctx.conditions.desktop ? 1 : 0.5;
    gsap.to(q('.hero-copy'), { y: -90 * k, ease: 'none', scrollTrigger: st });
    gsap.to(q('.hero-media'), { y: 70 * k, ease: 'none', scrollTrigger: st });
    gsap.to(q('.hero-deco'), { y: 140 * k, ease: 'none', scrollTrigger: st });
    gsap.to(q('.butterfly--hero'), { x: window.innerWidth * 0.35, y: -window.innerHeight * 0.45, rotation: 25, ease: 'none', scrollTrigger: st });
  });
}

/** Profundidade ligada ao cursor (somente mouse). Usa a propriedade CSS `translate`. */
export function initHeroPointer() {
  const { gsap } = window;
  const hero = document.querySelector('.hero');
  if (!hero || !mq.finePointer.matches) return;

  hero.querySelectorAll('[data-depth]').forEach((el) => {
    el.style.setProperty('--depth', el.dataset.depth);
    el.style.translate = 'calc(var(--mx, 0) * var(--depth) * 1px) calc(var(--my, 0) * var(--depth) * 1px)';
  });

  const setX = gsap.quickTo(hero, '--mx', { duration: 1, ease: 'power3' });
  const setY = gsap.quickTo(hero, '--my', { duration: 1, ease: 'power3' });

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    setX(((e.clientX - r.left) / r.width - 0.5) * -2);
    setY(((e.clientY - r.top) / r.height - 0.5) * -2);
  });
  hero.addEventListener('pointerleave', () => { setX(0); setY(0); });
}
