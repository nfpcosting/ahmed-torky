/* TORKY — updates feed. Reads content/updates.json and renders [data-updates] blocks.
   No HTML from the feed is injected: every value is written as text. */
(function () {
  var script = document.currentScript;
  var base = script ? script.src.replace(/assets\/updates\.js.*$/, '') : '';
  var DATA_URL = base + 'content/updates.json';
  var cache = null;

  function lang() {
    return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar';
  }

  function pick(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang()] || obj.ar || obj.en || '';
  }

  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso || '';
    try {
      return d.toLocaleDateString(lang() === 'ar' ? 'ar-EG' : 'en-GB',
        { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) { return iso; }
  }

  function postEl(p) {
    var art = document.createElement('article');
    art.className = 'post';

    var meta = document.createElement('div');
    meta.className = 'post-meta';
    var t = document.createElement('time');
    t.setAttribute('datetime', p.date || '');
    t.textContent = fmtDate(p.date);
    meta.appendChild(t);
    if (Array.isArray(p.tags)) {
      p.tags.forEach(function (tag) {
        var s = document.createElement('span');
        s.className = 'chip';
        s.textContent = String(tag);
        meta.appendChild(s);
      });
    }
    art.appendChild(meta);

    var h = document.createElement('h2');
    h.textContent = pick(p.title);
    art.appendChild(h);

    var body = pick(p.body) || '';
    body.split(/\n{2,}/).forEach(function (para) {
      var text = para.trim();
      if (!text) return;
      var el = document.createElement('p');
      el.textContent = text;
      art.appendChild(el);
    });

    if (p.link && p.link.href) {
      var a = document.createElement('a');
      a.className = 'post-link';
      a.href = p.link.href;
      a.textContent = pick(p.link.label) || p.link.href;
      if (/^https?:/i.test(p.link.href)) { a.target = '_blank'; a.rel = 'noopener'; }
      art.appendChild(a);
    }
    return art;
  }

  function render(posts) {
    document.querySelectorAll('[data-updates]').forEach(function (box) {
      var mode = box.getAttribute('data-updates');
      var limit = mode === 'all' ? posts.length : parseInt(mode, 10) || 3;
      box.textContent = '';
      if (!posts.length) {
        var empty = document.createElement('p');
        empty.className = 'post-empty';
        empty.textContent = lang() === 'ar' ? 'مفيش تحديثات منشورة لسه.' : 'No updates published yet.';
        box.appendChild(empty);
        return;
      }
      posts.slice(0, limit).forEach(function (p) { box.appendChild(postEl(p)); });
      if (mode !== 'all' && posts.length > limit) {
        var more = document.createElement('a');
        more.className = 'post-more';
        more.href = base + 'updates.html';
        more.textContent = lang() === 'ar' ? 'كل التحديثات ←' : '← All updates';
        box.appendChild(more);
      }
    });
  }

  function sortPosts(posts) {
    return posts.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
  }

  function fail() {
    document.querySelectorAll('[data-updates]').forEach(function (box) {
      box.textContent = '';
      var p = document.createElement('p');
      p.className = 'post-empty';
      p.textContent = lang() === 'ar'
        ? 'التحديثات مش متاحة دلوقتي. جرّب تحديث الصفحة.'
        : 'Updates are unavailable right now. Try reloading the page.';
      box.appendChild(p);
    });
  }

  function load() {
    if (cache) { render(cache); return; }
    fetch(DATA_URL, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        var posts = Array.isArray(data) ? data : (data && data.posts) || [];
        cache = sortPosts(posts);
        render(cache);
      })
      .catch(fail);
  }

  document.addEventListener('DOMContentLoaded', load);
  document.addEventListener('langchange', function () { if (cache) render(cache); });
})();
