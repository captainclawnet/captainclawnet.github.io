// Terms and privacy pages: one <article> per language, shown for the chosen one.
(function () {
var site = window.ClawSite;
function render() {
  site.applyText();
  var articles = document.querySelectorAll('article[data-lang]');
  for (var i = 0; i < articles.length; i++) articles[i].hidden = articles[i].getAttribute('data-lang') !== site.lang;
  var title = document.querySelector('article[data-lang="' + site.lang + '"] h1');
  if (title) document.title = title.textContent + ' · Claw 2';
}
site.onLanguage(render);
render();
})();
