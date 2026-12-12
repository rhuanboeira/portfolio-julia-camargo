// Microinterações para mouse: cursor complementar, botões magnéticos e card com inclinação.
// Nada disso é criado em telas touch ou com movimento reduzido. O cursor nativo continua visível.
import { root } from '../core/env.js';

export function initCursor() {
  const { gsap } = window;
  const cursor = document.createElement('div');
  cursor.className = 'cursor is-hidden';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor-ring"><span class="cursor-label"></span></span>';
  document.body.append(cursor);
  root.classList.add('has-cursor');

  const label = cursor.querySelector('.cursor-label');
  const ring = cursor.querySelector('.cursor-ring');
  const x = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const y = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    cursor.classList.remove('is-hidden');
    x(e.clientX);
    y(e.clientY);
  }, { passive: true });

  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));

  document.addEventListener('pointerover', (e) => {
    const labelled = e.target.closest('[data-cursor]');
    const interactive = e.target.closest('a, button, summary, [role="button"]');
    cursor.classList.toggle('is-label', Boolean(labelled));
    cursor.classList.toggle('is-hover', Boolean(interactive) && !labelled);
    label.textContent = labelled ? labelled.dataset.cursor : '';
  });
}

export function initMagnetic() {
  const { gsap } = window;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.22);
      y((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: true });
    });
  });
}

export function initTilt() {
  const { gsap } = window;
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 8);
      rx(((e.clientY - r.top) / r.height - 0.5) * -8);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/** O letreiro acelera levemente com a velocidade da rolagem. */
export function linkMarqueeToScroll(lenis) {
  const { gsap } = window;
  const track = document.querySelector('.marquee.is-looping .marquee-track');
  if (!track || !lenis || typeof track.getAnimations !== 'function') return;
  const [anim] = track.getAnimations();
  if (!anim) return;
  // Um único laço suaviza a velocidade (sem criar uma animação nova a cada evento de scroll).
  let target = 1;
  let rate = 1;
  lenis.on('scroll', ({ velocity }) => { target = 1 + Math.min(Math.abs(velocity) / 6, 4); });
  gsap.ticker.add(() => {
    target += (1 - target) * 0.04;
    rate += (target - rate) * 0.08;
    if (Math.abs(anim.playbackRate - rate) > 0.01) anim.playbackRate = rate;
  });
}
