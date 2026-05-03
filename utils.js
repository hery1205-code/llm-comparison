/* Shared utilities for all prompt pages */

/* ── Model metadata ─────────────────────────────────────────────── */
const MODELS = {
  haiku:  { key: 'haiku',  id: 'anthropic/claude-haiku-4-5',   label: 'Claude Haiku 4-5',   provider: 'Anthropic', color: '#f97316' },
  sonnet: { key: 'sonnet', id: 'anthropic/claude-sonnet-4-6',  label: 'Claude Sonnet 4-6',  provider: 'Anthropic', color: '#e03e2d' },
  gemini: { key: 'gemini', id: 'gemini/gemini-2.5-flash',      label: 'Gemini 2.5 Flash',   provider: 'Google',    color: '#4285f4' },
  qwen:   { key: 'qwen',   id: 'ollama/qwen2.5:14b',           label: 'Qwen2.5 14b',        provider: 'Ollama',    color: '#10b981' },
  qcoder: { key: 'qcoder', id: 'ollama/qwen2.5-coder:14b',     label: 'Qwen2.5-Coder 14b', provider: 'Ollama',    color: '#8b5cf6' },
};

/* ── Markdown → HTML (with math protection) ─────────────────────── */
function renderMarkdown(text) {
  const mathBlocks = [];
  let c = 0;

  // Protect \[ \] display math
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => {
    mathBlocks.push({ type: 'display', math: m });
    return `«MATH${c++}»`;
  });
  // Protect $$ $$ display math
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, m) => {
    mathBlocks.push({ type: 'display', math: m });
    return `«MATH${c++}»`;
  });
  // Protect \( \) inline math
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => {
    mathBlocks.push({ type: 'inline', math: m });
    return `«MATH${c++}»`;
  });
  // Protect $…$ inline math (not $$)
  text = text.replace(/(?<!\$)\$(?!\$)((?:[^$\n])+)\$(?!\$)/g, (_, m) => {
    mathBlocks.push({ type: 'inline', math: m });
    return `«MATH${c++}»`;
  });

  let html = marked.parse(text);

  // Restore math
  mathBlocks.forEach((b, i) => {
    const repl = b.type === 'display'
      ? `\\[${b.math}\\]`
      : `\\(${b.math}\\)`;
    html = html.split(`«MATH${i}»`).join(repl);
  });

  return html;
}

/* ── Render all tab panels ───────────────────────────────────────── */
function renderPanels() {
  document.querySelectorAll('.tab-panel').forEach(panel => {
    const src = panel.querySelector('.md-src');
    const out = panel.querySelector('.md-content');
    if (src && out) {
      out.innerHTML = renderMarkdown(src.textContent);
    }
  });
  if (window.MathJax && MathJax.typeset) MathJax.typeset();
}

/* ── Tab switching ───────────────────────────────────────────────── */
function setupTabs() {
  const btns   = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      btns.forEach(b => b.classList.toggle('active', b.dataset.target === target));
      panels.forEach(p => p.classList.toggle('active', p.id === target));
    });
  });

  // Activate first tab by default
  if (btns.length > 0) btns[0].click();
}

/* ── Highlight nav link ──────────────────────────────────────────── */
function highlightNav() {
  const path = location.pathname;
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', path.endsWith(a.getAttribute('href').replace('../', '/')) ||
      (path.endsWith('/') && a.getAttribute('href') === '../index.html'));
  });
}

/* ── Format numbers ──────────────────────────────────────────────── */
function fmtCost(n)    { return n === 0 ? 'Free' : '$' + n.toFixed(5); }
function fmtMs(n)      { return n >= 1000 ? (n/1000).toFixed(1) + 's' : n + 'ms'; }
function fmtTokens(i, o) { return `${i} / ${o}`; }

document.addEventListener('DOMContentLoaded', () => {
  highlightNav();
  if (document.querySelector('.tab-btn')) {
    setupTabs();
    renderPanels();
  }
});
