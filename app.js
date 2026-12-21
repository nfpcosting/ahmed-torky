/* TORKY portfolio — language switch, nav, media behaviour */
(function () {
  var STORE = 'torky-lang';
  var AR = 'ar', EN = 'en';

  function applyLang(lang) {
    var html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === AR ? 'rtl' : 'ltr');
    document.body.classList.toggle('lang-en', lang === EN);
    document.body.classList.toggle('lang-ar', lang === AR);

    document.querySelectorAll('[data-ar][data-en]').forEach(function (el) {
      var value = lang === AR ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (value === null) return;
      if (el.hasAttribute('data-html')) el.innerHTML = value;
      else el.textContent = value;
    });

    ['title', 'aria-label', 'placeholder', 'content'].forEach(function (attr) {
      document.querySelectorAll('[data-ar-' + attr + ']').forEach(function (el) {
        var value = el.getAttribute('data-' + lang + '-' + attr);
        if (value !== null) el.setAttribute(attr, value);
      });
    });

    var t = document.querySelector('title');
    if (t) {
      var v = lang === AR ? t.getAttribute('data-ar') : t.getAttribute('data-en');
      if (v) document.title = v;
    }

    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });

    try { localStorage.setItem(STORE, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  function startLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORE); } catch (e) {}
    var fromQuery = new URLSearchParams(location.search).get('lang');
    var lang = fromQuery === EN || fromQuery === AR ? fromQuery : (saved === EN ? EN : AR);
    applyLang(lang);

    document.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = b.getAttribute('data-lang');
        applyLang(next);
        var url = new URL(location.href);
        if (next === EN) url.searchParams.set('lang', EN); else url.searchParams.delete('lang');
        history.replaceState(null, '', url.toString());
      });
    });
  }

  function startNav() {
    var nav = document.querySelector('.nav');
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('.nav-links');
    if (nav) {
      var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 12); };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    if (toggle && links) {
      toggle.addEventListener('click', function () { links.classList.toggle('open'); });
      links.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') links.classList.remove('open');
      });
    }
  }

  function startReveal() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  function startCards() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var vids = document.querySelectorAll('.card-media video');
    if (!vids.length) return;
    if (reduce) { vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); }); return; }

    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { io.observe(v); });
  }

  function startCardLinks() {
    document.querySelectorAll('.card').forEach(function (card) {
      var media = card.querySelector('.card-media');
      var link = card.querySelector('.card-link');
      if (!media || !link) return;
      media.style.cursor = 'pointer';
      media.addEventListener('click', function () {
        window.open(link.getAttribute('href'), '_blank', 'noopener');
      });
    });
  }

  function startFilm() {
    var film = document.querySelector('.film');
    if (!film) return;
    var video = film.querySelector('video');
    var hint = film.querySelector('.play-hint');
    var btn = film.querySelector('.play-btn');
    if (!video || !hint) return;

    function play() {
      video.controls = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      hint.classList.add('hidden');
    }
    hint.addEventListener('click', play);
    if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); play(); });

    var sound = film.querySelector('.film-sound');
    if (video.hasAttribute('autoplay')) {
      var p0 = video.play();
      if (p0 && p0.catch) p0.catch(function () { hint.classList.remove('hidden'); });
      else hint.classList.add('hidden');
    }
    if (sound) {
      sound.addEventListener('click', function (e) {
        e.stopPropagation();
        video.muted = !video.muted;
        if (!video.muted) { video.controls = true; var pp = video.play(); if (pp && pp.catch) pp.catch(function () {}); }
        sound.setAttribute('aria-pressed', String(!video.muted));
        sound.classList.toggle('on', !video.muted);
        sound.querySelector('span').textContent = video.muted
          ? (document.documentElement.lang === 'en' ? 'Sound off' : 'الصوت مقفول')
          : (document.documentElement.lang === 'en' ? 'Sound on' : 'الصوت شغال');
      });
    }
    video.addEventListener('pause', function () {
      if (video.currentTime === 0 || video.ended) hint.classList.remove('hidden');
    });
    video.addEventListener('ended', function () { hint.classList.remove('hidden'); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    startLang();
    startNav();
    startReveal();
    startCards();
    startCardLinks();
    startFilm();
  });
})();
