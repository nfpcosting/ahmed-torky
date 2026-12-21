/* TORKY — the intro film, opened over the page once per visit.
   Phone gets the 9:16 cut, everything else the 16:9 cut. If neither loads, the
   overlay closes itself and leaves the page untouched. */
(function () {
  var SEEN = 'torky-intro-seen';
  var modal = document.getElementById('introModal');
  var video = document.getElementById('introVideo');
  if (!modal || !video) return;

  var box = modal.querySelector('.intro-box');
  var closeBtn = modal.querySelector('.intro-close');
  var doneBtn = modal.querySelector('.intro-done');
  var soundBtn = modal.querySelector('.intro-sound');
  var openers = document.querySelectorAll('[data-intro-open]');
  var opened = false;
  var startTimer = null;

  var PHONE = window.matchMedia('(max-width: 640px)');
  var CUTS = {
    wide: { src: 'assets/intro-16x9-male.mp4', poster: 'assets/intro-16x9-male-poster.jpg' },
    tall: { src: 'assets/intro-9x16-male.mp4', poster: 'assets/intro-9x16-male-poster.jpg' }
  };

  function pick() { return PHONE.matches ? CUTS.tall : CUTS.wide; }
  function other(cut) { return cut === CUTS.tall ? CUTS.wide : CUTS.tall; }

  function lang() { return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar'; }
  function seen() { try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
  function markSeen() { try { sessionStorage.setItem(SEEN, '1'); } catch (e) {} }

  function fit(cut) {
    if (box) box.classList.toggle('portrait', cut === CUTS.tall);
    video.setAttribute('poster', cut.poster);
  }

  function open() {
    if (opened) return;
    opened = true;
    markSeen();
    var cut = pick();
    fit(cut);
    video.src = cut.src;
    modal.hidden = false;
    modal.classList.add('open');
    document.body.classList.add('intro-lock');
    video.muted = true;
    try { video.load(); } catch (e) {}
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
    if (closeBtn) closeBtn.focus();

    // never hold the page hostage: if it has not started in 8s, close it
    clearTimeout(startTimer);
    startTimer = setTimeout(function () {
      if (!modal.hidden && video.readyState < 2) close();
    }, 8000);
  }

  function close() {
    clearTimeout(startTimer);
    try { video.pause(); } catch (e) {}
    modal.classList.remove('open');
    modal.hidden = true;
    document.body.classList.remove('intro-lock');
  }

  // one retry with the other cut, then give up quietly
  video.addEventListener('error', function () {
    var fallback = other(pick());
    if (video.getAttribute('src') !== fallback.src) {
      fit(fallback);
      video.src = fallback.src;
      try { video.load(); } catch (e) {}
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      close();
    }
  });

  function blockedBySection() {
    var targets = ['#contact', '#payments'];
    for (var i = 0; i < targets.length; i++) {
      var el = document.querySelector(targets[i]);
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) return true;
    }
    return false;
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (doneBtn) doneBtn.addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
  video.addEventListener('ended', close);

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      video.muted = !video.muted;
      if (!video.muted) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      soundBtn.setAttribute('aria-pressed', String(!video.muted));
      var label = soundBtn.querySelector('span');
      if (label) {
        label.textContent = video.muted
          ? (lang() === 'en' ? 'Sound off' : 'الصوت مقفول')
          : (lang() === 'en' ? 'Sound on' : 'الصوت شغال');
      }
    });
  }

  openers.forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(); });
  });

  if (!seen()) {
    setTimeout(function () {
      if (seen() || opened) return;
      if (document.hidden) return;
      if (blockedBySection()) { markSeen(); return; }
      open();
    }, 10000);
  }
})();
