// Header (estado ao rolar, tom por seção, link ativo), menu mobile e âncoras internas.
import { scrollToTarget, lockScroll } from '../core/smooth-scroll.js';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initNav() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const themed = [...document.querySelectorAll('main [data-theme]')];
  const navTargets = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.section);

  /* ---------- Header ao rolar ---------- */
  let lastY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    ticking = false;
    const y = window.scrollY;
    const menuOpen = document.body.classList.contains('menu-open');

    header.classList.toggle('is-scrolled', y > 40);
    // Esconde ao descer e volta ao subir (nunca com o menu aberto ou perto do topo).
    if (!menuOpen) header.classList.toggle('is-hidden', y > lastY && y > window.innerHeight * 0.9);
    lastY = y;

    // Tom do header conforme a seção que está logo abaixo dele.
    const probe = header.offsetHeight * 0.5;
    const current = themed.find((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom > probe;
    });
    header.dataset.tone = current ? current.dataset.theme : 'dark';

    // Link ativo.
    const line = window.innerHeight * 0.4;
    let active = null;
    navTargets.forEach((item) => {
      if (item.section.getBoundingClientRect().top <= line) active = item.link;
    });
    navLinks.forEach((link) => {
      const on = link === active;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateHeader);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateHeader();

  /* ---------- Menu mobile ---------- */
  let closeTimer = null;
  const menuLinks = menu ? [...menu.querySelectorAll('.mobile-menu-list a')] : [];
  menuLinks.forEach((a, i) => a.style.setProperty('--i', i));

  function trapFocus(e) {
    if (e.key !== 'Tab') return;
    const items = [toggle, ...menu.querySelectorAll(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openMenu() {
    clearTimeout(closeTimer);
    menu.hidden = false;
    void menu.offsetWidth; // garante a transição de entrada
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
    document.body.classList.add('menu-open');
    header.classList.remove('is-hidden');
    lockScroll(true);
    document.addEventListener('keydown', trapFocus);
    window.setTimeout(() => menuLinks[0]?.focus({ preventScroll: true }), 80);
  }

  function closeMenu({ returnFocus = true } = {}) {
    if (!menu || menu.hidden) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    document.body.classList.remove('menu-open');
    lockScroll(false);
    document.removeEventListener('keydown', trapFocus);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimer = window.setTimeout(() => { menu.hidden = true; }, reduced ? 0 : 700);
    if (returnFocus) toggle.focus({ preventScroll: true });
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => (menu.classList.contains('is-open') ? closeMenu() : openMenu()));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => {
      if (e.matches) closeMenu({ returnFocus: false });
    });
  }

  /* ---------- Âncoras internas ---------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = link.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();

    const wasMenu = menu && menu.contains(link);
    if (wasMenu) closeMenu({ returnFocus: false });

    // Aguarda o menu liberar a rolagem antes de navegar.
    window.setTimeout(() => {
      scrollToTarget(target);
      if (id !== '#hero') history.replaceState(null, '', id);
      else history.replaceState(null, '', location.pathname + location.search);
      // Move o foco para o destino (acessibilidade de teclado), sem pular a rolagem suave.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }, wasMenu ? 60 : 0);
  });
}
