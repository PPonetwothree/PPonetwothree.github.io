/* Reading aids: progress bar, table of contents, image zoom, share, back-to-top. */
(function () {
  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Back to top (every page) ---- */
  var topBtn = document.querySelector('.to-top');
  var article = document.querySelector('.post-content');
  var bar = document.querySelector('.read-progress span');
  var onScrollHooks = [];

  function onScroll() {
    var y = window.scrollY || doc.scrollTop;
    if (topBtn) topBtn.classList.toggle('is-shown', y > window.innerHeight * 1.2);
    if (bar && article) {
      var start = article.offsetTop;
      var end = start + article.offsetHeight - window.innerHeight;
      var p = end > start ? (y - start) / (end - start) : 1;
      bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, p)) + ')';
    }
    onScrollHooks.forEach(function (f) { f(); });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if (topBtn) topBtn.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    var h = document.querySelector('.site-title'); if (h) h.focus({ preventScroll: true });
  });

  if (!article) return;

  /* ---- Let keyboard users scroll wide code blocks and tables ---- */
  function markScrollable() {
    article.querySelectorAll('pre, table, .table-wrap').forEach(function (el) {
      if (el.scrollWidth > el.clientWidth + 1 && !el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
        if (!el.hasAttribute('aria-label') && el.tagName !== 'TABLE') el.setAttribute('aria-label', 'Scrollable code');
      }
    });
  }
  markScrollable();
  window.addEventListener('load', markScrollable);

  /* ---- Table of contents ---- */
  var toc = document.querySelector('.toc');
  if (toc) {
    var heads = Array.prototype.filter.call(article.querySelectorAll('h2, h3'), function (h) {
      return h.id && !h.closest('.toc, .series-box, .references');
    });
    var h2count = heads.filter(function (h) { return h.tagName === 'H2'; }).length;
    if (h2count >= 4) {
      var list = toc.querySelector('ol');
      var parentLi = null, sub = null, links = [];
      heads.forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/\s+/g, ' ').trim();
        li.appendChild(a);
        links.push({ a: a, h: h });
        if (h.tagName === 'H2' || !parentLi) {
          list.appendChild(li); parentLi = li; sub = null;
        } else {
          if (!sub) { sub = document.createElement('ol'); parentLi.appendChild(sub); }
          sub.appendChild(li);
        }
      });
      toc.closest('.toc-wrap').hidden = false;
      document.querySelector('.post-grid').classList.add('has-toc');

      var wide = window.matchMedia('(min-width: 1200px)');
      function syncOpen() { toc.open = wide.matches; }
      syncOpen();
      if (wide.addEventListener) wide.addEventListener('change', syncOpen);
      toc.addEventListener('click', function (e) {
        if (e.target.closest('a') && !wide.matches) toc.open = false;
      });

      var current = null;
      var markActive = function () {
        var line = window.innerHeight * 0.3, active = null;
        for (var i = 0; i < links.length; i++) {
          if (links[i].h.getBoundingClientRect().top <= line) active = links[i]; else break;
        }
        if (active !== current) {
          if (current) { current.a.classList.remove('is-active'); current.a.removeAttribute('aria-current'); }
          if (active) { active.a.classList.add('is-active'); active.a.setAttribute('aria-current', 'location'); }
          current = active;
        }
      };
      onScrollHooks.push(markActive);
      markActive();
    }
  }

  /* ---- Image zoom ---- */
  var imgs = Array.prototype.filter.call(article.querySelectorAll('img'), function (img) {
    return !img.closest('a');
  });
  if (imgs.length) {
    var box = document.createElement('div');
    box.className = 'zoom';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Enlarged image');
    box.innerHTML = '<button class="zoom-close" type="button" aria-label="Close enlarged image">&times;</button>' +
      '<figure class="zoom-fig"><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(box);
    var bigImg = box.querySelector('img'), cap = box.querySelector('figcaption'), closeBtn = box.querySelector('.zoom-close');
    var opener = null;

    function open(img) {
      opener = img;
      bigImg.src = img.currentSrc || img.src;
      bigImg.alt = img.alt || '';
      var fc = img.closest('figure') && img.closest('figure').querySelector('figcaption');
      cap.textContent = fc ? fc.textContent.trim() : '';
      cap.hidden = !cap.textContent;
      box.hidden = false;
      doc.classList.add('zoom-open');
      closeBtn.focus();
    }
    function close() {
      box.hidden = true;
      doc.classList.remove('zoom-open');
      bigImg.removeAttribute('src');
      if (opener) opener.focus();
    }
    imgs.forEach(function (img) {
      img.classList.add('zoomable');
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Enlarge image' + (img.alt ? ': ' + img.alt : ''));
      img.addEventListener('click', function () { open(img); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
      });
    });
    box.addEventListener('click', function (e) { if (e.target === box || e.target === closeBtn || e.target === bigImg) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
    });
  }

  /* ---- Share ---- */
  var share = document.querySelector('.share');
  if (share) {
    var native = share.querySelector('[data-share-native]');
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener('click', function () {
        navigator.share({ title: document.title, url: share.getAttribute('data-url') }).catch(function () {});
      });
    }
    var copy = share.querySelector('[data-share-copy]');
    if (copy) copy.addEventListener('click', function () {
      var url = share.getAttribute('data-url');
      var label = copy.querySelector('.share-label');
      function done(ok) {
        label.textContent = ok ? 'Copied' : 'Copy failed';
        setTimeout(function () { label.textContent = 'Copy link'; }, 2000);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      else {
        var t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
        t.remove();
      }
    });
  }
})();
