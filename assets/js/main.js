/* Grind — The Daily Grind (concept website sample)
   Vanilla JS, no dependencies. Everything is progressive enhancement:
   without JS the page is fully readable, all 24 menu items show, and
   static hours/status text remains in place. */
(function () {
  'use strict';

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function prefersReduced() { return mqReduce.matches; }

  /* ------------------------------------------------------------------
     1. Sticky masthead state
     ------------------------------------------------------------------ */
  var masthead = document.querySelector('.masthead');
  if (masthead) {
    var onScroll = function () {
      masthead.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------
     2. Live Colombo clock + open / closed status
     ------------------------------------------------------------------ */
  function getColomboTime() {
    var now = new Date();
    var h, m;
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(now);
      parts.forEach(function (p) {
        if (p.type === 'hour') h = parseInt(p.value, 10) % 24;
        if (p.type === 'minute') m = parseInt(p.value, 10);
      });
    } catch (err) {
      /* Fallback: Asia/Colombo is UTC+05:30 with no daylight saving. */
      var col = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
      h = col.getHours();
      m = col.getMinutes();
    }
    if (typeof h !== 'number' || isNaN(h)) { h = 0; m = 0; }
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return { minutes: h * 60 + m, label: pad(h) + ':' + pad(m) };
  }

  function stateFor(el, minutes) {
    var open = parseFloat(el.getAttribute('data-open')) * 60;
    var close = parseFloat(el.getAttribute('data-close')) * 60;
    var openLabel = el.getAttribute('data-open-label') || '7:00';
    var closeLabel = el.getAttribute('data-close-label') || '22:00';
    return {
      isOpen: minutes >= open && minutes < close,
      beforeOpen: minutes < open,
      openLabel: openLabel,
      closeLabel: closeLabel
    };
  }

  var clockEl = document.getElementById('colombo-clock');
  var barStatus = document.querySelector('[data-status-bar]');
  var pillStatus = document.querySelector('[data-status-pill]');
  var houseStatuses = document.querySelectorAll('[data-status-house]');

  function setStatusText(el, text) {
    var target = el.querySelector('.status-text') || el;
    target.textContent = text;
  }

  function updateClockAndStatus() {
    var t = getColomboTime();

    if (clockEl) {
      clockEl.textContent = t.label;
      clockEl.setAttribute('datetime', new Date().toISOString());
    }

    if (barStatus) {
      var bars = stateFor(barStatus, t.minutes);
      barStatus.classList.toggle('is-open', bars.isOpen);
      setStatusText(barStatus, bars.isOpen
        ? 'Open now — until ' + bars.closeLabel
        : 'Closed — opens ' + bars.openLabel);
      barStatus.setAttribute('title', bars.isOpen
        ? 'Open now in Colombo until ' + bars.closeLabel
        : 'Closed in Colombo — opens at ' + bars.openLabel);
    }

    if (pillStatus) {
      var ps = stateFor(pillStatus, t.minutes);
      pillStatus.classList.toggle('is-open', ps.isOpen);
      setStatusText(pillStatus, ps.isOpen ? 'Open now' : 'Closed');
      pillStatus.setAttribute('title', ps.isOpen
        ? 'Open now in Colombo until ' + ps.closeLabel
        : 'Closed in Colombo — opens at ' + ps.openLabel);
    }

    houseStatuses.forEach(function (el) {
      var s = stateFor(el, t.minutes);
      el.classList.toggle('is-open', s.isOpen);
      setStatusText(el, s.isOpen
        ? 'Open now · until ' + s.closeLabel
        : 'Closed · opens ' + s.openLabel);
      el.setAttribute('title', s.isOpen
        ? 'Open in Colombo now until ' + s.closeLabel
        : 'Closed in Colombo — opens at ' + s.openLabel);
    });
  }

  updateClockAndStatus();
  window.setInterval(updateClockAndStatus, 15000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) updateClockAndStatus();
  });

  /* ------------------------------------------------------------------
     3. Menu category filter
     ------------------------------------------------------------------ */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var menuItems = Array.prototype.slice.call(document.querySelectorAll('.menu-item'));
  var menuCount = document.getElementById('menu-count');

  if (chips.length && menuItems.length) {
    var total = menuItems.length;
    var counts = {};
    menuItems.forEach(function (item) {
      var cat = item.getAttribute('data-cat');
      counts[cat] = (counts[cat] || 0) + 1;
    });

    chips.forEach(function (chip) {
      var filter = chip.getAttribute('data-filter');
      var countEl = chip.querySelector('.chip-count');
      if (countEl) countEl.textContent = filter === 'all' ? total : (counts[filter] || 0);
    });

    var applyFilter = function (filter) {
      var known = chips.some(function (c) { return c.getAttribute('data-filter') === filter; });
      if (!known) filter = 'all';

      var visible = 0;
      menuItems.forEach(function (item) {
        var show = filter === 'all' || item.getAttribute('data-cat') === filter;
        item.hidden = !show;
        if (show) visible++;
      });

      var activeLabel = 'All';
      chips.forEach(function (chip) {
        var on = chip.getAttribute('data-filter') === filter;
        chip.classList.toggle('is-active', on);
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) activeLabel = chip.getAttribute('data-label') || chip.textContent.trim();
      });

      if (menuCount) {
        menuCount.textContent = filter === 'all'
          ? 'Showing all ' + total + ' items'
          : 'Showing ' + visible + ' of ' + total + ' — ' + activeLabel;
      }
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        applyFilter(chip.getAttribute('data-filter'));
      });
    });

    document.querySelectorAll('[data-menu-jump]').forEach(function (link) {
      link.addEventListener('click', function () {
        applyFilter(link.getAttribute('data-menu-jump'));
      });
    });

    applyFilter('all');
  }

  /* ------------------------------------------------------------------
     4. Mobile / compact nav overlay
     ------------------------------------------------------------------ */
  var navToggle = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  var navClose = document.getElementById('nav-close');

  if (navToggle && mobileNav && navClose) {
    var navOpen = false;
    var lastFocus = null;
    var closeTimer = null;

    var focusableInNav = function () {
      return Array.prototype.slice.call(
        mobileNav.querySelectorAll('a[href], button:not([disabled])')
      ).filter(function (el) { return el.offsetParent !== null; });
    };

    var openNav = function () {
      if (navOpen) return;
      navOpen = true;
      lastFocus = document.activeElement;
      if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
      mobileNav.hidden = false;
      /* force a frame so the transition runs */
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { mobileNav.classList.add('is-open'); });
      });
      navToggle.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('nav-open');
      navClose.focus();
    };

    var closeNav = function (restoreFocus) {
      if (!navOpen) return;
      navOpen = false;
      mobileNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('nav-open');
      var finish = function () {
        mobileNav.hidden = true;
        closeTimer = null;
        if (restoreFocus !== false) {
          var target = (lastFocus && typeof lastFocus.focus === 'function') ? lastFocus : navToggle;
          target.focus();
        }
      };
      if (prefersReduced()) { finish(); }
      else { closeTimer = window.setTimeout(finish, 290); }
    };

    navToggle.addEventListener('click', openNav);
    navClose.addEventListener('click', function () { closeNav(true); });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeNav(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (!navOpen) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        closeNav(true);
        return;
      }
      if (e.key === 'Tab') {
        var items = focusableInNav();
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    });

    window.addEventListener('resize', function () {
      if (navOpen && window.innerWidth > 1039) closeNav(false);
    });
  }

  /* ------------------------------------------------------------------
     5. Scrollspy for primary nav
     ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var linkFor = {};
    var spySections = [];
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (section) { linkFor[id] = link; spySections.push(section); }
    });

    if (spySections.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          var active = linkFor[entry.target.id];
          if (active) active.setAttribute('aria-current', 'location');
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      spySections.forEach(function (s) { spy.observe(s); });
    }
  }
})();
