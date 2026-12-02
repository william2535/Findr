const KEY = 'findr-large-text';
const LEVELS = [
  ['normal', '100%', 'Increase text size'],
  ['large', '130%', 'Increase text size again'],
  ['extra-large', '160%', 'Reset text size'],
];
const absolute = /^(?:(?:\d*\.)?\d+(?:px|pt|vw|vh|vmin|vmax)|(?:clamp|min|max|calc)\([\d\s.,+*/%()a-z-]+\))$/i;

export function magnifiedValue(value) {
  const size = value.trim();
  // Relative text sizing follows its parent or root without double scaling.
  if (!absolute.test(size) || /[%]|\d(?:r?em|ch|ex)\b|var\(/i.test(size)) return null;
  return `calc((${size}) * var(--findr-text-scale, 1))`;
}

function prepareTextRules(document) {
  const prepared = new WeakSet();
  const visit = rules => {
    for (const rule of rules) {
      // Preserve printed/exported documents and skip animation keyframe rules.
      if (/\bprint\b/i.test(rule.conditionText || '') || rule.type === 7) continue;
      if (rule.style && rule.selectorText) {
        const style = rule.style;
        for (const property of ['font-size','line-height']) {
          const value = magnifiedValue(style.getPropertyValue(property));
          if (value) style.setProperty(property, value, style.getPropertyPriority(property));
        }
      }
      if (rule.cssRules) visit(rule.cssRules);
    }
  };

  return () => {
    for (const sheet of document.styleSheets) {
      if (prepared.has(sheet)) continue;
      try {
        if (sheet.href && !sheet.href.startsWith(new URL('./', import.meta.url).href)) continue;
        visit(sheet.cssRules);
        prepared.add(sheet);
      } catch { /* Cross-origin or unavailable stylesheets are not modified. */ }
    }
  };
}

export function mountTextSize(document, getStorage = () => globalThis.localStorage) {
  const button = document.getElementById('larger-text');
  if (!button) return;
  const root = document.documentElement;
  let level = 0;
  try {
    const saved = getStorage()?.getItem(KEY);
    const index = LEVELS.findIndex(([value]) => value === saved);
    // Carry over the old on/off setting.
    level = saved === 'true' ? 1 : Math.max(0, index);
  } catch { /* Default size still works. */ }
  const prepare = prepareTextRules(document);
  const apply = () => {
    const [value, percentage, action] = LEVELS[level];
    if (level > 0) prepare();
    root.dataset.textSize = value;
    const label = `${action} (currently ${percentage})`;
    button.setAttribute('aria-label', label);
    button.title = label;
  };
  apply();
  button.addEventListener('click', () => {
    level = (level + 1) % LEVELS.length;
    apply();
    try { getStorage()?.setItem(KEY, LEVELS[level][0]); } catch { /* Still works for this session. */ }
  });
}

if (typeof document !== 'undefined') mountTextSize(document);
