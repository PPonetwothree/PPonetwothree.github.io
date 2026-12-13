/* Site search: loads /search.json on first use and filters it in the browser.
   Works in two places: the header overlay (any page) and the /search/ page. */
(function () {
  var base = document.documentElement.getAttribute('data-baseurl') || '';
  var indexUrl = base + '/search.json';
  var data = null, loading = null;
  var SUGGEST = ['drones', 'Gwadar', 'Quad', 'YOLO', 'China', 'satellite', 'cancer'];

  function fold(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'"); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) loading = fetch(indexUrl).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rows) {
        data = rows.map(function (p) {
          var parts = p.t.split(': ');
          return { p: p, head: parts[0], sub: parts.slice(1).join(': '), ft: fold(p.t), fk: fold(p.k + ' ' + (p.g || []).join(' ')), fe: fold(p.e), fc: fold(p.c) };
        });
        return data;
      });
    return loading;
  }

  function count(hay, needle) { var n = 0, i = hay.indexOf(needle); while (i !== -1 && n < 6) { n++; i = hay.indexOf(needle, i + needle.length); } return n; }
  function wordStart(hay, needle) { return new RegExp('(^|[^a-z0-9])' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(hay); }

  function search(q) {
    var terms = fold(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var out = [];
    data.forEach(function (d) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = 0;
        if (d.ft.indexOf(t) !== -1) s += wordStart(d.ft, t) ? 30 : 12;
        if (d.fk.indexOf(t) !== -1) s += 10;
        if (d.fe.indexOf(t) !== -1) s += 5;
        s += count(d.fc, t);
        if (!s) return;            // every word must appear somewhere
        score += s;
      }
      out.push({ d: d, score: score, terms: terms });
    });
    return out.sort(function (a, b) { return b.score - a.score || b.d.p.y - a.d.p.y; });
  }

  function highlight(text, terms) {
    var safe = esc(text), f = fold(safe);
    var marks = [];
    terms.forEach(function (t) { var i = f.indexOf(esc(t)); while (i !== -1) { marks.push([i, i + esc(t).length]); i = f.indexOf(esc(t), i + 1); } });
    if (!marks.length) return safe;
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var res = '', at = 0;
    marks.forEach(function (m) { if (m[0] < at) return; res += safe.slice(at, m[0]) + '<mark>' + safe.slice(m[0], m[1]) + '</mark>'; at = m[1]; });
    return res + safe.slice(at);
  }

  function snippet(d, terms) {
    var src = d.p.c, f = d.fc, hit = -1;
    for (var i = 0; i < terms.length && hit === -1; i++) hit = f.indexOf(terms[i]);
    if (hit === -1 || d.fe.indexOf(terms[0]) !== -1) return d.p.e.length > 180 ? d.p.e.slice(0, 177).replace(/\s+\S*$/, '') + '…' : d.p.e;
    var start = Math.max(0, hit - 70), end = Math.min(src.length, hit + 120);
    if (start > 0) start = src.indexOf(' ', start) + 1;
    if (end < src.length) end = src.lastIndexOf(' ', end);
    return (start > 0 ? '…' : '') + src.slice(start, end) + (end < src.length ? '…' : '');
  }

  function render(list, status, q, results) {
    if (!q.trim()) {
      status.innerHTML = 'Try: ' + SUGGEST.map(function (s) { return '<button type="button" class="srch-chip" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join(' ');
      list.innerHTML = '';
      return;
    }
    if (!results.length) {
      status.innerHTML = 'Nothing matches “' + esc(q.trim()) + '”. Try fewer or shorter words, or browse the <a href="' + base + '/archive/">archive</a>.';
      list.innerHTML = '';
      return;
    }
    status.textContent = results.length + (results.length === 1 ? ' article' : ' articles') + ' found';
    list.innerHTML = results.map(function (r, i) {
      var d = r.d;
      return '<li><a class="srch-hit" href="' + esc(d.p.u) + '" id="srch-hit-' + i + '">' +
        '<span class="mag-art">' + (d.p.i ? '<img src="' + esc(d.p.i) + '" alt="" loading="lazy" width="640" height="400">' : '') + '</span>' +
        '<span class="srch-text"><span class="mag-kick">' + esc(d.p.k) + '</span>' +
        '<span class="srch-title">' + highlight(d.head, r.terms) + '</span>' +
        '<span class="srch-snip">' + highlight(snippet(d, r.terms), r.terms) + '</span>' +
        '<span class="mag-meta">' + esc(d.p.d) + '</span></span></a></li>';
    }).join('');
  }

  // Wire one search box (input + status + list) to live results.
  function wire(input, status, list, onQuery) {
    var active = -1;
    function run() {
      var q = input.value;
      if (onQuery) onQuery(q);
      load().then(function () { active = -1; render(list, status, q, search(q)); })
        .catch(function () { status.textContent = 'Search could not load. Please try again, or use the archive.'; });
    }
    function move(step) {
      var hits = list.querySelectorAll('.srch-hit');
      if (!hits.length) return;
      if (active >= 0) hits[active].classList.remove('is-active');
      active = (active + step + hits.length) % hits.length;
      hits[active].classList.add('is-active');
      hits[active].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', hits[active].id);
    }
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') {
        var hits = list.querySelectorAll('.srch-hit');
        var pick = hits[active >= 0 ? active : 0];
        if (pick) { e.preventDefault(); window.location.href = pick.href; }
      }
    });
    status.addEventListener('click', function (e) {
      var b = e.target.closest('.srch-chip');
      if (b) { input.value = b.getAttribute('data-q'); input.focus(); run(); }
    });
    return run;
  }

  // The /search/ page
  var pageForm = document.querySelector('[data-search-page]');
  if (pageForm) {
    var pin = pageForm.querySelector('input');
    var wrap = pageForm.parentNode;
    pageForm.addEventListener('submit', function (e) { e.preventDefault(); });
    var runPage = wire(pin, wrap.querySelector('.srch-status'), wrap.querySelector('.srch-results'), function (q) {
      try { history.replaceState(null, '', q.trim() ? '?q=' + encodeURIComponent(q.trim()) : location.pathname); } catch (e) {}
    });
    var q0 = new URLSearchParams(location.search).get('q') || '';
    pin.value = q0; runPage(); pin.focus();
  }

  // The header overlay
  var trigger = document.querySelector('.search-toggle');
  if (!trigger || pageForm) return;
  var box = document.createElement('div');
  box.className = 'srch-overlay';
  box.hidden = true;
  box.innerHTML = '<div class="srch-panel" role="dialog" aria-modal="true" aria-label="Search articles">' +
    '<div class="srch-bar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>' +
    '<input class="srch-input" type="search" placeholder="Search articles" aria-label="Search articles" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="srch-overlay-list">' +
    '<button type="button" class="srch-close" aria-label="Close search">Esc</button></div>' +
    '<p class="srch-status" aria-live="polite"></p><ol class="srch-results" id="srch-overlay-list" role="listbox"></ol></div>';
  document.body.appendChild(box);
  var oin = box.querySelector('input'), lastFocus = null;
  var runOverlay = wire(oin, box.querySelector('.srch-status'), box.querySelector('.srch-results'));

  function open() {
    if (!box.hidden) return;
    lastFocus = document.activeElement;
    box.hidden = false;
    document.documentElement.classList.add('srch-open');
    oin.focus(); oin.select();
    runOverlay();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    document.documentElement.classList.remove('srch-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  trigger.addEventListener('click', function (e) { e.preventDefault(); open(); });
  trigger.addEventListener('mouseenter', load, { once: true });
  box.addEventListener('mousedown', function (e) { if (e.target === box) close(); });
  box.querySelector('.srch-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); box.hidden ? open() : close(); }
    else if (e.key === '/' && !typing && box.hidden) { e.preventDefault(); open(); }
    else if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); close(); }
    else if (e.key === 'Tab' && !box.hidden) {         // keep focus inside the dialog
      var f = box.querySelectorAll('input, button, a[href]'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
