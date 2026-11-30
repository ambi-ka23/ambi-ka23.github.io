(function () {
  var root = document.documentElement;

  /* Dark mode switch. The saved choice is applied in <head> before paint; this wires up the button. */
  var toggle = document.getElementById('theme-switch');

  function syncSwitch() {
    var dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-checked', String(dark));
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0E1525' : '#F4F7FB');
  }

  toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: the choice just won't persist */ }
    syncSwitch();
  });

  syncSwitch();

  /* The brighter dots follow the pointer. Skipped on touch screens and for reduced-motion users. */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion) {
    var frame = 0, px = 0, py = 0;

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        root.style.setProperty('--mx', px + 'px');
        root.style.setProperty('--my', py + 'px');
        frame = 0;
      });
    });

    root.addEventListener('mouseleave', function () {
      root.style.removeProperty('--mx');
      root.style.removeProperty('--my');
    });
  }

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Home page only: build the skill tags from the projects, and filter on click. */
  var tagList = document.getElementById('skill-tags');
  var projects = Array.prototype.slice.call(document.querySelectorAll('.project[data-tags]'));
  var note = document.getElementById('filter-note');

  if (tagList && projects.length) {
    var seen = [];
    projects.forEach(function (p) {
      p.dataset.tags.split(/\s+/).forEach(function (t) {
        if (t && seen.indexOf(t) === -1) seen.push(t);
      });
    });

    var active = null;

    /* Each list (projects, notes) is followed by a "none" message that shows when a filter empties it. */
    var groups = [];
    projects.forEach(function (p) {
      if (groups.indexOf(p.parentNode) === -1) groups.push(p.parentNode);
    });

    function render() {
      projects.forEach(function (p) {
        var tags = p.dataset.tags.split(/\s+/);
        p.hidden = active !== null && tags.indexOf(active) === -1;
      });
      groups.forEach(function (g) {
        var none = g.nextElementSibling;
        if (!none || !none.classList.contains('none')) return;
        var anyVisible = Array.prototype.some.call(g.children, function (c) { return !c.hidden; });
        none.hidden = anyVisible;
      });
      Array.prototype.forEach.call(tagList.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.tag === active));
      });
      if (active === null) {
        note.hidden = true;
        note.textContent = '';
      } else {
        note.hidden = false;
        note.textContent = 'Showing projects and notes tagged #' + active + '. ';
        var clear = document.createElement('button');
        clear.type = 'button';
        clear.textContent = 'Show all';
        clear.addEventListener('click', function () { active = null; render(); });
        note.appendChild(clear);
      }
    }

    seen.forEach(function (t) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tag';
      b.dataset.tag = t;
      b.setAttribute('aria-pressed', 'false');
      var hash = document.createElement('span');
      hash.className = 'hash';
      hash.textContent = '#';
      b.appendChild(hash);
      b.appendChild(document.createTextNode(t));
      b.addEventListener('click', function () {
        active = active === t ? null : t;
        render();
        if (active !== null) {
          var target = document.getElementById('projects');
          if (target) target.scrollIntoView();
        }
      });
      li.appendChild(b);
      tagList.appendChild(li);
    });
  }
})();
