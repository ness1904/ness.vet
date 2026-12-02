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
    var chips = document.getElementById('domain-chips');
    var active = 0;

    var used = {};
    posts.forEach(function (p) { (p.domains || []).forEach(function (d) { used[d] = true; }); });
    var html = '<button class="chip" data-d="0" aria-pressed="true">ALL</button>';
    Object.keys(DOMAINS).forEach(function (d) {
      if (used[d]) html += '<button class="chip" data-d="' + d + '" aria-pressed="false" title="' + esc(DOMAINS[d]) + '">' + domTag(d) + ' ' + esc(DOMAINS[d].toUpperCase()) + '</button>';
    });
    chips.innerHTML = html;
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      active = Number(b.dataset.d);
      chips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      draw();
    });

    function draw() {
      var shown = active ? posts.filter(function (p) { return (p.domains || []).indexOf(active) !== -1; }) : posts;
      if (!shown.length) { list.innerHTML = '<div class="empty">NO ARTICLES YET.</div>'; return; }
      list.innerHTML = shown.map(function (p) {
        return '<a class="post-card" href="articles/' + encodeURIComponent(p.slug) + '.html">' +
          '<div class="post-meta"><span>' + fmtDate(p.date) + '</span>' +
          (p.author ? '<span>' + esc(p.author.toUpperCase()) + '</span>' : '') +
          '<span class="dom">' + (p.domains || []).map(domTag).join(' · ') + '</span>' +
          (p.readingMinutes ? '<span>' + esc(p.readingMinutes) + ' MIN READ</span>' : '') +
          '</div><h2>' + esc(p.title) + '</h2><p>' + esc(p.summary) + '</p></a>';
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
    if (meta) meta.innerHTML = '<span>' + fmtDate(p.date) + '</span>' +
      (p.author ? '<span>' + esc(p.author.toUpperCase()) + '</span>' : '') +
      '<span class="dom">' + (p.domains || []).map(domTag).join(' · ') + '</span>' +
      (p.readingMinutes ? '<span>' + esc(p.readingMinutes) + ' MIN READ</span>' : '');

    var refs = (p.references || []).map(function (r) {
      return '<li>' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title || r.url) + '</a>' : esc(r.title)) + '</li>';
    }).join('');

    panel.innerHTML =
      '<h3>CISSP DOMAINS</h3><ul class="doms">' +
      (p.domains || []).map(function (d) { return '<li><b>' + domTag(d) + '</b> ' + esc(DOMAINS[d]) + '</li>'; }).join('') +
      '</ul>' +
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
