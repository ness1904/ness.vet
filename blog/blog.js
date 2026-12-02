/* NESS blog — renders the article list and each article's details from articles.json. */
(function () {
  var DOMAINS = {
    1: 'Security & Risk Management',
    2: 'Asset Security',
    3: 'Security Architecture & Engineering',
    4: 'Communication & Network Security',
    5: 'Identity & Access Management',
    6: 'Security Assessment & Testing',
    7: 'Security Operations',
    8: 'Software Development Security'
  };

  // Kinds of posts that typically support CISSP continuing education.
  var TYPES = {
    'article':     { label: 'Article',     source: null },
    'whitepaper':  { label: 'White paper', source: null },
    'book-review': { label: 'Book review', source: 'BOOK' },
    'event-notes': { label: 'Event notes', source: 'EVENT' },
    'talk':        { label: 'Talk',        source: 'PRESENTED AT' }
  };
  function typeOf(p) { return TYPES[p.type] ? p.type : 'article'; }

  var base = new URL('.', document.currentScript.src);   // .../blog/
  var manifest = new URL('articles.json', base);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return isNaN(d) ? iso : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).toUpperCase();
  }
  function domTag(n) { return 'D' + n; }
  function metaLine(p) {
    return '<span class="type">' + esc(TYPES[typeOf(p)].label.toUpperCase()) + '</span>' +
      '<span>' + fmtDate(p.date) + '</span>' +
      (p.author ? '<span>' + esc(p.author.toUpperCase()) + '</span>' : '') +
      '<span class="dom">' + (p.domains || []).map(domTag).join(' · ') + '</span>' +
      (p.readingMinutes ? '<span>' + esc(p.readingMinutes) + ' MIN READ</span>' : '');
  }

  function load() {
    return fetch(manifest, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        return (data.articles || [])
          .filter(function (p) { return p.published !== false; })
          .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
      });
  }

  /* ---------- index page ---------- */
  function renderIndex(posts) {
    var list = document.getElementById('post-list');
    var typeChips = document.getElementById('type-chips');
    var chips = document.getElementById('domain-chips');
    var activeType = '', active = 0;

    function chipRow(el, items, onPick) {
      el.innerHTML = '<button class="chip" data-v="" aria-pressed="true">ALL</button>' + items.map(function (it) {
        return '<button class="chip" data-v="' + esc(it[0]) + '" aria-pressed="false"' + (it[2] ? ' title="' + esc(it[2]) + '"' : '') + '>' + esc(it[1]) + '</button>';
      }).join('');
      el.addEventListener('click', function (e) {
        var b = e.target.closest('.chip'); if (!b) return;
        el.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        onPick(b.dataset.v); draw();
      });
    }

    var usedTypes = {}, used = {};
    posts.forEach(function (p) {
      usedTypes[typeOf(p)] = true;
      (p.domains || []).forEach(function (d) { used[d] = true; });
    });
    chipRow(typeChips, Object.keys(TYPES).filter(function (t) { return usedTypes[t]; })
      .map(function (t) { return [t, TYPES[t].label.toUpperCase()]; }), function (v) { activeType = v; });
    chipRow(chips, Object.keys(DOMAINS).filter(function (d) { return used[d]; })
      .map(function (d) { return [d, domTag(d) + ' ' + DOMAINS[d].toUpperCase(), DOMAINS[d]]; }), function (v) { active = Number(v) || 0; });

    function draw() {
      var shown = posts.filter(function (p) {
        return (!activeType || typeOf(p) === activeType) && (!active || (p.domains || []).indexOf(active) !== -1);
      });
      if (!shown.length) { list.innerHTML = '<div class="empty">NO POSTS MATCH.</div>'; return; }
      list.innerHTML = shown.map(function (p) {
        return '<a class="post-card" href="articles/' + encodeURIComponent(p.slug) + '.html">' +
          '<div class="post-meta">' + metaLine(p) + '</div>' +
          '<h2>' + esc(p.title) + '</h2><p>' + esc(p.summary) + '</p></a>';
      }).join('');
    }
    draw();
  }

  /* ---------- article page ---------- */
  function renderPost(posts, slug) {
    var p = posts.filter(function (x) { return x.slug === slug; })[0];
    var panel = document.getElementById('article-details');
    if (!p) { panel.innerHTML = '<p class="note">No entry for “' + esc(slug) + '” in articles.json.</p>'; return; }

    var meta = document.getElementById('post-meta');
    if (meta) meta.innerHTML = metaLine(p);

    var refs = (p.references || []).map(function (r) {
      return '<li>' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title || r.url) + '</a>' : esc(r.title)) + '</li>';
    }).join('');

    var src = p.source, label = TYPES[typeOf(p)].source, srcHtml = '';
    if (src && label) {
      srcHtml = '<div class="refs"><h4>' + label + '</h4><dl class="src">' +
        (src.title ? '<dt>TITLE</dt><dd>' + (src.url ? '<a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.title) + '</a>' : esc(src.title)) + '</dd>' : '') +
        (src.by ? '<dt>' + (p.type === 'book-review' ? 'AUTHOR' : 'HOST') + '</dt><dd>' + esc(src.by) + '</dd>' : '') +
        (src.date ? '<dt>' + (p.type === 'book-review' ? 'YEAR' : 'DATE') + '</dt><dd>' + esc(src.date) + '</dd>' : '') +
        (src.id ? '<dt>ISBN</dt><dd>' + esc(src.id) + '</dd>' : '') +
        '</dl></div>';
    }

    panel.innerHTML =
      '<h3>CISSP DOMAINS</h3><ul class="doms">' +
      (p.domains || []).map(function (d) { return '<li><b>' + domTag(d) + '</b> ' + esc(DOMAINS[d]) + '</li>'; }).join('') +
      '</ul>' + srcHtml +
      (refs ? '<div class="refs"><h4>REFERENCES</h4><ol>' + refs + '</ol></div>' : '');
  }

  function fail(err) {
    var el = document.getElementById('post-list') || document.getElementById('article-details');
    if (el) el.innerHTML = '<div class="empty">COULD NOT LOAD articles.json (' + esc(err.message) + ').</div>';
  }

  var slug = document.body.dataset.slug;
  load().then(function (posts) {
    if (document.getElementById('post-list')) renderIndex(posts);
    if (slug) renderPost(posts, slug);
  }).catch(fail);
})();
