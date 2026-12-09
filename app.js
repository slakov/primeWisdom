'use strict';

const { sources, themes } = window.WISDOM;
const main = document.querySelector('#main');
const sourceById = new Map(sources.map(source => [source.id, source]));
const themeById = new Map(themes.map(theme => [theme.id, theme]));
const total = sources.length;
const categories = { life: 'Как жить', cosmos: 'Космология' };
const art = { torah: 'torah', veda: 'veda', dao: 'china', egypt: 'egypt' };
const blurbs = {
  torah: 'Бытие, Исход, Левит и Числа',
  veda: 'Избранные гимны десятой мандалы',
  dao: 'Главы о пути и добродетели',
  egypt: 'Автобиография из гробницы в Саккаре'
};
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
function crumbs(items) {
  return `<nav class="crumbs" aria-label="Хлебные крошки"><a href="#/">Обзор</a>${items.map(([label, href]) => `<span aria-hidden="true">/</span>${href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;
}
function allLink(url, label) {
  return `<a class="section-link" href="${url}">${label} ${icon('arrow', 16)}</a>`;
}
function artPanel(source) {
  return `<div class="art-panel art-${source.id}"><img src="assets/${art[source.id]}.webp" width="600" height="320" alt=""></div>`;
}
function sourceCard(source) {
  return `<a class="source-card" href="#/sources/${source.id}">
    ${artPanel(source)}
    <div class="card-copy"><div class="region"><i class="swatch ${source.id}"></i>${esc(source.region)}</div>
    <div class="card-title"><h3>${esc(source.name)}</h3>${icon('diagonal', 16)}</div><p>${blurbs[source.id]}</p></div>
  </a>`;
}
function evidenceSources(theme) {
  return new Set(theme.evidence.map(item => item.source));
}
function fraction(theme) {
  const count = evidenceSources(theme).size;
  return `<span class="fraction"><span class="beads" aria-hidden="true">${sources.map(s => `<i class="${evidenceSources(theme).has(s.id) ? s.id : 'empty'}"></i>`).join('')}</span>${count} из ${total}</span>`;
}
function themeRow(theme) {
  return `<a class="theme-row" href="#/themes/${theme.id}">
    <span class="topic-icon">${icon(theme.category, 23)}</span><div class="theme-copy"><span class="eyebrow">${theme.kind === 'question' ? 'Общий вопрос' : categories[theme.category]}</span>
    <h3>${esc(theme.title)}</h3><p>${esc(theme.summary)}</p></div>${fraction(theme)}${icon('arrow', 19)}</a>`;
}
function homePage() {
  const firstCosmos = themes.find(t => t.kind === 'question') || themes.find(t => t.category === 'cosmos');
  const featured = [...themes.filter(t => t.category === 'life').slice(0, 2), firstCosmos].filter(Boolean);
  return `<section class="hero"><div class="shell hero-grid">
    <div class="hero-copy"><div class="kicker">${icon('sun', 18)} Сравнительная библиотека</div>
    <h1>Атлас древней<br><em>мудрости</em></h1>
    <p>Что древние тексты говорят о мире и о том, как жить? Сравните ответы четырёх традиций и прочитайте сами первоисточники.</p>
    <div class="hero-actions"><a class="button primary" href="#/themes">Сравнить тексты ${icon('arrow')}</a><a class="button subtle" href="#/sources">К источникам ${icon('down', 16)}</a></div></div>
    <figure class="hero-figure"><div class="draft-grid" aria-hidden="true"><i></i><i></i></div><img class="hero-art" src="assets/hero.webp" alt="Гравюрная иллюстрация раскрытой книги и свитка" fetchpriority="high"><figcaption><span></span>Свиток и кодекс</figcaption></figure>
  </div></section>
  <section class="shell home-section"><div class="section-head"><div class="section-name"><span class="section-icon">${icon('book', 19)}</span><h2>Библиотека источников</h2></div>${allLink('#/sources','Весь корпус')}</div>
  <div class="source-grid">${sources.map(sourceCard).join('')}</div></section>
  <section class="themes-home"><div class="shell"><div class="section-head"><div class="section-name"><span class="section-icon">${icon('layers', 19)}</span><h2>Пересечения</h2></div>${allLink('#/themes','Все темы')}</div>
  <p class="section-lead">Одна тема — несколько текстов. Откройте сопоставление, чтобы увидеть, в чём сходятся источники и где расходятся.</p>
  <div class="theme-list">${featured.map(themeRow).join('')}</div></div></section>`;
}
function sourcesPage() {
  return `<div class="shell inner-page">${crumbs([['Источники']])}
    <div class="page-intro"><div class="kicker">${icon('book')} Корпус текстов</div><h1>Источники</h1><p>Четыре традиции, русские переводы и фрагменты, по которым можно проверить каждое сопоставление.</p></div>
    <div class="search-line"><label class="search">${icon('search')}<input id="source-query" type="search" aria-label="Поиск по источникам и фрагментам" placeholder="Поиск по книге, традиции или фрагменту"></label><span id="results-count" role="status"></span></div>
    <div id="source-results" class="source-grid"></div></div>`;
}
function searchSources(query) {
  const normalize = value => String(value).toLocaleLowerCase('ru').replace(/ё/g, 'е');
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const hits = sources.filter(s => {
    const body = normalize([s.name, s.region, s.scope, s.description, s.edition, s.language,
      ...s.books.map(b => b.name), ...s.passages.map(p => [p.loc,p.text,p.quote || ''].join(' '))].join(' '));
    return words.every(w => body.includes(w));
  });
  document.querySelector('#results-count').textContent = `Найдено: ${hits.length} из ${total}`;
  document.querySelector('#source-results').innerHTML = hits.length ? hits.map(sourceCard).join('') :
    '<div class="empty-state"><h3>Источники не найдены</h3><p>Попробуйте название книги или другое слово из фрагмента.</p><button class="text-link" id="clear-search">Сбросить поиск</button></div>';
}
function sourcePage(source, passageId) {
  const related = themes.filter(t => t.evidence.some(e => e.source === source.id));
  const passages = source.passages.map(p => `<article id="passage-${p.id}" tabindex="-1" class="passage${p.id === passageId ? ' selected-passage' : ''}"><h3>${esc(p.loc)}</h3>
    ${p.quote ? `<blockquote>«${esc(p.quote)}»</blockquote>` : ''}
    <p><span class="inline-label">Пересказ.</span> ${esc(p.text)}</p>${external(p.url,'Читать в переводе')}</article>`).join('');
  return `<div class="shell inner-page">${crumbs([['Источники','#/sources'],[source.name]])}
    <div class="source-intro"><div><div class="region"><i class="swatch ${source.id}"></i>${esc(source.region)}</div>
    <h1>${esc(source.name)}</h1><p class="lede">${esc(source.description)}</p><p class="source-spec">${esc(source.language)} <span>·</span> ${esc(source.scope)}</p></div>${artPanel(source)}</div>
    <div class="reading-grid"><section><div class="reading-title"><h2>Избранные фрагменты</h2></div>${passages}</section>
    <aside><div class="side-box"><div class="kicker">${icon('book',16)} Издание</div><p>${esc(source.edition)}</p><h3>Читать источник</h3><ul class="book-links">${source.books.map(b => `<li>${external(b.url,b.name)}</li>`).join('')}</ul></div>
    <div class="side-box"><h3>В сопоставлениях</h3><ul class="book-links">${related.map(t => `<li>${allLink('#/themes/'+t.id, esc(t.title))}</li>`).join('')}</ul></div></aside></div></div>`;
}
const levelNames = { all: 'Любое', full: 'Все четыре', majority: 'Три из четырёх', pair: 'Две из четырёх', question: 'Общий вопрос' };
function filteredThemeURL(category, level) {
  const query = new URLSearchParams();
  if (category !== 'all') query.set('topic',category);
  if (level !== 'all') query.set('level',level);
  return '#/themes' + (query.size ? '?' + query.toString() : '');
}
function themesPage(category, level) {
  const matches = themes.filter(t => {
    if (category !== 'all' && t.category !== category) return false;
    if (level === 'all') return true;
    if (t.kind === 'question') return level === 'question';
    return evidenceSources(t).size === ({full:total, majority:3, pair:2})[level];
  });
  const tabs = Object.entries({all:'Все темы', ...categories}).map(([key, label]) => `<a class="tab ${category === key ? 'active' : ''}" ${category === key ? 'aria-current="true"' : ''} href="${filteredThemeURL(key,level)}">${key === 'all' ? '' : icon(key,16)}${label}</a>`).join('');
  return `<div class="shell inner-page">${crumbs([['Пересечения']])}
    <div class="page-intro"><div class="kicker">${icon('layers')} Сопоставление традиций</div><h1>Пересечения</h1><p>Где тексты дают сходный совет? Где задают один вопрос, но отвечают по-разному? Каждая тема ведёт к конкретным строкам.</p></div>
    <div class="filter-bar"><nav class="tabs" aria-label="Разделы сравнения">${tabs}</nav>
    <label class="level-select">Охват <select id="theme-level">${Object.entries(levelNames).map(([v,n]) => `<option value="${v}" ${v===level?'selected':''}>${n}</option>`).join('')}</select></label></div>
    <div class="theme-list">${matches.length ? matches.map(themeRow).join('') : `<div class="empty-state"><h3>Такого сопоставления пока нет</h3><p>Можно посмотреть темы с другим числом традиций.</p>${allLink(filteredThemeURL(category,'all'),'Снять фильтр охвата')}</div>`}</div></div>`;
}
function themePage(theme) {
  const sharedQuestion = theme.kind === 'question';
  const evidence = theme.evidence.map(e => {
    const s = sourceById.get(e.source);
    const p = s.passages.find(p => p.id === e.passage);
    return `<article class="evidence"><div class="region"><i class="swatch ${s.id}"></i>${esc(s.region)}</div><h2><a href="#/sources/${s.id}">${esc(s.name)}</a></h2>
      <a class="locus" href="#/sources/${s.id}/${p.id}">${esc(p.loc)}</a>
      ${p.quote ? `<blockquote>«${esc(p.quote)}»</blockquote>` : ''}
      <p><span class="inline-label">Пересказ.</span> ${esc(p.text)}</p>
      ${e.note ? `<p>${esc(e.note)}</p>` : ''}<div class="evidence-link">${external(p.url,'Читать в переводе')}</div></article>`;
  }).join('');
  return `<div class="shell inner-page">${crumbs([['Пересечения','#/themes'],[categories[theme.category], filteredThemeURL(theme.category,'all')]])}
    <div class="page-intro"><div class="kicker">${icon(theme.category)} ${categories[theme.category]} <span class="kicker-divider">/</span> ${sharedQuestion?'Общий вопрос':'Общий мотив'}</div><h1>${esc(theme.title)}</h1><p>${esc(theme.summary)}</p></div>
    <div class="editor-note"><div>${fraction(theme)}<strong>${sharedQuestion?'Разные ответы':'Границы сходства'}</strong></div><p>${esc(theme.detail)}</p></div>
    <div class="evidence-grid">${evidence}</div>${allLink(filteredThemeURL(theme.category,'all'),'Другие темы раздела')}</div>`;
}
function aboutPage() {
  return `<div class="shell inner-page">${crumbs([['О проекте']])}<div class="page-intro"><div class="kicker">${icon('sun')} О библиотеке</div><h1>Как устроен атлас</h1><p>«Первоистоки» выросли из простого вопроса: какие мысли повторяются в древних текстах разных народов?</p></div><div class="prose">
    <h2>Что входит в корпус</h2><p>В первом выпуске представлены первые четыре книги Торы, избранные гимны «Ригведы», главы «Дао дэ цзина» и египетская надпись Шеши. Мы сопоставляем сами произведения в русских переводах. Позднейшие толкования в подсчёте не участвуют.</p>
    <p>Традиционная Тора состоит из пяти книг. Из неё для этого выпуска отобраны Бытие, Исход, Левит и Числа. Граница подборки отражает объём проекта и не устанавливает происхождение или ценность остальных книг.</p>
    <h2>Что значит «четыре из четырёх»</h2><p>Каждая традиция учитывается один раз, сколько бы фрагментов из неё ни приводилось. Четыре из четырёх — мотив обнаружен во всех четырёх выбранных источниках, три из четырёх — в большинстве, два из четырёх — в паре. Если у источника нет отметки, это означает только, что здесь не приведено подходящего места.</p>
    <p>Общий вопрос выделен отдельно. Например, несколько текстов говорят о начале мира, но их ответы существенно различаются. Сходство само по себе не доказывает истинность мысли, независимое происхождение или согласие целых народов.</p>
    <h2>Как проверить сопоставление</h2><p>Откройте тему, сравните контекст каждого места и перейдите к русскому переводу по ссылке. В кавычках даны слова переводчика. Помета «Пересказ» обозначает редакционное изложение. Название темы и вывод о сходстве также принадлежат составителям атласа.</p>
    <p class="art-credit">Иллюстрации показывают формы книги и письма. Это художественные образы, а не факсимиле перечисленных памятников.</p>
    ${allLink('#/themes','Перейти к пересечениям')}</div></div>`;
}
function render() {
  const [path, query] = location.hash.slice(1).split('?');
  const [section, id, passageId, extra] = (path||'/').replace(/^\//,'').split('/');
  const params = new URLSearchParams(query);
  const category = Object.hasOwn(categories,params.get('topic')) ? params.get('topic') : 'all';
  const level = Object.hasOwn(levelNames,params.get('level')) ? params.get('level') : 'all';
  let html, title, nav = section || 'home';
  let selectedPassage;
  if (!section) {html=homePage(); title='Атлас древней мудрости';}
  else if (section==='sources' && !id) {html=sourcesPage(); title='Источники';}
  else if (section==='sources' && sourceById.has(id) && !extra) {
    const src = sourceById.get(id);
    selectedPassage = src.passages.find(p => p.id === passageId);
    if (!passageId || selectedPassage) {html=sourcePage(src,passageId); title=src.name;}
  }
  else if (section==='themes' && !id) {html=themesPage(category,level); title='Пересечения';}
  else if (section==='themes' && themeById.has(id) && !passageId) {html=themePage(themeById.get(id)); title=themeById.get(id).title;}
  else if (section==='about' && !id) {html=aboutPage(); title='О проекте';}
  if (!html) {title='Страница не найдена'; nav=''; html=`<div class="shell inner-page"><h1>Страница не найдена</h1>${allLink('#/','Вернуться к обзору')}</div>`;}
  main.innerHTML=html;
  document.title=`${title} — Первоистоки`;
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.dataset.nav===nav) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (document.querySelector('#source-query')) searchSources('');
  const focusTarget = selectedPassage && document.getElementById('passage-'+selectedPassage.id);
  if (focusTarget) {focusTarget.focus({preventScroll:true}); focusTarget.scrollIntoView();}
  else if (render.previousPath && render.previousPath===path && section==='themes' && !id) {
    const control = render.filterFocus === 'theme-level' ? document.querySelector('#theme-level') : document.querySelector('.tab.active');
    control?.focus({preventScroll:true});
  } else {
    if (render.previousPath !== undefined) main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  render.previousPath=path || '/';
}
document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();main.scrollIntoView();});
main.addEventListener('input',event=>{if(event.target.id==='source-query') searchSources(event.target.value);});
main.addEventListener('click',event=>{
  if(event.target.id==='clear-search'){const input=document.querySelector('#source-query');input.value='';searchSources('');input.focus();}
  if(event.target.closest('.tab')) render.filterFocus='tab';
});
main.addEventListener('change',event=>{
  if(event.target.id==='theme-level'){
    render.filterFocus='theme-level';
    const cat=new URLSearchParams(location.hash.split('?')[1]).get('topic') || 'all';
    location.hash=filteredThemeURL(cat,event.target.value);
  }
});
window.addEventListener('hashchange',render);
render();
