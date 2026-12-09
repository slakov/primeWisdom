'use strict';

const { sources, themes } = window.WISDOM;
const main = document.querySelector('#main');
const sourceById = new Map(sources.map(source => [source.id, source]));
const themeById = new Map(themes.map(theme => [theme.id, theme]));
const total = sources.length;
const categories = { life: 'Как жить', cosmos: 'Космология' };
const majorityMinimum = Math.floor(total / 2) + 1;
const coverage = new Map(themes.map(theme => [
  theme.id, new Set(theme.evidence.map(item => item.source))
]));
const rankedThemes = [...themes].sort((a, b) => {
  const questionOrder = Number(a.kind === 'question') - Number(b.kind === 'question');
  return questionOrder || coverage.get(b.id).size - coverage.get(a.id).size;
});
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
  return `<div class="art-panel art-${source.id}"><img src="assets/${source.id === 'dao' ? 'china' : source.id}.webp" width="600" height="320" alt=""></div>`;
}
function sourceCard(source) {
  return `<a class="source-card" href="#/sources/${source.id}">
    ${artPanel(source)}
    <div class="card-copy"><div class="region"><i class="swatch ${source.id}"></i>${esc(source.region)}</div>
    <div class="card-title"><h3>${esc(source.name)}</h3>${icon('diagonal', 16)}</div><p>${esc(source.blurb || source.scope)}</p></div>
  </a>`;
}
function fraction(theme) {
  const included = coverage.get(theme.id);
  return `<span class="fraction"><span class="beads" aria-hidden="true">${sources.map(s => `<i class="${included.has(s.id) ? s.id : 'empty'}"></i>`).join('')}</span>${included.size} из ${total}</span>`;
}
function sourceNames(theme) {
  return sources.filter(s => coverage.get(theme.id).has(s.id)).map(s => esc(s.name)).join(' · ');
}
function themeRow(theme) {
  return `<a class="theme-row" href="#/themes/${theme.id}">
    <span class="topic-icon">${icon(theme.category, 23)}</span><div class="theme-copy"><span class="eyebrow">${theme.kind === 'question' ? 'Общий вопрос' : categories[theme.category]}</span>
    <h3>${esc(theme.title)}</h3><p>${esc(theme.summary)}</p><span class="witnesses">${sourceNames(theme)}</span></div>${fraction(theme)}${icon('arrow', 19)}</a>`;
}
function homePage() {
  const majority = rankedThemes.filter(theme => theme.category === 'life' && matchesLevel(theme, 'majority'));
  const allAdviceURL = filteredThemeURL('life','majority');
  const topAdvice = majority.slice(0,3).map(theme => `<a class="advice-card" href="#/themes/${theme.id}">
    ${fraction(theme)}<h3>${esc(theme.title)}</h3><p>${esc(theme.summary)}</p>
    <div class="advice-sources"><span>${sourceNames(theme)}</span>${icon('arrow',17)}</div></a>`).join('');
  return `<section class="hero"><div class="shell hero-grid">
    <div class="hero-copy"><div class="kicker">${icon('sun', 18)} Сравнительная библиотека</div>
    <h1>Атлас древней<br><em>мудрости</em></h1>
    <p>Какие советы повторяются у разных народов? Сопоставьте древние тексты о том, как жить, и прочитайте каждый фрагмент в русском переводе.</p>
    <div class="hero-actions"><a class="button primary" href="${allAdviceURL}">Общие советы ${icon('arrow')}</a><a class="button subtle" href="${filteredThemeURL('cosmos','all')}">Космология ${icon('cosmos', 17)}</a></div></div>
    <figure class="hero-figure"><div class="draft-grid" aria-hidden="true"><i></i><i></i></div><img class="hero-art" src="assets/hero.webp" alt="Гравюрная иллюстрация раскрытой книги и свитка" fetchpriority="high"><figcaption><span></span>Свиток и кодекс</figcaption></figure>
  </div></section>
  <section class="themes-home"><div class="shell"><div class="section-head"><div class="section-name"><span class="section-icon">${icon('layers', 19)}</span><h2>Советы большинства</h2></div>${allLink(allAdviceURL,`Все советы (${majority.length})`)}</div>
    <p class="section-lead">Эти советы встречаются как минимум в ${majorityMinimum} из ${total} традиций нашей подборки. Начните с тех, для которых найдено больше всего свидетельств.</p>
    <div class="advice-grid">${topAdvice}</div></div></section>
  <section class="shell home-section"><div class="section-head"><div class="section-name"><span class="section-icon">${icon('book', 19)}</span><h2>Библиотека источников</h2></div>${allLink('#/sources','Весь корпус')}</div>
  <div class="source-grid">${sources.map(sourceCard).join('')}</div></section>`;
}
function sourcesPage() {
  return `<div class="shell inner-page">${crumbs([['Источники']])}
    <div class="page-intro"><div class="kicker">${icon('book')} Корпус текстов</div><h1>Источники</h1><p>Здесь собраны тексты, по которым составлен атлас. На странице каждого — отобранные фрагменты, сведения об издании и ссылки на русский перевод.</p></div>
    <div class="search-line"><label class="search">${icon('search')}<input id="source-query" type="search" aria-label="Поиск по источникам и фрагментам" placeholder="Поиск по книге, традиции или фрагменту"></label><span id="results-count" role="status"></span></div>
    <div id="source-results" class="source-grid"></div></div>`;
}
function searchSources(query) {
  const normalize = value => String(value).toLocaleLowerCase('ru').replace(/ё/g, 'е');
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const hits = sources.filter(s => {
    const body = normalize([s.name, s.region, s.scope, s.blurb || '', s.description, s.edition, s.language,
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
const levelNames = new Map([
  ['all', 'Любой охват'],
  ['majority', `Большинство (от ${majorityMinimum} из ${total})`],
  ['full', `Все традиции (${total} из ${total})`]
]);
for (let n = majorityMinimum - 1; n >= 2; n--) {
  levelNames.set(n === 2 ? 'pair' : String(n), `Ровно ${n} из ${total}`);
}
levelNames.set('question', 'Общий вопрос');
function matchesLevel(theme, level) {
  if (level === 'all') return true;
  if (level === 'question') return theme.kind === 'question';
  if (theme.kind === 'question') return false;
  const count = coverage.get(theme.id).size;
  if (level === 'full') return count === total;
  if (level === 'majority') return count >= majorityMinimum;
  return count === (level === 'pair' ? 2 : Number(level));
}
function filteredThemeURL(category, level) {
  const query = new URLSearchParams();
  if (category !== 'all') query.set('topic',category);
  if (level !== 'all') query.set('level',level);
  return '#/themes' + (query.size ? '?' + query.toString() : '');
}
function themesPage(category, level) {
  const matches = rankedThemes.filter(t =>
    (category === 'all' || t.category === category) && matchesLevel(t, level)
  );
  const tabs = Object.entries({all:'Все темы', ...categories}).map(([key, label]) => `<a class="tab ${category === key ? 'active' : ''}" ${category === key ? 'aria-current="true"' : ''} href="${filteredThemeURL(key,level)}">${key === 'all' ? '' : icon(key,16)}${label}</a>`).join('');
  return `<div class="shell inner-page">${crumbs([['Пересечения']])}
    <div class="page-intro"><div class="kicker">${icon('layers')} Сопоставление традиций</div><h1>Пересечения</h1><p>В начале списка — мотивы с наибольшим числом свидетельств. Общие вопросы с разными ответами вынесены в конец. Выберите тему, чтобы прочитать фрагменты рядом.</p></div>
    <div class="filter-bar"><nav class="tabs" aria-label="Разделы сравнения">${tabs}</nav>
    <label class="level-select">Охват <select id="theme-level">${Array.from(levelNames, ([v,n]) => `<option value="${v}" ${v===level?'selected':''}>${n}</option>`).join('')}</select></label></div>
    <div class="theme-list">${matches.length ? matches.map(themeRow).join('') : `<div class="empty-state"><h3>Такого сопоставления пока нет</h3><p>Можно посмотреть темы с другим числом традиций.</p>${allLink(filteredThemeURL(category,'all'),'Снять фильтр охвата')}</div>`}</div></div>`;
}
function themePage(theme) {
  const sharedQuestion = theme.kind === 'question';
  const missing = sources.filter(s => !coverage.get(theme.id).has(s.id));
  const missingWitnesses = missing.length ? `<div class="missing-witnesses">
    <strong>${sharedQuestion ? 'Пока без фрагмента по этому вопросу' : 'Пока без подтверждающего фрагмента'}</strong>
    <ul>${missing.map(s => `<li><a href="#/sources/${s.id}">${esc(s.name)}</a></li>`).join('')}</ul></div>` : '';
  const related = (theme.related || []).map(item => {
    const source = sourceById.get(item.source);
    const passage = source.passages.find(p => p.id === item.passage);
    return `<li><a class="locus" href="#/sources/${source.id}/${passage.id}">${esc(source.name)} · ${esc(passage.loc)}</a><p>${esc(item.note)}</p></li>`;
  }).join('');
  const relatedSection = related ? `<section class="related-passages"><h2>Похожее место с другим смыслом</h2>
    <p>Эти фрагменты вынесены за пределы подсчёта.</p><ul>${related}</ul></section>` : '';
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
    <div class="editor-note"><div>${fraction(theme)}<strong>${sharedQuestion?'Разные ответы':'Границы сходства'}</strong></div><p>${esc(theme.detail)}</p>${missingWitnesses}</div>
    <div class="evidence-grid">${evidence}</div>${relatedSection}${allLink(filteredThemeURL(theme.category,'all'),'Другие темы раздела')}</div>`;
}
function aboutPage() {
  return `<div class="shell inner-page">${crumbs([['О проекте']])}<div class="page-intro"><div class="kicker">${icon('sun')} О библиотеке</div><h1>Как устроен атлас</h1><p>«Первоистоки» выросли из простого вопроса: какие мысли повторяются в древних текстах разных народов?</p></div><div class="prose">
    <h2>Что входит в корпус</h2><p>Для сравнения отобраны древние произведения разных жанров. Закон предписывает поступок, наставление предлагает совет, надгробная надпись рассказывает, за что человек хотел бы остаться в памяти. Свидетельством служит основной текст в русском переводе. При подсчёте учитываем прямое наставление, поступок, который автор хвалит, или прямо названный желательный исход. Жанр и говорящий указаны рядом с фрагментом.</p>
    <ul class="corpus-about">${sources.map(s => `<li><a href="#/sources/${s.id}">${esc(s.name)}</a> · ${esc(s.region)}</li>`).join('')}</ul>
    <p>В корпусе представлены первые четыре книги Торы — Бытие, Исход, Левит и Числа. Каждая книга даёт материал для чтения, все четыре вместе представляют одну традицию.</p>
    <h2>Как считать совпадения</h2><p>Каждая из ${total} традиций получает одну отметку, когда в её тексте найден конкретный фрагмент. Большинство начинается с ${majorityMinimum} из ${total}. Отсутствие отметки означает, что подтверждающий фрагмент пока не приведён. По этому пробелу нельзя судить о взглядах целой традиции.</p>
    <p>Для практического совета сравнивается поступок, для космологии — образ или представление. Иногда тексты задают один вопрос и дают разные ответы. Такие темы помечены «Общий вопрос» и исключены из подсчёта совпадений. Частота мотива относится только к этому корпусу. Его истинность и возможные связи между текстами — отдельные вопросы.</p>
    <h2>Как проверить сопоставление</h2><p>Откройте тему, сравните контекст каждого места и перейдите к русскому переводу по ссылке. В кавычках даны слова переводчика. Помета «Пересказ» обозначает редакционное изложение. Название темы и вывод о сходстве также принадлежат составителям атласа.</p>
    <p class="art-credit">Иллюстрации показывают формы книги и письма. Это художественные образы, а не факсимиле перечисленных памятников.</p>
    ${allLink('#/themes','Перейти к пересечениям')}</div></div>`;
}
function render() {
  const [path, query] = location.hash.slice(1).split('?');
  const [section, id, passageId, extra] = (path||'/').replace(/^\//,'').split('/');
  const params = new URLSearchParams(query);
  const category = Object.hasOwn(categories,params.get('topic')) ? params.get('topic') : 'all';
  const level = levelNames.has(params.get('level')) ? params.get('level') : 'all';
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
