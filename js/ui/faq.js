// Accordion das Dúvidas: mantém <details>/<summary> (acessível e funcional sem JS)
// e adiciona abertura/fechamento suaves com Web Animations API.

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export function initFaq({ onResize } = {}) {
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.faq-item').forEach((item) => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.faq-answer');
    if (!summary || !answer || typeof answer.animate !== 'function') return;

    let anim = null;

    const finish = () => {
      anim = null;
      answer.style.height = '';
      answer.style.opacity = '';
      onResize?.();
    };

    summary.addEventListener('click', (e) => {
      if (reduced()) {
        window.setTimeout(() => onResize?.(), 0);
        return; // comportamento nativo
      }
      e.preventDefault();
      const start = `${answer.offsetHeight}px`;
      anim?.cancel();

      if (!item.open) {
        item.open = true;
        const end = `${answer.scrollHeight}px`;
        anim = answer.animate(
          [{ height: item.dataset.closing ? start : '0px', opacity: 0 }, { height: end, opacity: 1 }],
          { duration: 650, easing: EASE }
        );
        delete item.dataset.closing;
        anim.onfinish = finish;
      } else {
        item.dataset.closing = 'true';
        anim = answer.animate(
          [{ height: start, opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 450, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
        );
        anim.onfinish = () => {
          item.open = false;
          delete item.dataset.closing;
          finish();
        };
      }
    });
  });
}
