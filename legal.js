// Terms and privacy pages: written in English and Polish only.
(function () {
var site = window.ClawSite;
var all = site.languages;
site.languages = [all[0], all[1]];
if (site.lang !== 'pl') site.lang = 'en';
function render() {
  document.documentElement.lang = site.lang;
  var articles = document.querySelectorAll('article[lang]');
  for (var i = 0; i < articles.length; i++) articles[i].hidden = articles[i].getAttribute('lang') !== site.lang;
  var title = document.querySelector('article[lang="' + site.lang + '"] h1');
  if (title) document.title = title.textContent + ' · Claw 2';
  var buttons = document.querySelectorAll('.lang button');
  for (i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-lang') === site.lang));
}
site.onLanguage(render);
render();
})();
