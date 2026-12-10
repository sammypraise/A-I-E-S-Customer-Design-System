/* AIES developer pack — Inspect mode. Click any element in an example to see its part, props, size,
   spacing, shape, text and colours (with token names). Values are read live from the page, so they
   follow the theme switch. */
(function () {
  var COLOR_TOKENS = ['--primary', '--primary-hover', '--primary-bg', '--on-primary', '--text', '--text-secondary', '--text-disabled',
    '--bg-container', '--bg-layout', '--bg-disabled', '--border', '--border-subtle', '--success', '--success-bg', '--success-border',
    '--info', '--info-bg', '--info-border', '--warning', '--warning-bg', '--warning-border', '--error', '--error-hover', '--error-bg',
    '--error-border', '--neutral', '--neutral-bg', '--promo', '--promo-bg', '--accent', '--mask'];
  var SIZE_TOKENS = { '--control-sm': 'h', '--control-md': 'h', '--control-lg': 'h', '--radius-sm': 'r', '--radius-md': 'r', '--radius-lg': 'r',
    '--space-xxs': 's', '--space-xs': 's', '--space-sm': 's', '--space-md': 's', '--space-lg': 's', '--space-xl': 's', '--space-2xl': 's' };
  var PARTS = window.DOC_PARTS || [], COMP = document.body.getAttribute('data-comp') || '';
  var on = false, pinned = null, box, tip, btn;

  function rgbToHex(c) {
    var m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null;
    var p = m[1].split(',').map(function (x) { return parseFloat(x); });
    if (p.length > 3 && p[3] === 0) return 'transparent';
    var hex = '#' + p.slice(0, 3).map(function (n) { return ('0' + Math.round(n).toString(16)).slice(-2); }).join('');
    return p.length > 3 && p[3] < 1 ? hex + ' at ' + Math.round(p[3] * 100) + '%' : hex;
  }
  function tokenMap() {
    var cs = getComputedStyle(document.body), probe = document.createElement('i'), map = {}, size = {};
    probe.style.display = 'none'; document.body.appendChild(probe);
    COLOR_TOKENS.forEach(function (t) { probe.style.color = ''; probe.style.color = 'var(' + t + ')'; var v = rgbToHex(getComputedStyle(probe).color); if (v && v !== 'transparent' && !map[v]) map[v] = t; });
    Object.keys(SIZE_TOKENS).forEach(function (t) { var v = cs.getPropertyValue(t).trim(); if (v) { var k = SIZE_TOKENS[t] + parseFloat(v); if (!size[k]) size[k] = t; } });
    probe.remove(); return { color: map, size: size };
  }
  function px(v) { var n = Math.round(parseFloat(v) * 10) / 10; return isNaN(n) ? 0 : n; }
  function four(cs, a) {
    var v = a.map(function (k) { return px(cs[k]); });
    if (v.every(function (x) { return x === v[0]; })) return v[0] ? v[0] + 'px' : '';
    if (v[0] === v[2] && v[1] === v[3]) return v[0] + 'px ' + v[1] + 'px';
    return v.map(function (x) { return x + 'px'; }).join(' ');
  }
  function tok(map, kind, val) { var t = map.size[kind + parseFloat(val)]; return t ? ' <code>' + t + '</code>' : ''; }
  function partOf(el) {
    var best = null, depth = 1e9;
    PARTS.forEach(function (p) {
      try { var hit = el.closest(p[1]); } catch (e) { return; }
      if (!hit || !hit.closest('.doc-stage')) return;
      var d = 0, n = el; while (n && n !== hit) { n = n.parentElement; d++; }
      if (d < depth) { depth = d; best = { label: p[0], el: hit }; }
    });
    return best;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function row(k, v) { return v ? '<div class="ins-row"><span>' + k + '</span><b>' + v + '</b></div>' : ''; }
  function colourRow(map, label, c) {
    var hx = rgbToHex(c); if (!hx || hx === 'transparent') return '';
    var t = map.color[hx.split(' ')[0]];
    return '<div class="ins-row"><span>' + label + '</span><b><i class="ins-sw" style="background:' + c + '"></i>' + (t ? '<code>' + t + '</code> ' : '') + hx + '</b></div>';
  }
  function show(el) {
    var map = tokenMap(), part = partOf(el), target = part && part.el === el ? el : el;
    var cs = getComputedStyle(target), r = target.getBoundingClientRect();
    // Colours come from a hidden copy, so a hover or focus state on the real element doesn't leak in.
    var ghost = target.cloneNode(true); ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', 'true'); ghost.tabIndex = -1;
    ghost.style.cssText += ';position:absolute;left:-10000px;top:0;visibility:hidden;pointer-events:none;transition:none';
    target.parentNode.insertBefore(ghost, target.nextSibling);
    var side = ['Top', 'Right', 'Bottom', 'Left'].filter(function (k) { return px(cs['border' + k + 'Width']) > 0; })[0] || 'Top';
    var gcs = getComputedStyle(ghost), rest = { color: gcs.color, backgroundColor: gcs.backgroundColor, borderColor: gcs['border' + side + 'Color'] };
    ghost.remove();
    var cls = (target.getAttribute('class') || '').split(/\s+/).filter(function (c) { return c.indexOf('ai-') === 0; }).slice(0, 3).join(' .');
    var sec = target.closest('.doc-ex'), props = sec ? sec.getAttribute('data-props') : '';
    var pad = four(cs, ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']);
    var rad = four(cs, ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']);
    var bw = four(cs, ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth']);
    var gap = px(cs.rowGap) || px(cs.columnGap);
    var hasText = Array.prototype.some.call(target.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    var h = '<div class="ins-head"><div><b>' + esc(COMP + (part ? ' › ' + part.label : '')) + '</b>' + (cls ? '<code>.' + esc(cls) + '</code>' : '<code>&lt;' + target.tagName.toLowerCase() + '&gt;</code>') + '</div>' +
      '<div class="ins-acts">' + (stageEl(target.parentElement) ? '<button type="button" class="ins-up" title="Select the element that contains this one">Parent</button>' : '') + '<button type="button" class="ins-x" aria-label="Close">×</button></div></div>';
    h += '<div class="ins-sec"><div class="ins-t">Size</div>' + row('Width × height', Math.round(r.width) + ' × ' + Math.round(r.height) + 'px' + tok(map, 'h', Math.round(r.height))) + '</div>';
    var sp = row('Padding', pad ? pad + (pad.indexOf(' ') < 0 ? tok(map, 's', pad) : '') : '') + row('Gap', gap ? gap + 'px' + tok(map, 's', gap) : '');
    if (sp) h += '<div class="ins-sec"><div class="ins-t">Spacing</div>' + sp + '</div>';
    var sh = row('Corner radius', rad ? (parseFloat(rad) >= Math.min(r.width, r.height) / 2 - 0.5 && rad.indexOf(' ') < 0 ? 'round' : rad + (rad.indexOf(' ') < 0 ? tok(map, 'r', rad) : '')) : '') +
      (bw ? row('Border', bw + ' ' + cs['border' + side + 'Style']) + colourRow(map, 'Border colour', rest.borderColor) : '');
    if (sh) h += '<div class="ins-sec"><div class="ins-t">Shape</div>' + sh + '</div>';
    if (hasText || target.matches('input,textarea,select,button,label,p,h1,h2,h3,span,a,dt,dd,td,th'))
      h += '<div class="ins-sec"><div class="ins-t">Text</div>' + row('Font', px(cs.fontSize) + 'px / ' + (cs.lineHeight === 'normal' ? 'normal' : px(cs.lineHeight) + 'px') + ' · ' + cs.fontWeight) + colourRow(map, 'Colour', rest.color) + '</div>';
    var bg = colourRow(map, 'Background', rest.backgroundColor);
    if (bg) h += '<div class="ins-sec"><div class="ins-t">Fill</div>' + bg + '</div>';
    if (props) h += '<div class="ins-sec"><div class="ins-t ins-pt">Props of this example<button type="button" class="ins-copy">Copy</button></div><pre class="ins-props">' + esc(props) + '</pre></div>';
    tip.innerHTML = h; tip.hidden = false;
    tip.querySelector('.ins-x').onclick = function () { hide(); };
    var up = tip.querySelector('.ins-up'); if (up) up.onclick = function () { show(stageEl(target.parentElement)); };
    var cp = tip.querySelector('.ins-copy');
    if (cp) cp.onclick = function () { if (window.docCopyText) window.docCopyText(cp, props); else if (navigator.clipboard) navigator.clipboard.writeText(props); cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy'; }, 1400); };
    pinned = target; outline(target, true); place(target);
  }
  function place(el) {
    var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, vw = innerWidth, vh = innerHeight, m = 8;
    var left = r.right + 12, top = r.top;
    if (left + tw > vw - m) left = r.left - tw - 12;
    if (left < m) { left = Math.min(Math.max(m, r.left), vw - tw - m); top = r.bottom + 12; if (top + th > vh - m) top = r.top - th - 12; }
    top = Math.min(Math.max(m, top), Math.max(m, vh - th - m));
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function outline(el, strong) {
    if (!el) { box.hidden = true; return; }
    var r = el.getBoundingClientRect();
    box.hidden = false; box.classList.toggle('is-pinned', !!strong);
    box.style.left = r.left + 'px'; box.style.top = r.top + 'px'; box.style.width = r.width + 'px'; box.style.height = r.height + 'px';
    box.setAttribute('data-size', Math.round(r.width) + ' × ' + Math.round(r.height));
  }
  function hide() { pinned = null; tip.hidden = true; outline(null); }
  function setOn(v) {
    on = v; document.body.classList.toggle('is-inspecting', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (!on) hide(); try { localStorage.setItem('aiesInspect', on ? '1' : ''); } catch (e) {}
  }
  function stageEl(t) { return t && t.closest && t.closest('.doc-stage') && !t.classList.contains('doc-stage') && !t.classList.contains('doc-stage-in') ? (t.closest('svg') && t.tagName.toLowerCase() !== 'svg' ? t.closest('svg') : t) : null; }
  document.addEventListener('DOMContentLoaded', function () {
    var top = document.querySelector('.doc-top'); if (!top || !document.querySelector('.doc-stage')) return;
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'doc-inspect'; btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2h5v1.5H3.5V7H2zM14 2v5h-1.5V3.5H9V2zM2 14V9h1.5v3.5H7V14zM9.5 8.5 14 10l-2 1 2.2 2.2-1 1L11 12l-1 2z" fill="currentColor"/></svg><span>Inspect</span>';
    btn.title = 'Click any element in the examples to see its size, spacing, colours and props';
    btn.onclick = function () { setOn(!on); };
    top.appendChild(btn);
    box = document.createElement('div'); box.className = 'ins-box'; box.hidden = true; document.body.appendChild(box);
    tip = document.createElement('div'); tip.className = 'ins-tip'; tip.hidden = true; tip.setAttribute('role', 'dialog'); tip.setAttribute('aria-label', 'Element properties'); document.body.appendChild(tip);
    document.addEventListener('mouseover', function (e) { if (!on || pinned) return; outline(stageEl(e.target)); });
    document.addEventListener('click', function (e) {
      if (!on) return; if (tip.contains(e.target) || e.target.closest('.doc-inspect')) return;
      var el = stageEl(e.target);
      if (el) { e.preventDefault(); e.stopPropagation(); show(el); } else hide();
    }, true);
    document.addEventListener('focusin', function (e) { if (!on) return; var el = stageEl(e.target); var kb = false; try { kb = e.target.matches(':focus-visible'); } catch (x) {} if (el && kb) show(el); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && on) { if (pinned) hide(); else setOn(false); } });
    addEventListener('scroll', function () { if (pinned) { outline(pinned, true); place(pinned); } }, true);
    addEventListener('resize', function () { if (pinned) { outline(pinned, true); place(pinned); } });
    document.querySelectorAll('.doc-theme button').forEach(function (b) { b.addEventListener('click', function () { if (pinned) setTimeout(function () { show(pinned); }, 0); }); });
    try { if (localStorage.getItem('aiesInspect')) setOn(true); } catch (e) {}
  });
})();
