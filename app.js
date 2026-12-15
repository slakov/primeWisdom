'use strict';

const icons = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M5 18 18 5M6 5h12v12"/>',
  external: '<path d="M13 4h7v7m0-7L10 14m-1-8H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  chevron: '<path d="m8 5 7 7-7 7"/>',
  book: '<path d="M3 5.5c4.3-.9 6.3 0 9 2 2.7-2 4.7-2.9 9-2v13c-4.3-.9-6.3 0-9 2-2.7-2-4.7-2.9-9-2zm9 2v13"/>',
  layers: '<ellipse cx="9" cy="12" rx="6" ry="7.5"/><ellipse cx="15" cy="12" rx="6" ry="7.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  sun: '<circle cx="12" cy="12" r="3.3"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5M4.2 4.2l3.5 3.5m8.6 8.6 3.5 3.5m0-15.6-3.5 3.5m-8.6 8.6-3.5 3.5"/>',
  life: '<path d="M5 19c4-5 8-7 13-12M6 16C3 9 9 5 20 4c0 10-5 15-12 13"/>',
  cosmos: '<circle cx="12" cy="12" r="6.5"/><ellipse cx="12" cy="12" rx="11" ry="3.5" transform="rotate(-32 12 12)"/>'
};
function icon(name, size = 18) {
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function external(url, label) {
  return `<a class="text-link ext" href="${esc(url)}">${esc(label)} ${icon('external', 14)}</a>`;
}

const main = document.querySelector('#main');
const total = window.ATLAS.sources.length;
const majority = Math.floor(total / 2) + 1;
const storageKey = 'primeWisdom.language';
const validLanguage = code => ['ru', 'en'].includes(code);
const tr = (ru, en) => language === 'ru' ? ru : en;
const bySource = id => sources.find(s => s.id === id);
const cited = (t, id) => t.evidence.some(e => e.source === id);
const count = t => new Set(t.evidence.map(e => e.source)).size;
const question = t => t.kind === 'question';
const categoryName = cat => cat === 'life' ? tr('Как жить', 'How to live') : tr('Космология', 'Cosmology');
const brand = () => tr('Первоистоки', 'Prime Wisdom');
const homeTitle = () => tr('Атлас древней мудрости', 'An atlas of ancient wisdom');
const sections = () => ({
  home: tr('Обзор','Home'),
  sources: tr('Источники','Sources'),
  themes: tr('Пересечения','Comparisons'),
  about: tr('О проекте','About')
});
const now = new Date();
let dailyIndex = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
let language, sources, themes, previousPath, nextFocus;

function chooseLanguage() {
  const explicit = new URLSearchParams(location.search).get('lang');
  if (validLanguage(explicit)) return explicit;
  try {
    const saved = localStorage.getItem(storageKey);
    if (validLanguage(saved)) return saved;
  } catch { /* Local storage is optional. */ }
  return 'ru';
}

function localize(code) {
  language = code;
  document.documentElement.lang = code;
  sources = window.ATLAS.sources.map(s => ({
    id: s.id, ...s[code], passages: s.passages.map(p => ({id: p.id, ...p[code]}))
  }));
  themes = window.ATLAS.themes.map(t => ({...t, ...t[code]}))
    .sort((a,b) => Number(question(a)) - Number(question(b)) || count(b) - count(a));
  document.querySelectorAll('.brand span').forEach(el => { el.textContent = brand(); });
  document.querySelectorAll('[data-language]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.language === code)));
  const menu = document.querySelector('.main-nav');
  menu.setAttribute('aria-label', tr('Основное меню','Main menu'));
  menu.innerHTML = Object.entries(sections()).map(([key,label]) =>
    `<a href="#/${key === 'home' ? '' : key}" data-nav="${key}">${label}</a>`).join('');
  document.querySelector('#footer-about').textContent = sections().about;
  document.querySelector('.skip').textContent = tr('К содержанию','Skip to content');
  document.querySelector('meta[name=description]').content = tr(
    'Восемь древних источников о повседневной жизни и начале мира. Сравните фрагменты и прочтите переводы.',
    'Explore eight ancient texts on everyday life and the origins of the world. Compare passages and read the translations.');
}

function crumbs(...items) {
  return `<nav class="crumbs" aria-label="${tr('Навигация по разделам','Breadcrumb')}"><a href="#/">${sections().home}</a>${items.map(([label, href]) =>
    `<span aria-hidden="true">/</span>${href ? `<a href="${esc(href)}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;
}
function link(url, label, cls = 'text-link') {
  return `<a class="${cls}" href="${esc(url)}">${esc(label)} ${icon('arrow',16)}</a>`;
}
function art(source, eager = false) {
  return `<div class="art-panel art-${source.id}"><img width="600" height="400" loading="${eager ? 'eager' : 'lazy'}" src="assets/${source.id === 'dao' ? 'china' : source.id}.webp" alt=""></div>`;
}
function region(s) {
  return `<span class="region"><i class="swatch ${s.id}"></i>${esc(s.region)}</span>`;
}
function sourceCard(s) {
  return `<a class="source-card" href="#/sources/${s.id}">${art(s)}
    <div class="card-copy">${region(s)}
      <div class="card-title"><h3>${esc(s.name)}</h3>${icon('diagonal')}</div>
      <p>${esc(s.blurb)}</p>
    </div></a>`;
}
function fraction(t) {
  const dots = sources.map(s => `<i title="${esc(s.name)}" class="${cited(t,s.id) ? s.id : 'empty'}"></i>`).join('');
  const n = count(t);
  return `<span class="fraction"><span aria-hidden="true" class="beads">${dots}</span>${tr(`${n} из ${total}`, `${n} of ${total}`)}</span>`;
}
function witnesses(t) {
  return sources.filter(s => cited(t, s.id)).map(s => esc(s.name)).join(' · ');
}
function advice(t) {
  return `<a class="advice-card" href="#/themes/${t.id}">
    ${fraction(t)}<h3>${esc(t.title)}</h3><p>${esc(t.summary)}</p>
    <div class="advice-sources"><span>${witnesses(t)}</span>${icon('arrow')}</div></a>`;
}
function sectionHead(symbol, heading, href, label) {
  return `<div class="section-head"><div class="section-name"><span class="section-icon">${icon(symbol,21)}</span>
    <h2>${heading}</h2></div>${link(href,label,'section-link')}</div>`;
}
function daily() {
  const tips = themes.filter(t => t.category === 'life');
  const t = tips[dailyIndex % tips.length];
  return `<div class="eyebrow">${icon('sun')} ${tr('Практика дня от редакции', 'A daily practice from the editors')}</div>
    <p>${esc(t.tip)}</p>${link('#/themes/' + t.id, t.title)}`;
}
function home() {
  const life = themes.filter(t => t.category === 'life' && !question(t) && count(t) >= majority);
  const passageCount = sources.reduce((n, s) => n + s.passages.length, 0);
  const majorityUrl = '#/themes?topic=life&level=majority';
  return `<section class="hero"><div class="shell hero-grid">
    <div class="hero-copy">
      <div class="kicker">${icon('layers',20)} ${tr(`${total} источников`, `${total} sources`)} <span class="kicker-divider">·</span> ${tr(`${themes.length} тем`, `${themes.length} themes`)}</div>
      <h1>${tr('Атлас древней<br><em>мудрости</em>', 'An atlas of<br><em>ancient wisdom</em>')}</h1>
      <p>${tr('Что говорили о честности, гневе и щедрости от Шумера до Китая? Сравните советы и откройте сами тексты в переводе.', 'What did people from Sumer to China say about honesty, anger and generosity? Compare their advice and read the passages behind it.')}</p>
      <div class="hero-actions">${link(majorityUrl, tr('Общие советы','Shared wisdom'), 'button primary')}
        <a class="button subtle" href="#/themes?topic=cosmos">${icon('cosmos')} ${categoryName('cosmos')}</a>
      </div>
    </div>
    <figure class="hero-figure"><div class="draft-grid"></div><img class="hero-art" src="assets/hero.webp" alt="" width="1200" height="800" fetchpriority="high"></figure>
  </div></section>
  <section class="themes-home"><div class="shell">
    ${sectionHead('layers',tr('В чём сходится большинство','Where most texts agree'), majorityUrl, tr(`Все советы (${life.length})`,`See all ${life.length}`))}
    <p class="section-lead">${tr(`Эти советы встречаются как минимум в ${majority} из ${total} источников. Откройте тему, чтобы увидеть сходства и различия.`, `Each idea appears in at least ${majority} of ${total} sources. Explore how the accounts differ.`)}</p>
    <div class="advice-grid">${life.slice(0,3).map(advice).join('')}</div>
    <div class="daily"><div id="practice" aria-live="polite" aria-atomic="true">${daily()}</div>
      <button class="button subtle" id="another">${tr('Другой совет','Another idea')} ${icon('arrow',16)}</button></div>
  </div></section>
  <section class="shell home-section">
    ${sectionHead('book',tr('Библиотека','The library'),'#/sources',tr('Поиск по текстам','Search passages'))}
    <p class="section-lead">${tr(`Фрагментов в подборке — ${passageCount}. У каждого есть ссылка на перевод.`, `Explore ${passageCount} passages, each linked to a translation.`)}</p>
    <div class="source-grid">${sources.map(sourceCard).join('')}</div>
  </section>`;
}

function intro(title, text, label = '') {
  return `<div class="page-intro">${label ? `<span class="eyebrow">${esc(label)}</span>` : ''}<h1>${esc(title)}</h1><p>${esc(text)}</p></div>`;
}
function noResults(reset) {
  return `<div class="empty-state"><h3>${tr('Совпадений нет','No matches found')}</h3>
    <p>${tr('Попробуйте другой запрос или измените фильтры.', 'Try a different search or change your filters.')}</p>${reset}</div>`;
}
function library(q) {
  const title = sections().sources;
  return crumbs([title]) + intro(title,tr(
    'Выберите текст или найдите фрагмент по слову, теме или номеру стиха. Поиск работает на обоих языках.',
    'Choose a text, or search the selected passages by keyword, theme or verse number in either language.')) +
    `<div class="search-line"><label class="search">${icon('search')}
    <input id="source-query" type="search" value="${esc(q)}" aria-label="${tr('Поиск по текстам','Search sources')}" placeholder="${tr('Например, гнев или Гесиод', 'Try anger or Hesiod')}"></label>
    <span id="results-count" role="status"></span></div><div id="library-results"></div>`;
}
// Index both editions together so translated results survive a language change.
const tokens = text => text.toLowerCase().replace(/ё/g,'е').match(/[\p{L}]+|\d+/gu) || [];
const topicKeywords = {
  generosity: 'generosity generous giving kindness щедрость щедрый помощь',
  truth: 'truth trust honesty honest lies правда честность доверие ложь',
  parents: 'family parents mother father семья родители мать отец',
  enmity: 'kindness enemies hostility доброта вражда враг',
  quarrels: 'quarrel conflict dispute ссора спор конфликт',
  fieldwork: 'work farming harvest труд урожай земледелие',
  property: 'property theft stealing собственность кража воровство',
  justice: 'justice fairness judgment суд справедливость тяжба',
  vulnerable: 'protection vulnerable weak защита слабый уязвимость',
  enough: 'restraint moderation contentment мера умеренность достаток',
  anger: 'anger angry rage гнев злость ярость',
  listening: 'listening advice слушать совет',
  deeds: 'deeds promises action дела обещание поступки',
  speech: 'speech words речь слова',
  hospitality: 'hospitality guest traveller гостеприимство гость путник',
  waters: 'water darkness вода тьма',
  origins: 'creation universe origins начало творение мир',
  'sky-earth': 'heaven earth sky небо земля',
  'sky-calendar': 'seasons stars calendar time сезоны звёзды календарь время'
};
const searchIndex = new Map();
function indexLibrary() {
  const values = (record, fields) => ['ru','en'].flatMap(lang => fields.map(key => record[lang][key]));
  for (const s of window.ATLAS.sources) {
    const name = values(s,['name','region','language']);
    searchIndex.set(s.id, tokens([...name,...values(s,['scope','blurb','description','edition'])].join(' ')));
    for (const p of s.passages) {
      const topics = window.ATLAS.themes
        .filter(t => t.evidence.some(e => e.source === s.id && e.passage === p.id))
        .flatMap(t => [...values(t,['title']),topicKeywords[t.id]]);
      searchIndex.set(s.id+'/'+p.id, tokens([...name,...values(p,['loc','text','quote']),...topics].join(' ')));
    }
  }
}
function searchSources(q) {
  if (!searchIndex.size) indexLibrary();
  const words = [...new Set(tokens(q))];
  const matches = key => !q.trim() || (words.length > 0 && words.every(word =>
    searchIndex.get(key).some(token => /^\d/.test(word) ? token === word : token.startsWith(word))));
  const hits = [];
  const cards = sources.filter(s => {
    const passages = s.passages.filter(p => matches(s.id+'/'+p.id));
    if (q.trim()) for (const p of passages) {
      const labels = themes.filter(t => t.evidence.some(e => e.source === s.id && e.passage === p.id));
      hits.push(`<a class="hit" href="#/sources/${s.id}/${p.id}">
        <span class="locus">${esc(s.name)} · ${esc(p.loc)}</span><p>${esc(p.text)}</p>
        ${labels.length ? `<span class="witnesses">${labels.map(t => esc(t.title)).join(' · ')}</span>` : ''}</a>`);
    }
    return passages.length || matches(s.id);
  });
  document.querySelector('#results-count').textContent = tr(`Источников — ${cards.length}`, `Sources · ${cards.length}`) +
    (q.trim() ? tr(` · Фрагментов — ${hits.length}`,` / Passages · ${hits.length}`) : '');
  document.querySelector('#library-results').innerHTML = !cards.length
    ? noResults(`<button class="text-link" id="clear-search">${tr('Очистить поиск','Clear search')}</button>`)
    : `<div class="source-grid">${cards.map(sourceCard).join('')}</div>` +
      (hits.length ? `<section class="hits"><h2>${tr('Найденные фрагменты','Matching passages')}</h2>${hits.join('')}</section>` : '');
}
function passageBody(p) {
  return `${p.quote ? `<blockquote>${esc(p.quote)}</blockquote>` : ''}
    <p><span class="inline-label">${tr('Пересказ','Paraphrase')} · </span>${esc(p.text)}</p>`;
}
function readLink(p) {
  return external(p.url, tr('Открыть перевод','Read the translation'));
}
function sourcePage(s, selected) {
  const entries = s.passages.map(p => {
    const comparisons = themes.filter(t => t.evidence.some(e => e.source === s.id && e.passage === p.id));
    return `<article class="passage${p === selected ? ' selected-passage' : ''}" id="passage-${p.id}" tabindex="-1">
      <h3><a href="#/sources/${s.id}/${p.id}">${esc(p.loc)}</a></h3>${passageBody(p)}
      <div class="passage-links">${readLink(p)} ${comparisons.map(t=>link('#/themes/'+t.id,t.title)).join('')}</div>
    </article>`;
  }).join('');
  return crumbs([sections().sources,'#/sources'],[s.name]) +
    `<div class="source-intro"><div>${region(s)}<h1>${esc(s.name)}</h1><p class="lede">${esc(s.description)}</p>
      <p class="source-spec">${esc(s.language)} <span>·</span> ${esc(s.scope)}</p></div>${art(s,true)}</div>
    <div class="reading-grid">
      <section><div class="reading-title"><h2>${tr('Избранные фрагменты','Selected passages')} (${s.passages.length})</h2></div>${entries}</section>
      <aside><div class="side-box"><h3>${tr('Издание и перевод','Edition and translation')}</h3><p>${esc(s.edition)}</p>
        <ul class="book-links">${s.books.map(b => `<li>${external(b.url,b.name)}</li>`).join('')}</ul></div>
        <div class="side-box"><h3>${sections().themes}</h3>
          <ul class="book-links">${themes.filter(t => cited(t,s.id)).map(t => `<li>${link('#/themes/'+t.id, t.title)}</li>`).join('')}</ul>
          ${link('#/themes?source='+s.id, tr('Сравнить с другим текстом','Compare with another text'),'button subtle')}</div>
      </aside>
    </div>`;
}

function readFilters(params) {
  const topic = params.get('topic'), level = params.get('level');
  const source = bySource(params.get('source'))?.id || '';
  const other = bySource(params.get('other'))?.id || '';
  return {
    topic: ['life','cosmos'].includes(topic) ? topic : 'all',
    level: ['majority','full','pair','3','question'].includes(level) ? level : 'all',
    source, other: other !== source ? other : ''
  };
}
function filterURL(filters) {
  const params = new URLSearchParams();
  for (const [k,v] of Object.entries(filters)) if (v && v !== 'all') params.set(k,v);
  return '#/themes' + (params.toString() ? '?' + params : '');
}
function filterMatch(t, {topic, level, source, other}) {
  if (topic !== 'all' && t.category !== topic) return false;
  if ((source && !cited(t,source)) || (other && !cited(t,other))) return false;
  if (level === 'all') return true;
  if (question(t)) return level === 'question';
  if (level === 'majority') return count(t) >= majority;
  if (level === 'full') return count(t) === total;
  if (level === 'pair') return count(t) === 2;
  return level === '3' && count(t) >= 3;
}
function selectFilter(key, label, options, filters) {
  return `<label class="level-select">${label}<select id="theme-${key}" data-filter="${key}">${options.map(([id,name]) =>
    `<option value="${id}"${filters[key] === id ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>`;
}
function themeRow(t, returnUrl) {
  const url = returnUrl.replace('#/themes', '#/themes/'+t.id);
  return `<a class="theme-row" href="${esc(url)}"><span class="topic-icon">${icon(t.category,24)}</span>
    <div class="theme-copy"><span class="eyebrow">${topicLabel(t)}</span>
      <h3>${esc(t.title)}</h3><p>${esc(t.summary)}</p>
      <span class="witnesses">${witnesses(t)}</span></div>${fraction(t)}${icon('arrow')}</a>`;
}
function topicLabel(t) {
  return question(t) ? tr('Общий вопрос','Shared question') :
    t.category === 'cosmos' ? tr('Общий образ','Shared image') : categoryName('life');
}
function comparisons(f) {
  const title = sections().themes;
  const levels = [
    ['all',tr('Все темы','All themes')],
    ['full',tr('Все источники','All sources')],
    ['majority',tr(`Большинство (от ${majority})`, `Majority (${majority}+)`)],
    ['3',tr('От трёх источников','At least three')],
    ['pair',tr('Два источника','Exactly two')],
    ['question',tr('Общий вопрос','Shared questions')]
  ];
  const books = except => [['',tr('Любой','Any source')], ...sources.filter(s => s.id !== except).map(s => [s.id,s.name])];
  const rows = themes.filter(t => filterMatch(t,f));
  const here = filterURL(f);
  const reset = link('#/themes',tr('Сбросить фильтры','Clear filters'));
  const tabs = ['all','life','cosmos'].map(topic => {
    const active = f.topic === topic;
    const target = {...f,topic};
    if (!themes.some(t=>filterMatch(t,target))) target.level = 'all';
    return `<a class="tab${active ? ' active' : ''}" ${active ? 'aria-current="page"' : ''} href="${esc(filterURL(target))}">${topic === 'all' ? tr('Все','All') : categoryName(topic)}</a>`;
  }).join('');
  return crumbs([title]) + intro(title,tr(
    'Выберите один или два текста, чтобы найти общие темы. Числа показывают, в скольких источниках есть свидетельства. Общий вопрос допускает разные ответы.',
    'Choose one or two texts to find shared themes. The counts include every source with a matching passage. A shared question can have different answers.')) +
    `<div class="filter-bar"><nav class="tabs" aria-label="${tr('Раздел','Topic')}">${tabs}</nav>
      ${selectFilter('level',tr('Охват','Coverage'),levels,f)}</div>
    <div class="pair-filters">
      ${selectFilter('source',tr('Источник','Source'),books(f.other),f)}
      ${selectFilter('other',tr('Сравнить с','Compare with'),books(f.source),f)}
    </div>
    <div class="result-bar"><span role="status">${tr(`Найдено тем — ${rows.length}`, `Themes · ${rows.length}`)}</span>${rows.length && here !== '#/themes' ? reset : ''}</div>
    <div class="theme-list">${rows.length ? rows.map(t=>themeRow(t,here)).join('') : noResults(reset)}</div>`;
}

function evidenceCard(e) {
  const s = bySource(e.source);
  const p = s.passages.find(p => p.id === e.passage);
  return `<article class="evidence">${region(s)}
    <h2><a href="#/sources/${s.id}">${esc(s.name)}</a></h2>
    <a class="locus" href="#/sources/${s.id}/${p.id}">${esc(p.loc)} ${icon('arrow',14)}</a>
    ${passageBody(p)}${e.note ? `<p class="note">${esc(e.note[language])}</p>` : ''}
    <div class="evidence-link">${readLink(p)}</div></article>`;
}
function themePage(t, filters) {
  const back = filterURL(filters);
  const absent = sources.filter(s => !cited(t, s.id));
  const related = t.related?.map(e => {
    const s = bySource(e.source);
    const p = s.passages.find(p => p.id === e.passage);
    return `<li>${link(`#/sources/${s.id}/${p.id}`,s.name+' · '+p.loc)}<p>${esc(e.note[language])}</p></li>`;
  }).join('');
  const chosen = [filters.source,filters.other].filter(Boolean);
  const weight = e => chosen.includes(e.source) ? chosen.indexOf(e.source) : 2;
  const ordered = [...t.evidence].sort((a,b) => weight(a) - weight(b));
  const prompt = t.category === 'life' ? tr('Попробуйте сегодня','Try this today') : tr('Вопрос для размышления','As you read');
  return crumbs([sections().themes,back],[t.title]) + intro(t.title,t.summary,topicLabel(t)) +
    `<section class="practice"><div class="eyebrow">${icon('sun')} ${prompt}</div><p>${esc(t.tip)}</p>
      <span>${tr('От редакции','An editorial suggestion')}</span></section>
    <div class="editor-note"><div>${fraction(t)} <strong>${question(t) ? tr('Один вопрос, разные ответы','One question, different answers') : tr('Что связывает фрагменты','What the passages share')}</strong></div>
      <p>${esc(t.detail)}</p></div>
    <div class="evidence-grid">${ordered.map(evidenceCard).join('')}</div>
    ${related ? `<section class="related-passages"><h2>${tr('Рядом с темой','A different emphasis')}</h2>
      <p>${tr('Эти фрагменты в подсчёт не входят.', 'These passages are outside the count.')}</p><ul>${related}</ul></section>` : ''}
    ${absent.length ? `<div class="missing-witnesses">${tr('В этих источниках мы пока не нашли прямой параллели. Это не означает несогласия.','We have yet to identify a close parallel in these sources. That leaves their position open.')}
      <ul>${absent.map(s => `<li><a href="#/sources/${s.id}">${esc(s.name)}</a></li>`).join('')}</ul></div>` : ''}
    <div class="more">${link(back,tr('К списку тем','Back to comparisons'))}${link('#/about',tr('Как мы сравниваем','How we compare'))}</div>`;
}
function about() {
  const title = sections().about;
  const parts = [
    [tr('Какие тексты здесь собраны','Which texts belong here'),
      tr('Гимны, законы, поэмы и надписи позволяют услышать разные голоса. В одном тексте отец наставляет сына, в другом сановник рассказывает, за что хотел бы остаться в памяти. В атлас входят сами древние произведения в переводе. Поздние комментарии не дают дополнительных свидетельств.',
        'A father advises his son. An official describes how he hopes to be remembered. Hymns, laws, poems and inscriptions give us different kinds of evidence. We read the ancient works in translation and keep later commentaries outside the comparison.')],
    [tr('Как читать числа','Reading the counts'),
      tr(`Каждый из ${total} источников учитывается в теме один раз. Первые четыре книги Торы считаются вместе. Ригведа и Дхаммапада представляют разные традиции Индии. Большинство начинается с ${majority} источников. Число показывает охват нашей подборки. Оно не доказывает ни истинности совета, ни того, что авторы пришли к нему независимо.`,
        `Each of the ${total} sources counts once per theme. The first four books of the Torah count together. The Rigveda and Dhammapada represent two traditions from India. A majority starts at ${majority} sources. The count describes this selection. It cannot establish that an idea is true or that the authors reached it independently.`)],
    [tr('Что считать совпадением','What counts as a parallel'),
      tr('Мы ищем общий смысл совета, поступка, который автор одобряет, или образа. Например, у Гесиода совет давать соседу связан с взаимностью. Мы показываем этот отрывок рядом с темой помощи нуждающемуся и исключаем из подсчёта. В космологии общий вопрос отмечен отдельно, даже если ответы расходятся.',
        'We look for a common recommendation, an action the author praises, or an image. Hesiod, for instance, ties giving to a neighbour to reciprocity. We show that passage alongside generosity and leave it out of the count. In cosmology we label shared questions separately, since the answers can differ.')],
    [tr('Как сверить текст','Checking a reading'),
      tr('В карточках указаны место и ссылка на перевод. Цитаты выделены отступом, пересказы подписаны. В разных изданиях возможны расхождения в чтении, именах и нумерации стихов. Сопоставления, вопросы и практические упражнения составлены редакцией. Переключатель языка сохраняет открытый фрагмент.',
        'Each passage has a reference and a link to a translation. Quotations are indented and paraphrases are labelled. Readings, names and verse numbers can differ across editions. The comparisons, questions and daily exercises are our own. Switch languages to see the same passage in the other edition.')]
  ];
  return crumbs([title]) + `<article class="prose">${intro(title,tr('Первоистоки — небольшой атлас древних текстов о том, как жить и как устроен мир.', 'Prime Wisdom is a small atlas of ancient texts about how to live and how the world works.'))}
    ${parts.map(([heading,p])=>`<h2>${heading}</h2><p>${p}</p>`).join('')}
    <h2>${sections().sources}</h2><ul class="corpus-about">${sources.map(s=>`<li><a href="#/sources/${s.id}">${esc(s.name)}</a> · ${esc(s.scope)}</li>`).join('')}</ul>
    <p class="art-credit">${tr('Иллюстрации созданы специально для атласа. Они условно передают облик предметов и рукописей.', 'The illustrations were created for this atlas. They are artistic impressions of objects and manuscripts.')}</p>
    ${link('#/themes',tr('Сравнить тексты','Compare texts'))}</article>`;
}

function route() {
  const [path, query] = (location.hash.slice(1) || '/').split('?');
  return {path, params: new URLSearchParams(query)};
}
function render(switching = false) {
  const {path, params} = route();
  const [,section,id,passageId] = path.split('/');
  const filters = readFilters(params);
  const menu = sections();
  let title = menu[section], nav = section, html, selected;
  if (path === '/') {
    title = homeTitle();
    nav = 'home';
    html = home();
  } else if (path === '/about') html = about();
  else if (path === '/sources') html = library(params.get('q') || '');
  else if (path === '/themes') html = comparisons(filters);
  else if (/^\/sources\/[\w-]+(\/[\w-]+)?$/.test(path)) {
    const s = bySource(id);
    selected = s?.passages.find(p => p.id === passageId);
    if (s && (!passageId || selected)) {
      title = selected ? selected.loc + ' · ' + s.name : s.name;
      html = sourcePage(s,selected);
    }
  } else if (/^\/themes\/[\w-]+$/.test(path)) {
    const t = themes.find(t=>t.id === id);
    if (t) { title = t.title; html = themePage(t,filters); }
  }
  if (!html) {
    title = tr('Страница не найдена','Page not found');
    nav = '';
    html = `<h1>${title}</h1>${link('#/',menu.home)}`;
  }
  main.innerHTML = nav === 'home' ? html : `<div class="shell inner-page">${html}</div>`;
  document.title = title + ' — ' + brand();
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.dataset.nav === nav) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const search = document.querySelector('#source-query');
  if (search) searchSources(search.value);
  const target = selected && document.getElementById('passage-'+selected.id);
  if (target) {
    target.focus({preventScroll:true});
    target.scrollIntoView();
  } else if (!switching && previousPath === path && path === '/themes') {
    document.querySelector(nextFocus || '.tab.active')?.focus({preventScroll:true});
  } else if (!switching) {
    if (previousPath) main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  previousPath = path;
  nextFocus = null;
}

document.querySelector('.languages').addEventListener('click', event => {
  const code = event.target.closest('button')?.dataset.language;
  if (!validLanguage(code)) return;
  const url = new URL(location.href);
  url.searchParams.set('lang',code);
  history.replaceState(null,'',url);
  try { localStorage.setItem(storageKey,code); } catch { /* The URL retains the preference. */ }
  localize(code);
  render(true);
});
document.querySelector('.skip').addEventListener('click',event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
function updateSearch(value) {
  const url = new URL(location.href);
  url.hash = '/sources' + (value ? '?' + new URLSearchParams({q:value}) : '');
  history.replaceState(null,'',url);
  searchSources(value);
}
main.addEventListener('input',event => {
  if (event.target.id === 'source-query') updateSearch(event.target.value);
});
main.addEventListener('click',event => {
  if (event.target.closest('#clear-search')) {
    const input = document.querySelector('#source-query');
    input.value = '';
    updateSearch('');
    input.focus();
  }
  if (event.target.closest('#another')) {
    dailyIndex++;
    document.querySelector('#practice').innerHTML = daily();
  }
});
main.addEventListener('change',event => {
  const key = event.target.dataset.filter;
  if (!key) return;
  const filters = readFilters(route().params);
  filters[key] = event.target.value;
  nextFocus = '#theme-' + key;
  location.hash = filterURL(filters);
});
window.addEventListener('hashchange', () => render());
localize(chooseLanguage());
render();
