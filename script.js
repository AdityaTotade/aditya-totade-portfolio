// Aditya Totade — Portfolio interactions (vanilla JS, no dependencies)

document.addEventListener('DOMContentLoaded', function () {

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // "More Work" toggle
  var moreBtn = document.getElementById('moreWorkBtn');
  var moreWork = document.getElementById('moreWork');
  if (moreBtn && moreWork) {
    moreBtn.addEventListener('click', function () {
      var isHidden = moreWork.hidden;
      moreWork.hidden = !isHidden;
      moreBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      moreBtn.textContent = isHidden ? 'Show Less' : 'More Work';
    });
  }

  // Audience pathway selector — filters ALL case cards (flagship + more-work) by data-audience
  var audienceBtns = document.querySelectorAll('.pathway-btn');
  var allCases = document.querySelectorAll('.case');

  function applyAudience(audience, focusWork) {
    var matched = false;
    audienceBtns.forEach(function (b) {
      var isMatch = b.getAttribute('data-audience') === audience;
      b.classList.toggle('active', isMatch);
      if (isMatch) matched = true;
    });
    if (!matched) return false; // unknown value — leave default state alone
    allCases.forEach(function (c) {
      var tags = (c.getAttribute('data-audience') || '').split(' ');
      var show = audience === 'all' || tags.indexOf(audience) !== -1;
      c.hidden = !show;
    });
    if (audience !== 'all' && moreWork && moreBtn) {
      var hasVisibleInMore = Array.from(moreWork.querySelectorAll('.case')).some(function (c) { return !c.hidden; });
      if (hasVisibleInMore && moreWork.hidden) {
        moreWork.hidden = false;
        moreBtn.setAttribute('aria-expanded', 'true');
        moreBtn.textContent = 'Show Less';
      }
    }
    if (focusWork) {
      var workSection = document.getElementById('work');
      if (workSection) workSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return true;
  }

  audienceBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyAudience(btn.getAttribute('data-audience'), false);
    });
  });

  // URL-state support: ?audience=ba | strategy | systems preselects the right pathway on load.
  // "systems" is an alias for the existing "ai" data-audience value (kept internally as "ai" to avoid
  // relabeling every case card — only the URL parameter's public name changes).
  var params = new URLSearchParams(window.location.search);
  var requested = params.get('audience');
  if (requested) {
    var map = { ba: 'ba', strategy: 'strategy', systems: 'ai', ai: 'ai', all: 'all' };
    var target = map[requested.toLowerCase()];
    if (target) applyAudience(target, true);
  }

});
