// Русский язык для Pixel Agents: подменяет тексты прямо на странице.
// Работает поверх обычной версии. Незнакомый текст остаётся английским.
(() => {
  const words = window.pixelRuWords, patterns = window.pixelRuPatterns, hints = window.pixelRuHints;
  const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  // Терминал, код и список изменений — не наш текст.
  const SKIP = '.xterm, script, style, code, pre, textarea, [contenteditable]';
  const INTRO = '.intro-dialog-text';
  const dur = s => s.replace(/(\d+)\s*([smhd])\b/g, (_, n, u) => `${n} ${{ s: 'с', m: 'мин', h: 'ч', d: 'д' }[u]}`);

  function lookup(s, hint) {
    if (Object.hasOwn(words, s)) return words[s];
    for (const [re, make] of hint ? [...patterns, ...hints] : patterns) {
      const m = re.exec(s);
      if (m) return make(m, x => lookup(x, hint) ?? x, dur);
    }
    return null;
  }

  // null — перевода нет. Пробелы по краям сохраняем: ими склеены соседние куски.
  function translate(text, hint = false) {
    const s = text.replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]/.test(s)) return null;
    const ru = lookup(s, hint);
    return ru === null ? null : text.match(/^\s*/)[0] + ru + text.match(/\s*$/)[0];
  }

  // Помним исходный текст узла: React обновляет узел сам, и по расхождению видно, что текст новый.
  const seen = new WeakMap();
  function source(node, key, now) {
    const all = seen.get(node) ?? {};
    seen.set(node, all);
    if (!all[key] || all[key].out !== now) all[key] = { src: now, out: now };
    return all[key];
  }

  function text(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    const intro = parent.closest(INTRO);
    if (intro) return typed(intro);
    const rec = source(node, 'text', node.nodeValue);
    if (rec.out !== rec.src) return;
    const ru = translate(rec.src);
    if (ru !== null) node.nodeValue = rec.out = ru;
  }

  // Речь встречающего печатается по буквам: видимая часть и скрытый остаток лежат рядом.
  // Переводим фразу целиком и делим в той же доле.
  function typed(intro) {
    const box = intro.querySelector('span[aria-hidden]');
    if (!box) return;
    const shown = [...box.childNodes].find(n => n.nodeType === 3);
    const rest = box.querySelector('.invisible')?.firstChild;
    const a = shown ? source(shown, 'text', shown.nodeValue) : null;
    const b = rest ? source(rest, 'text', rest.nodeValue) : null;
    const from = a?.src ?? '', full = from + (b?.src ?? '');
    const ru = translate(full);
    if (ru === null) return;
    const cut = b ? Math.round(ru.length * from.length / full.length) : ru.length;
    if (a && a.out !== ru.slice(0, cut)) shown.nodeValue = a.out = ru.slice(0, cut);
    if (b && b.out !== ru.slice(a ? cut : 0)) rest.nodeValue = b.out = ru.slice(a ? cut : 0);
  }

  function attr(el, name) {
    const now = el.getAttribute(name);
    if (!now || el.closest('.xterm')) return;
    const rec = source(el, name, now);
    if (rec.out !== rec.src) return;
    const ru = translate(rec.src, true);
    if (ru !== null) { rec.out = ru; el.setAttribute(name, ru); }
  }

  function all(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1 || root.matches('.xterm')) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = root; n; n = walk.nextNode()) {
      if (n.nodeType === 3) text(n);
      else for (const name of ATTRS) if (n.hasAttribute(name)) attr(n, name);
    }
  }

  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') text(m.target);
      else if (m.type === 'attributes') attr(m.target, m.attributeName);
      else for (const n of m.addedNodes) all(n);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.documentElement.lang = 'ru';
  if (document.body) all(document.body);
})();
