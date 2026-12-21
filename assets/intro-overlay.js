/* TORKY — the intro film, opened over the page once per visit. */
(function () {
  var SEEN = 'torky-intro-seen';
  var modal = document.getElementById('introModal');
  var video = document.getElementById('introVideo');
  if (!modal || !video) return;

  var closeBtn = modal.querySelector('.intro-close');
  var doneBtn = modal.querySelector('.intro-done');
  var soundBtn = modal.querySelector('.intro-sound');
  var openers = document.querySelectorAll('[data-intro-open]');
  var opened = false;

  function lang() { return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar'; }

  function seen() {
    try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(SEEN, '1'); } catch (e) {}
  }

  function open() {
    if (opened) return;
    opened = true;
    markSeen();
    modal.hidden = false;
    modal.classList.add('open');
    document.body.classList.add('intro-lock');
    try { video.currentTime = 0; } catch (e) {}
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    video.pause();
    modal.classList.remove('open');
    modal.hidden = true;
    document.body.classList.remove('intro-lock');
  }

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

  // opens by itself once, about ten seconds after the page is opened
  if (!seen()) {
    setTimeout(function () {
      if (seen() || opened) return;
      if (document.hidden) return;
      if (blockedBySection()) { markSeen(); return; }
      open();
    }, 10000);
  }
})();
