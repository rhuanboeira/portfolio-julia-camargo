// Divide um texto em palavras ou letras para animação, mantendo a acessibilidade e o SEO
// (o texto continua o mesmo, só ganha <span>s). Elementos internos como <em> e <br> são preservados.

const cache = new WeakMap();

function buildToken(word, mode, targets) {
  if (mode === 'chars') {
    const wordEl = document.createElement('span');
    wordEl.className = 'split-word';
    for (const ch of word) {
      const c = document.createElement('span');
      c.className = 'split-char';
      c.textContent = ch;
      wordEl.append(c);
      targets.push(c);
    }
    return wordEl;
  }

  if (mode === 'plain') {
    const w = document.createElement('span');
    w.className = 'split-word';
    w.textContent = word;
    targets.push(w);
    return w;
  }

  // 'mask': cada palavra dentro de uma máscara, para revelar de baixo para cima.
  const mask = document.createElement('span');
  mask.className = 'split-mask';
  const inner = document.createElement('span');
  inner.className = 'split-inner';
  inner.textContent = word;
  mask.append(inner);
  targets.push(inner);
  return mask;
}

function walk(node, parent, mode, targets) {
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) parent.append(document.createTextNode(' '));
        else parent.append(buildToken(part, mode, targets));
      });
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const clone = child.cloneNode(false);
      parent.append(clone);
      walk(child, clone, mode, targets);
    }
  });
}

/**
 * @param {HTMLElement} el
 * @param {'chars'|'mask'|'plain'} mode
 * @returns {{ targets: HTMLElement[], revert: () => void }}
 */
export function splitText(el, mode = 'mask') {
  if (cache.has(el)) return cache.get(el);

  const original = el.innerHTML;
  const targets = [];

  const visual = document.createElement('span');
  walk(el, visual, mode, targets);

  // Palavras inteiras continuam legíveis para leitores de tela e buscadores.
  // Letras soltas ficam ocultas: o título que as contém recebe aria-label (ver hero.js).
  el.replaceChildren(...visual.childNodes);
  if (mode === 'chars') {
    const wrap = document.createElement('span');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.append(...el.childNodes);
    el.append(wrap);
  }

  const result = {
    targets,
    revert() {
      el.innerHTML = original;
      cache.delete(el);
    },
  };
  cache.set(el, result);
  return result;
}
