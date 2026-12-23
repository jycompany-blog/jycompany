(function () {
  'use strict';

  /* ---------- category filter ---------- */
  var grid = document.getElementById('post-grid');
  if (grid) {
    var chips = Array.prototype.slice.call(document.querySelectorAll('.filter-chip'));
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.post-card'));
    var empty = document.getElementById('grid-empty');

    var apply = function (filter) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        if (match) {
          card.hidden = false;
          shown += 1;
        } else {
          card.hidden = true;
        }
      });
      chips.forEach(function (chip) {
        var active = chip.getAttribute('data-filter') === filter;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (empty) empty.hidden = shown !== 0;
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var filter = chip.getAttribute('data-filter');
        apply(filter);
        if (history.replaceState) {
          history.replaceState(null, '', filter === 'all' ? '#latest' : '#filter-' + filter);
        }
      });
    });

    var fromHash = function () {
      var h = window.location.hash || '';
      var m = h.match(/^#filter-(ai|money|life)$/);
      if (m) {
        apply(m[1]);
      } else if (h === '' || h === '#latest') {
        apply('all');
      }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* ---------- copy prompt ---------- */
  var fallbackCopy = function (text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {
      /* ignore */
    }
    document.body.removeChild(ta);
  };

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!btn) return;
    var box = btn.closest('.prompt-box');
    var code = box ? box.querySelector('code') : null;
    if (!code) return;
    var text = code.innerText;
    var done = function () {
      btn.textContent = '복사했어요';
      btn.classList.add('is-done');
      window.setTimeout(function () {
        btn.textContent = '복사';
        btn.classList.remove('is-done');
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  });
})();
