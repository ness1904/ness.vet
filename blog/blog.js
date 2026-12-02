/* NESS blog — renders the post list and each post's CPE record from articles.json. */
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
  var STATUS = { draft: 'Not yet submitted', submitted: 'Submitted to ISC2', accepted: 'Accepted by ISC2' };

  var script = document.currentScript;
  var base = new URL('.', script.src);            // .../blog/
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
  function domList(ds) { return (ds || []).map(function (n) { return domTag(n) + ' ' + DOMAINS[n]; }); }
  function cpeText(n) { return (n === null || n === undefined || n === '') ? 'TBD' : num(n); }
  function num(n) { return (Math.round((Number(n) || 0) * 100) / 100).toString(); }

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

    var year = String(new Date().getFullYear());
    var total = posts.reduce(function (s, p) { return s + (Number(p.cpe) || 0); }, 0);
    var ytd = posts.filter(function (p) { return p.date.slice(0, 4) === year; })
                   .reduce(function (s, p) { return s + (Number(p.cpe) || 0); }, 0);
    document.getElementById('stat-posts').textContent = posts.length;
    document.getElementById('stat-cpe').textContent = num(total);
    document.getElementById('stat-ytd').textContent = num(ytd);
    document.getElementById('stat-ytd-label').textContent = 'CPE LOGGED — ' + year;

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
          '<span class="dom">' + (p.domains || []).map(domTag).join(' · ') + '</span>' +
          (p.cpe ? '<span class="cpe">' + num(p.cpe) + ' CPE · GROUP ' + esc(p.group || 'A') + '</span>' : '') +
          '</div><h2>' + esc(p.title) + '</h2><p>' + esc(p.summary) + '</p></a>';
      }).join('');
    }
    draw();

    document.getElementById('export-csv').addEventListener('click', function () {
      var rows = [['Date', 'Title', 'URL', 'CISSP Domains', 'CPE Group', 'CPE Credits', 'Status']];
      posts.forEach(function (p) {
        rows.push([p.date, p.title, new URL('articles/' + p.slug + '.html', base).href,
          domList(p.domains).join('; '), p.group || 'A', cpeText(p.cpe), STATUS[p.status] || '']);
      });
      var csv = rows.map(function (r) {
        return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
      }).join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'ness-cpe-log.csv';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* ---------- post page ---------- */
  function renderPost(posts, slug) {
    var p = posts.filter(function (x) { return x.slug === slug; })[0];
    var panel = document.getElementById('cpe-record');
    if (!p) { panel.innerHTML = '<h3>CPE RECORD</h3><p class="note">No entry for “' + esc(slug) + '” in articles.json.</p>'; return; }

    var meta = document.getElementById('post-meta');
    if (meta) meta.innerHTML = '<span>' + fmtDate(p.date) + '</span>' +
      (p.author ? '<span>' + esc(p.author.toUpperCase()) + '</span>' : '') + '<span class="dom">' +
      (p.domains || []).map(domTag).join(' · ') + '</span>' +
      (p.readingMinutes ? '<span>' + esc(p.readingMinutes) + ' MIN READ</span>' : '');

    var refs = (p.references || []).map(function (r) {
      return '<li>' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title || r.url) + '</a>' : esc(r.title)) + '</li>';
    }).join('');

    panel.innerHTML =
      '<h3>CPE RECORD</h3><dl>' +
      '<dt>CREDENTIAL</dt><dd>CISSP</dd>' +
      '<dt>DOMAIN</dt><dd>' + domList(p.domains).map(esc).join('<br>') + '</dd>' +
      '<dt>ACTIVITY</dt><dd>' + esc(p.activity || 'Authoring / publishing') + '</dd>' +
      '<dt>GROUP</dt><dd>' + esc(p.group || 'A') + '</dd>' +
      '<dt>CREDITS</dt><dd>' + cpeText(p.cpe) + '</dd>' +
      '<dt>PUBLISHED</dt><dd>' + fmtDate(p.date) + '</dd>' +
      '<dt>STATUS</dt><dd>' + esc(STATUS[p.status] || '—') + '</dd>' +
      '</dl>' +
      (refs ? '<div class="refs"><h4>REFERENCES</h4><ol>' + refs + '</ol></div>' : '') +
      '<p class="note">This page and its references are kept as supporting evidence for CPE audit.</p>';
  }

  function fail(err) {
    var el = document.getElementById('post-list') || document.getElementById('cpe-record');
    if (el) el.innerHTML = '<div class="empty">COULD NOT LOAD articles.json (' + esc(err.message) + ').</div>';
  }

  var slug = document.body.dataset.slug;
  load().then(function (posts) {
    if (document.getElementById('post-list')) renderIndex(posts);
    if (slug) renderPost(posts, slug);
  }).catch(fail);
})();
