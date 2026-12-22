// Shared by index.html and download.html: language, platform detection and the
// latest release from the GitHub API. Written for old browsers (no build step).
(function () {
'use strict';
var repo = 'captainclawnet/Claw2';
var site = window.ClawSite = {
  repo: repo,
  latestURL: function (name) { return 'https://github.com/' + repo + '/releases/latest/download/' + name; },
  altstoreSource: 'https://raw.githubusercontent.com/' + repo + '/main/altstore.json',
  text: {en: {}, pl: {}, de: {}, es: {}, br: {}, ru: {}, jp: {}},
  lang: 'en'
};
// The game's own language codes; flags come from its language select.
site.languages = [
  {code: 'en', tag: 'en', name: 'English'}, {code: 'pl', tag: 'pl', name: 'Polski'},
  {code: 'de', tag: 'de', name: 'Deutsch'}, {code: 'es', tag: 'es', name: 'Español'},
  {code: 'br', tag: 'pt-BR', name: 'Português (Brasil)'}, {code: 'ru', tag: 'ru', name: 'Русский'},
  {code: 'jp', tag: 'ja', name: '日本語'}
];
function known(code) {
  for (var i = 0; i < site.languages.length; i++) if (site.languages[i].code === code) return site.languages[i];
  return null;
}
function fromBrowser() {
  var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
  for (var i = 0; i < list.length; i++) {
    var tag = String(list[i]).toLowerCase(), base = tag.split('-')[0];
    var code = base === 'pt' ? 'br' : base === 'ja' ? 'jp' : base;
    if (known(code)) return code;
  }
  return 'en';
}
var stored = null;
try { stored = localStorage.getItem('claw-home-lang'); } catch (e) {}
site.lang = known(stored) ? stored : fromBrowser();

// Typography: no line may end with a word of one or two letters ("w", "i", "on", "na")
// or start with an ellipsis or dash that follows a space, and numbers stay with
// the next word.
var NBSP = '\u00a0';
function tidy(value) {
  if (typeof value === 'string') {
    var previous;
    do {
      previous = value;
      value = value.replace(/(^|[\s(„«"…])([A-Za-zÀ-žА-яЁё]{1,2}) /g, '$1$2' + NBSP);
    } while (value !== previous);
    return value
      .replace(/ (…|–|—)/g, NBSP + '$1')
      .replace(/(\d) (?=\S)/g, '$1' + NBSP);
  }
  if (value instanceof Array) return value.map(tidy);
  if (value && typeof value === 'object') {
    var copy = {};
    for (var key in value) copy[key] = tidy(value[key]);
    return copy;
  }
  return value;
}
// Labels shared by every page (footer links), used when a page does not set its own.
site.common = {
  en: {terms: 'Terms of Service', privacy: 'Privacy Policy',
      disclaimer: 'Claw 2 is an unofficial fan project. Captain Claw was created by Monolith Productions in 1997.',
      flags: 'Flag icons by Magnific from flaticon.com'},
  pl: {terms: 'Regulamin', privacy: 'Polityka prywatności',
      disclaimer: 'Claw 2 to nieoficjalny projekt fanowski. Captain Claw został stworzony przez Monolith Productions w 1997 roku.',
      flags: 'Ikony flag: Magnific, flaticon.com'},
  de: {terms: 'Nutzungsbedingungen', privacy: 'Datenschutzerklärung',
      disclaimer: 'Claw 2 ist ein inoffizielles Fanprojekt. Captain Claw wurde 1997 von Monolith Productions entwickelt.',
      flags: 'Flaggensymbole von Magnific, flaticon.com'},
  es: {terms: 'Términos del servicio', privacy: 'Política de privacidad',
      disclaimer: 'Claw 2 es un proyecto no oficial hecho por fans. Captain Claw fue creado por Monolith Productions en 1997.',
      flags: 'Iconos de banderas de Magnific, flaticon.com'},
  br: {terms: 'Termos de serviço', privacy: 'Política de privacidade',
      disclaimer: 'Claw 2 é um projeto não oficial feito por fãs. Captain Claw foi criado pela Monolith Productions em 1997.',
      flags: 'Ícones de bandeiras de Magnific, flaticon.com'},
  ru: {terms: 'Условия использования', privacy: 'Политика конфиденциальности',
      disclaimer: 'Claw 2 — неофициальный фанатский проект. Captain Claw создан Monolith Productions в 1997 году.',
      flags: 'Иконки флагов: Magnific, flaticon.com'},
  jp: {terms: '利用規約', privacy: 'プライバシーポリシー',
      disclaimer: 'Claw 2 は非公式のファンプロジェクトです。Captain Claw は1997年にMonolith Productionsが制作しました。',
      flags: '国旗アイコン: Magnific, flaticon.com'}
};
site.t = function (key) {
  var value = site.text[site.lang][key];
  if (value === undefined) value = site.common[site.lang][key];
  if (value === undefined) value = site.text.en[key];
  if (value === undefined) value = site.common.en[key];
  return tidy(value);
};
site.applyText = function () {
  document.documentElement.lang = known(site.lang).tag;
  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) nodes[i].textContent = site.t(nodes[i].getAttribute('data-i18n'));
  var alts = document.querySelectorAll('[data-i18n-alt]');
  for (i = 0; i < alts.length; i++) alts[i].alt = site.t(alts[i].getAttribute('data-i18n-alt'));
  var buttons = document.querySelectorAll('.lang button');
  for (i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-lang') === site.lang));
};
function buildSwitcher() {
  var box = document.querySelector('.lang');
  if (!box || box.childNodes.length) return;
  for (var i = 0; i < site.languages.length; i++) {
    var language = site.languages[i], button = document.createElement('button'), flag = document.createElement('img');
    button.type = 'button';
    button.setAttribute('data-lang', language.code);
    button.setAttribute('lang', language.tag);
    button.title = language.name;
    button.setAttribute('aria-label', language.name);
    flag.src = 'flags/' + language.code + '.png';
    flag.width = flag.height = 64;
    flag.alt = '';
    button.appendChild(flag);
    box.appendChild(button);
  }
}
site.onLanguage = function (render) {
  buildSwitcher();
  var buttons = document.querySelectorAll('.lang button');
  for (var i = 0; i < buttons.length; i++) buttons[i].addEventListener('click', function () {
    var previous = site.lang;
    site.lang = this.getAttribute('data-lang');
    if (site.track && site.lang !== previous) site.track('site_language_changed', {from_language: previous, to_language: site.lang});
    try { localStorage.setItem('claw-home-lang', site.lang); } catch (e) {}
    render();
  });
};

site.detectOS = function () {
  var ua = navigator.userAgent || '';
  var platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  if (/iPhone|iPad|iPod/.test(ua) || (/Mac/.test(platform) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (/Win/i.test(platform) || /Windows/.test(ua)) return 'windows';
  if (/Mac/i.test(platform)) return 'macos';
  if (/Linux|X11|CrOS/i.test(platform + ua)) return 'linux';
  return null;
};
site.isMobile = function () {
  var os = site.detectOS();
  return os === 'ios' || os === 'android';
};

// Resolves {state: 'ready'|'none'|'error', release}. 'none' means no release yet.
site.loadRelease = function (callback) {
  var cacheKey = 'claw-home-release';
  try {
    var cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
    if (cached && cached.result && Date.now() - cached.time < 10 * 60 * 1000) return callback(cached.result);
  } catch (e) {}
  if (!window.fetch) return callback({state: 'error', release: null});
  fetch('https://api.github.com/repos/' + repo + '/releases/latest', {headers: {Accept: 'application/vnd.github+json'}})
    .then(function (response) {
      if (response.status === 404) return {state: 'none', release: null};
      if (!response.ok) throw new Error('GitHub API ' + response.status);
      return response.json().then(function (data) {
        return {state: 'ready', release: {tag_name: data.tag_name, published_at: data.published_at, html_url: data.html_url,
          assets: (data.assets || []).map(function (a) { return {name: a.name, size: a.size, url: a.browser_download_url}; })}};
      });
    })
    .then(function (result) {
      try { sessionStorage.setItem(cacheKey, JSON.stringify({time: Date.now(), result: result})); } catch (e) {}
      callback(result);
    })
    .catch(function () { callback({state: 'error', release: null}); });
};
site.findAsset = function (release, name) {
  if (!release) return null;
  for (var i = 0; i < release.assets.length; i++) if (release.assets[i].name === name) return release.assets[i];
  return null;
};
site.formatSize = function (bytes) {
  return bytes >= 1048576 ? (bytes / 1048576).toFixed(bytes >= 104857600 ? 0 : 1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
};
site.formatDate = function (iso) {
  var date = new Date(iso);
  if (isNaN(date)) return '';
  try { return date.toLocaleDateString(site.lang, {year: 'numeric', month: 'long', day: 'numeric'}); }
  catch (e) { return date.toDateString(); }
};
})();
