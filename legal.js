// Terms and privacy pages: one <article> per language; CSS shows the one named by <html data-lang>.
(function () {
var site = window.ClawSite;
function render() {
  site.applyText();
  document.documentElement.setAttribute('data-lang', site.lang);
  var title = document.querySelector('article[data-lang="' + site.lang + '"] h1');
  if (title) document.title = title.textContent + ' · Claw 2';
}
// Privacy page: turns statistics off and on for this browser (site and browser game).
function renderSwitches() {
  var boxes = document.querySelectorAll('.analytics-switch'), analytics = site.analytics;
  if (!analytics) return;
  var enabled = analytics.enabled(), possible = analytics.canEnable();
  for (var i = 0; i < boxes.length; i++) {
    var button = boxes[i].querySelector('button');
    boxes[i].querySelector('span').textContent = boxes[i].getAttribute(!possible ? 'data-blocked' : enabled ? 'data-on' : 'data-off');
    button.textContent = boxes[i].getAttribute(enabled ? 'data-turn-off' : 'data-turn-on');
    button.hidden = !possible;
    button.onclick = function () { analytics.setEnabled(!analytics.enabled()); renderSwitches(); };
    boxes[i].hidden = false;
  }
}
renderSwitches();
site.onLanguage(render);
render();
})();
