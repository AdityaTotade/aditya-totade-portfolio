// Interactive one-pager: expandable plan steps, KPI definitions, print. Served from 'self' (no inline script).
(function () {
  document.documentElement.classList.remove('no-js');

  // Plan steps: one open at a time; the first starts open.
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.step-btn'));
  function setOpen(btn, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    var body = document.getElementById(btn.getAttribute('aria-controls'));
    if (body) body.hidden = !open;
  }
  buttons.forEach(function (btn, i) {
    setOpen(btn, i === 0);
    btn.addEventListener('click', function () {
      var wasOpen = btn.getAttribute('aria-expanded') === 'true';
      buttons.forEach(function (b) { setOpen(b, false); });
      setOpen(btn, !wasOpen);
    });
  });

  // KPI chips: show the plain-English definition of the one pressed.
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var def = document.getElementById('chip-def');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var on = chip.getAttribute('aria-pressed') === 'true';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', on ? 'false' : 'true');
      if (def) def.textContent = on ? '' : chip.getAttribute('data-def');
    });
  });

  var printBtn = document.getElementById('print-btn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
})();
