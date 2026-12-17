// Terms and privacy pages: one <article> per language; CSS shows the one named by <html data-lang>.
(function () {
var site = window.ClawSite;
function render() {
  site.applyText();
  document.documentElement.setAttribute('data-lang', site.lang);
  var title = document.querySelector('article[data-lang="' + site.lang + '"] h1');
  if (title) document.title = title.textContent + ' · Claw 2';
}
site.onLanguage(render);
render();
})();
