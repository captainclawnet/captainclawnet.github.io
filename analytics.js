// Site statistics: explicit events only, sent to the same PostHog project as the game.
// Load it right after site.js. Nothing here may break or delay the page.
// It shares the browser game's anonymous ID and its Analytics switch (same origin), so a
// visit can be followed from the homepage into the game. Page views are not sent as
// "$pageview", because the game's dashboards count that event as opening the game.
(function () {
'use strict';
var site = window.ClawSite;
// Public project token, the same one that is in the published game page. Never put a personal API key here.
var TOKEN = 'phc_u9Z37RpbZc5hg35L3NUHMFg9ZhGocaAm2YrExaTPjC7h';
var HOST = 'https://eu.i.posthog.com', ASSETS = 'https://eu-assets.i.posthog.com';
var OPT_OUT = 'claw.analytics.opt_out';
var sdk = null, loading = false, failed = false, queue = [];

function safe(fn) {
  return function () { try { return fn.apply(this, arguments); } catch (e) {} };
}
function blocked() {
  return location.hostname !== 'captainclawnet.github.io' || !!navigator.globalPrivacyControl || navigator.doNotTrack === '1';
}
function optedOut() {
  try { return localStorage.getItem(OPT_OUT) === '1'; } catch (e) { return false; }
}
function active() { return !failed && !blocked() && !optedOut(); }
// Drops the query and the fragment.
function cleanURL(value) { return String(value).split(/[?#]/)[0]; }
function pageName() {
  var file = location.pathname.split('/').pop().replace(/\.html$/, '');
  return !file || file === 'index' ? 'home' : file;
}

function load() {
  if (sdk || loading || !active()) return;
  loading = true;
  var script = document.createElement('script');
  script.async = true;
  script.src = ASSETS + '/static/array.js';
  script.onerror = function () { failed = true; queue = []; };
  script.onload = safe(function () {
    window.posthog.init(TOKEN, {
      api_host: HOST,
      autocapture: false, capture_pageview: false, capture_pageleave: false,
      disable_session_recording: true, disable_surveys: true,
      capture_heatmaps: false, capture_dead_clicks: false,
      capture_performance: false, capture_exceptions: false,
      advanced_disable_feature_flags: true,
      // Keep these in step with the game, which reads the same stored identity.
      person_profiles: 'identified_only', persistence: 'localStorage',
      save_campaign_params: false, save_referrer: false, ip: false,
      before_send: function (event) {
        if (!event || !active()) return null;
        var properties = event.properties || {};
        for (var key in properties) {
          // No referrer and no campaign tags: the privacy policy says we do not keep where visitors came from.
          if (/referr|utm_|^\$session_entry_(?!url$|host$|pathname$)/i.test(key)) delete properties[key];
          else if (/url/i.test(key) && typeof properties[key] === 'string') properties[key] = cleanURL(properties[key]);
        }
        return event;
      },
      loaded: safe(function (instance) {
        sdk = instance;
        // The stored switch decides, not an older choice remembered by the SDK.
        if (optedOut()) { queue = []; sdk.opt_out_capturing(); return; }
        sdk.clear_opt_in_out_capturing();
        var waiting = queue;
        queue = [];
        for (var i = 0; i < waiting.length; i++) sdk.capture(waiting[i][0], waiting[i][1], waiting[i][2]);
      })
    });
  });
  document.head.appendChild(script);
}

site.track = safe(function (name, properties) {
  if (!active()) return;
  var data = {
    site_page: pageName(), site_language: site.lang, visitor_os: site.detectOS() || 'unknown',
    is_test: /[?&]analytics_test=1(&|$)/.test(location.search)
  };
  for (var key in properties || {}) data[key] = properties[key];
  // Clicks often leave the page at once, so do not wait for a batch.
  var options = {send_instantly: true, transport: 'sendBeacon', timestamp: new Date()};
  if (sdk) sdk.capture(name, data, options);
  else if (queue.length < 50) queue.push([name, data, options]);
  load();
});

// The switch on the privacy page. canEnable is false where statistics never run
// (Do Not Track, Global Privacy Control, previews).
site.analytics = {
  canEnable: function () { return !blocked(); },
  enabled: function () { return !blocked() && !optedOut(); },
  setEnabled: safe(function (enabled) {
    localStorage.setItem(OPT_OUT, enabled ? '0' : '1');
    if (enabled) { if (sdk) sdk.clear_opt_in_out_capturing(); else load(); }
    else { queue = []; if (sdk) sdk.opt_out_capturing(); }
  })
};

// Every link: what it is, not the visitor's text or position.
function linkName(link) {
  var href = link.getAttribute('href') || '', os = link.getAttribute('data-os');
  if (link.id === 'get') return null; // The download page reports its button itself.
  if (os) return 'platform_' + os;
  if (href === '/Claw2/') return 'play';
  if (href === './') return 'home';
  if (/^(terms|privacy)\.html$/.test(href)) return href.replace('.html', '');
  if (/^https?:/.test(href)) return 'external';
  return 'other';
}
function onClick(event) {
  // Left click, or middle click to open a new tab.
  if (event.type === 'auxclick' && event.button !== 1) return;
  var node = event.target;
  while (node && node.nodeName !== 'A') node = node.parentNode;
  if (!node || !node.getAttribute) return;
  var name = linkName(node);
  if (!name) return;
  var properties = {link: name, new_tab: event.type === 'auxclick' || !!(event.ctrlKey || event.metaKey || event.shiftKey)};
  if (name === 'external') properties.link_target = cleanURL(node.href);
  site.track('site_link_clicked', properties);
}
document.addEventListener('click', safe(onClick), true);
document.addEventListener('auxclick', safe(onClick), true);

site.track('site_page_viewed', {download_os: pageName() === 'download' ? (/[?&]os=(\w{1,10})/.exec(location.search) || [])[1] : undefined});
})();
