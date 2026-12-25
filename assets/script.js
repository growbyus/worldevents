/* World Events: ad group landing pages (shared script, v1 and v2) */
(function () {
  'use strict';

  var EMAIL = 'sales@worldevents.ae';
  var body = document.body;
  var page = body.getAttribute('data-page') || '';
  var variant = body.getAttribute('data-variant') || 'v1';

  /* Tracking: every WhatsApp, call and email action is pushed to the GTM dataLayer as
     { event: 'lead_click', lead_type, lead_location, lead_page, lead_variant } */
  window.dataLayer = window.dataLayer || [];

  function track(type, location) {
    window.dataLayer.push({
      event: 'lead_click',
      lead_type: type,
      lead_location: location || 'page',
      lead_page: page,
      lead_variant: variant
    });
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var el = target && target.closest ? target.closest('[data-track]') : null;
    if (el) track(el.getAttribute('data-track'), el.getAttribute('data-location'));
  });

  /* Quote form: turns the answers into a WhatsApp message (or an email).
     Each field carries data-label (and optionally data-suffix); the form carries
     data-greeting (first line of the message) and data-subject (email subject). */
  var form = document.getElementById('quote-form');

  if (form) {
    var match = (form.getAttribute('action') || '').match(/wa\.me\/(\d+)/);
    var number = match ? match[1] : '971558453100';
    var greeting = form.getAttribute('data-greeting') || '';
    var subject = form.getAttribute('data-subject') || 'Quote request';
    var emailLink = document.getElementById('quote-email');

    var buildMessage = function () {
      var lines = [greeting];
      var fields = form.querySelectorAll('[data-label]');
      for (var i = 0; i < fields.length; i++) {
        var field = fields[i];
        var value = (field.value || '').trim();
        if (!value || value === 'Not sure yet') continue;
        var suffix = field.getAttribute('data-suffix');
        lines.push(field.getAttribute('data-label') + ': ' + value + (suffix ? ' ' + suffix : ''));
      }
      return lines.join('\n');
    };

    var updateEmailLink = function () {
      if (!emailLink) return;
      emailLink.href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(buildMessage());
    };

    form.addEventListener('input', updateEmailLink);
    form.addEventListener('change', updateEmailLink);
    updateEmailLink();

    // Runs only after the browser's own check of the required fields passes
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(buildMessage());
      track('whatsapp', 'form');
      var win = window.open(url, '_blank');
      if (win) {
        win.opener = null;
      } else {
        window.location.href = url; // pop-up blocked: open WhatsApp in this tab
      }
    });
  }

  /* WhatsApp chat widget (tablet and desktop; phones use the bottom bar) */
  var widget = document.querySelector('.wa-widget');
  var widgetShown = function () {};

  if (widget) {
    var fab = widget.querySelector('.wa-fab');
    var panel = widget.querySelector('.wa-panel');
    var closeBtn = widget.querySelector('.wa-close');
    var teaser = widget.querySelector('.wa-teaser');
    var teaserClose = widget.querySelector('.wa-teaser-close');
    var teaserTimer = null;

    var remember = function (key, value) {
      try {
        if (value === undefined) return window.sessionStorage.getItem(key);
        window.sessionStorage.setItem(key, value);
      } catch (e) { /* storage blocked: the teaser may show again, nothing else changes */ }
      return null;
    };

    var hideTeaser = function () {
      if (teaser) teaser.hidden = true;
      remember('we_teaser_seen', '1');
    };

    var setOpen = function (open) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.classList.toggle('wa-open', open);
      if (open) {
        hideTeaser();
        window.dataLayer.push({ event: 'chat_widget_open', lead_page: page, lead_variant: variant });
      }
    };

    fab.addEventListener('click', function () { setOpen(panel.hidden); });
    closeBtn.addEventListener('click', function () { setOpen(false); fab.focus(); });
    panel.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('a')) setOpen(false);
    });
    if (teaser) {
      teaser.addEventListener('click', function () { setOpen(true); });
      teaserClose.addEventListener('click', function (event) { event.stopPropagation(); hideTeaser(); });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !panel.hidden) { setOpen(false); fab.focus(); }
    });

    // A one-time nudge per visit, a few seconds after the button first appears
    widgetShown = function () {
      if (!teaser || teaserTimer || remember('we_teaser_seen')) return;
      teaserTimer = window.setTimeout(function () {
        var desktop = window.matchMedia && window.matchMedia('(min-width: 761px)').matches;
        if (desktop && body.classList.contains('show-sticky') && panel.hidden) {
          teaser.hidden = false;
          remember('we_teaser_seen', '1');
          window.setTimeout(function () { teaser.hidden = true; }, 9000);
        } else {
          teaserTimer = null;
        }
      }, 3000);
    };
  }

  /* The floating contact options (bottom bar on phones, chat widget on larger screens) appear
     only once the hero's own buttons have scrolled away, and step aside while the quote form
     or the closing call to action is on screen, so two WhatsApp buttons are never in view at once. */
  if ('IntersectionObserver' in window) {
    var watched = [document.querySelector('.hero .btn-row'), document.getElementById('quote'), document.querySelector('.cta-band')]
      .filter(function (el) { return !!el; });
    var inView = [];
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var i = inView.indexOf(entry.target);
        if (entry.isIntersecting && i < 0) inView.push(entry.target);
        if (!entry.isIntersecting && i > -1) inView.splice(i, 1);
      });
      var show = inView.length === 0;
      body.classList.toggle('show-sticky', show);
      if (show) widgetShown();
    });
    watched.forEach(function (el) { observer.observe(el); });
  }

  /* Phones: hide the bottom contact bar while someone is typing, so it never covers a field */
  var isField = function (el) {
    return el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
  };
  document.addEventListener('focusin', function (event) {
    if (isField(event.target)) body.classList.add('is-typing');
  });
  document.addEventListener('focusout', function (event) {
    if (isField(event.target)) body.classList.remove('is-typing');
  });

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
