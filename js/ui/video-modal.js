// Player em modal: o iframe do YouTube só é criado quando a pessoa pede para assistir
// e é removido ao fechar (o vídeo para e nada fica carregando em segundo plano).
// Sem suporte a <dialog>, os links continuam abrindo o YouTube normalmente.
import { lockScroll } from '../core/smooth-scroll.js';

export function initVideoModal() {
  const dialog = document.getElementById('video-modal');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const frame = dialog.querySelector('[data-video-frame]');
  const title = dialog.querySelector('.video-modal-title');
  const external = dialog.querySelector('[data-video-external]');
  const closeBtn = dialog.querySelector('[data-video-close]');
  let trigger = null;

  function open(id, label, from) {
    trigger = from;
    title.textContent = label || 'Vídeo';
    external.href = `https://www.youtube.com/shorts/${id}`;

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
    iframe.title = `Vídeo: ${label || 'Júlia Camargo'}`;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.loading = 'eager';
    frame.replaceChildren(iframe);

    dialog.classList.remove('is-closing');
    dialog.showModal();
    document.documentElement.classList.add('modal-open');
    lockScroll(true);
    closeBtn.focus();
  }

  function close() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    dialog.classList.add('is-closing');
    window.setTimeout(() => {
      dialog.close();
      dialog.classList.remove('is-closing');
      frame.replaceChildren();
      document.documentElement.classList.remove('modal-open');
      lockScroll(false);
      trigger?.focus({ preventScroll: true });
    }, reduced ? 0 : 380);
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-video], [data-video-open]');
    if (!el) return;
    // Ctrl/Cmd/Shift + clique continua abrindo o YouTube em outra aba.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const id = el.dataset.video || el.dataset.videoOpen;
    const label = el.dataset.videoTitle || 'Compilado de projetos';
    open(id, label, el);
  });

  closeBtn.addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  // Clique fora do vídeo (no fundo) fecha o modal.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.classList.contains('video-modal-inner')) close();
  });
}
