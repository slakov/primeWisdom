// Run with Node.js. The published site itself needs no runtime or build tools.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
require('./content.js');
const {sources, themes} = window.ATLAS;
const langs = ['ru', 'en'];

function unique(items, label) {
  const ids = items.map(i => i.id);
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
  assert.equal(new Set(ids).size, ids.length, label + ' has duplicate IDs');
}
function required(record, keys) {
  for (const key of keys) {
    assert.equal(typeof record[key], 'string', key);
    assert.ok(record[key].trim(), key + ' is empty');
  }
}
function checkURL(url) {
  assert.equal(new URL(url).protocol, 'https:', url);
}

unique(sources, 'Sources');
unique(themes, 'Themes');
for (const s of sources) {
  unique(s.passages, s.id);
  assert(s.passages.length);
  const plate = (s.id === 'dao' ? 'china' : s.id) + '.webp';
  assert(fs.existsSync(path.join(__dirname, 'assets', plate)), plate);
  for (const lang of langs) {
    required(s[lang], ['name', 'region', 'language', 'scope', 'blurb', 'description', 'edition']);
    assert(s[lang].books.length);
    for (const b of s[lang].books) {
      required(b, ['name','url']);
      checkURL(b.url);
    }
    for (const p of s.passages) {
      required(p[lang], ['loc','text','url']);
      checkURL(p[lang].url);
    }
  }
}

for (const t of themes) {
  assert(['life','cosmos'].includes(t.category));
  assert(!t.kind || t.kind === 'question');
  for (const lang of langs) required(t[lang], ['title','summary','detail','tip']);
  assert(t.evidence.length >= 2, t.id);
  const seen = new Set();
  for (const e of [...t.evidence, ...(t.related || [])]) {
    const s = sources.find(item => item.id === e.source);
    assert(s?.passages.some(p => p.id === e.passage), [t.id,e.source,e.passage].join('/'));
    assert(!seen.has(e.source), t.id + ' repeats ' + e.source);
    seen.add(e.source);
    if (e.note || t.related?.includes(e)) required(e.note, langs);
  }
}
const passages = sources.reduce((n,s) => n+s.passages.length,0);
const majority = themes.filter(t => t.category === 'life' && !t.kind && t.evidence.length > sources.length / 2);
console.log(sources.length, 'sources,', passages, 'passages,', themes.length, 'themes,', majority.length, 'majority themes');

// Evidence audit (2026-12-16): guard the distinction between direct
// agreement and thematic similarity in the seven reviewed themes.
const reviewedCounts = {
  generosity: 5, truth: 7, parents: 5, quarrels: 5,
  fieldwork: 4, property: 4, enough: 5
};
const themeById = id => themes.find(t => t.id === id);
for (const [id, count] of Object.entries(reviewedCounts)) {
  assert.equal(themeById(id).evidence.length, count, id + ' direct agreement');
}
for (const [id, source] of [
  ['fieldwork', 'dao'], ['property', 'dao'], ['parents', 'dao'], ['truth', 'gathas']
]) {
  const t = themeById(id);
  assert(!t.evidence.some(e => e.source === source), id + ' must not count ' + source);
  assert(t.related.some(e => e.source === source && e.note.ru && e.note.en), id + ' related');
}
assert(themeById('enough').evidence.some(e => e.source === 'dao' && e.passage === 'enough'));
assert(themeById('quarrels').evidence.some(e => e.source === 'dao'));
assert.equal(sources.length, 8);
assert.equal(passages, 86);
assert.equal(themes.length, 19);
assert.equal(majority.length, 5);

// Second pass (2026-12-16): require exact bilingual evidence and related
// passage membership, not just totals. This prevents swapping a near
// match into the count while removing a valid direct agreement.
const extended = {
  enmity: [['torah/enemy', 'dao/hatred', 'dhamma/enmity'], []],
  justice: [['torah/judgment', 'hesiod/judgment'], ['sumer/judgment', 'dhamma/judgment', 'egypt/judging']],
  vulnerable: [['torah/protect', 'egypt/weak', 'hesiod/vulnerable'], ['gathas/protection']],
  anger: [['dao/temper', 'gathas/anger', 'dhamma/anger'], ['torah/jacob-anger', 'veda/varuna-anger']],
  listening: [['torah/jethro', 'hesiod/counsel', 'sumer/listen', 'dhamma/learning'], ['dao/hear-dao', 'gathas/choice']],
  deeds: [['veda/cups', 'torah/vow', 'dhamma/deeds'], ['egypt/maat', 'dao/rash-promise', 'gathas/deeds']],
  speech: [['hesiod/taunt', 'torah/slander', 'sumer/curse', 'dhamma/speech'], ['dao/many-words', 'veda/sieve']],
  hospitality: [['veda/giving', 'gathas/shelter'], ['hesiod/vulnerable', 'torah/guests']]
};
const refs = entries => entries.map(e => e.source + '/' + e.passage).sort();
for (const [id, [direct, related]] of Object.entries(extended)) {
  const t = themeById(id);
  assert.deepEqual(refs(t.evidence), direct.sort(), id + ' direct evidence IDs');
  assert.deepEqual(refs(t.related || []), related.sort(), id + ' related passage IDs');
  for (const e of [...t.evidence, ...(t.related || [])]) required(e.note, langs);
}
assert.equal(themeById('anger').ru.title, 'Сдерживать гнев');
assert.equal(themeById('anger').en.title, 'Restrain anger');
assert.match(themeById('anger').ru.detail, /современное упражнение/);
assert.match(themeById('anger').en.detail, /modern exercise/);
assert.deepEqual(majority.map(t => t.id).sort(), ['enough', 'generosity', 'parents', 'quarrels', 'truth']);
console.log('Evidence audit regression checks passed (all fifteen practical themes)');


// Exercise exactly the search function used by app.js, not a second
// implementation of the matcher. Compare IDs as well as result counts.
const createLibrarySearch = require('./search.js');
const search = createLibrarySearch(window.ATLAS);
let searchChecks = 0;
function expectQuery(run, query, expected) {
  assert.deepEqual(run(query), expected, 'Search: ' + JSON.stringify(query));
  searchChecks++;
}
const result = entries => new Map(entries.map(([source, ids]) => [source, new Set(ids)]));
function allPassages(id) {
  return result([[id, sources.find(s => s.id === id).passages.map(p => p.id)]]);
}
const generosity = result([
  ['torah', ['gleaning']], ['veda', ['giving']], ['dao', ['surplus']],
  ['egypt', ['bread']], ['dhamma', ['enmity', 'giving']]
]);
for (const query of ['щедрость', 'ЩЕДРОСТИ', 'щедрости', 'щедростью', 'ще\u0301дрость',
  'generosity', 'generosities']) expectQuery(search, query, generosity);
for (const query of ['Ригведа', 'Ригведы', 'РИГВЕДОЙ', 'Ригведе', 'Rigveda', 'rigveda rigveda']) {
  expectQuery(search, query, allPassages('veda'));
}
for (const query of ['Dhammapada', 'Dhammapāda', 'DHAMMAPA\u0304DA', 'Дхаммапада', 'Дхаммапады']) {
  expectQuery(search, query, allPassages('dhamma'));
}

// Additional inflections must return identical passage and source IDs.
for (const [base, ...variants] of [
  ['гнев', 'гнева', 'гневом'],
  ['родитель', 'родители', 'родителями'],
  ['отец', 'отца', 'отцом'],
  ['семья', 'семьи', 'семьёй'],
  ['справедливость', 'справедливости', 'справедливостью'],
  ['звёзды', 'звезды', 'звезда', 'звёзд'],
  ['время', 'времени', 'временем'],
  ['parents', 'parent'],
  ['give', 'gives', 'gave', 'giving'],
  ['enemies', 'enemy'],
  ['Йасна', 'И\u0306асна']
]) {
  const expected = search(base);
  assert([...expected.values()].some(ids => ids.size), 'Empty baseline: ' + base);
  for (const query of variants) expectQuery(search, query, expected);
}

// Bilingual AND queries, exact reference numbers, duplicate terms,
// punctuation and whitespace.
for (const query of ['Ригведы generosity', 'Rigveda щедрости', 'щедрость, Ригведа',
  'Rigveda\u00a0 щедрости']) expectQuery(search, query, result([['veda', ['giving']]]));
for (const query of ['Dhammapāda 223', 'Дхаммапады: 223', 'Dhammapada ２２３']) {
  expectQuery(search, query, result([['dhamma', ['enmity']]]));
}
expectQuery(search, 'Dhammapāda гнева', result([['dhamma', ['anger', 'giving']]]));
expectQuery(search, 'Ригведа 117', result([['veda', ['giving']]]));
for (const query of ['Ригведа 17', 'Dhammapada 22', 'Dhammapada 2223', 'Риг',
  'щедрость несуществующееслово', '!!! —', 'семь', 'вес']) {
  expectQuery(search, query, new Map());
}
const browse = result(sources.map(s => [s.id, []]));
for (const query of ['', ' \t\n']) expectQuery(search, query, browse);

// Controlled records isolate false positives from legitimate matches in
// the real corpus (e.g. war may genuinely occur elsewhere in the atlas).
const fixture = createLibrarySearch({
  sources: [{
    id: 'test',
    ru: {name: 'Образец'},
    en: {name: 'Sample', description: 'catalogue'},
    passages: [
      {id: 'words', ru: {text: 'богатство помощь семья друг часть вода майка'},
        en: {text: 'warm hearth reward news hoping Dhammapāda', loc: 'Verse 117'}},
      {id: 'grammar', ru: {text: 'друго́й ча́сто водить читают'},
        en: {text: 'hopping cooked'}},
      {id: 'numbers', ru: {text: 'и\u0306асна'}, en: {loc: 'Verse 17'}}
    ]
  }],
  themes: []
});
for (const query of ['war', 'he', 'ward', 'new', 'бог', 'по', 'семь', 'маика', 'иасна', '1']) {
  expectQuery(fixture, query, new Map());
}
for (const query of ['warm', 'hope', 'Dhammapada', 'семьёй', 'друга', 'частью', 'воды', 'маи\u0306ка', '117']) {
  expectQuery(fixture, query, result([['test', ['words']]]));
}
for (const query of ['hop', 'cook', 'другого', 'часто', 'водить', 'читать']) {
  expectQuery(fixture, query, result([['test', ['grammar']]]));
}
for (const query of ['Йасна', '17']) expectQuery(fixture, query, result([['test', ['numbers']]]));
expectQuery(fixture, 'catalogue', result([['test', []]]));
expectQuery(fixture, 'Sample warm', result([['test', ['words']]]));
expectQuery(fixture, 'Sample catalogue warm', new Map());
console.log(searchChecks, 'bilingual search regression checks passed');

// Smoke-test the actual browser scripts in their HTML load order using a
// minimal DOM stub. This checks integration and localized result markup;
// it is not a layout or real-browser test.
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script defer src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)]
  .map(match => match[1]);
assert.deepEqual(scripts, ['content.js', 'search.js', 'app.js']);
const elements = new Map();
const element = selector => {
  if (!elements.has(selector)) elements.set(selector, {
    listeners: new Map(),
    addEventListener(type, fn) { this.listeners.set(type, fn); },
    setAttribute() {}, focus() {}, scrollIntoView() {}
  });
  return elements.get(selector);
};
const mainNode = element('#main');
Object.defineProperty(mainNode, 'innerHTML', {
  get() { return this.markup; },
  set(markup) {
    this.markup = markup;
    const match = markup.match(/<input id="source-query"[^>]*value="([^"]*)"/);
    if (match) element('#source-query').value = match[1];
    else elements.delete('#source-query');
  }
});
const location = new URL('https://example.test/?lang=ru#/sources?q=щедрости');
const document = {
  documentElement: {},
  querySelector(selector) {
    return selector === '#source-query' ? elements.get(selector) || null : element(selector);
  },
  querySelectorAll() { return []; }
};
const windowEvents = new Map();
const context = vm.createContext({
  document, location, URL, URLSearchParams,
  history: {replaceState(_state, _title, url) { location.href = String(url); }},
  localStorage: {getItem() { return null; }, setItem() {}},
  addEventListener(type, fn) { windowEvents.set(type, fn); }, scrollTo() {}
});
context.window = context;
for (const script of scripts) vm.runInContext(fs.readFileSync(path.join(__dirname, script), 'utf8'), context, {filename: script});
const resultsMarkup = () => element('#library-results').innerHTML;
const passageLinks = () => [...resultsMarkup().matchAll(/class="hit" href="([^"]+)"/g)].map(match => match[1]);
assert.equal(document.documentElement.lang, 'ru');
assert.equal(element('#results-count').textContent, 'Источников — 5 · Фрагментов — 6');
assert.equal(element('#source-query').value, 'щедрости');
const ruLinks = passageLinks();
assert.equal(ruLinks.length, 6);
assert.match(resultsMarkup(), /Найденные фрагменты/);
element('.languages').listeners.get('click')({target: {closest: () => ({dataset: {language: 'en'}})}});
assert.equal(document.documentElement.lang, 'en');
assert.equal(location.searchParams.get('lang'), 'en');
assert.equal(element('#source-query').value, 'щедрости');
assert.equal(element('#results-count').textContent, 'Sources · 5 / Passages · 6');
assert.deepEqual(passageLinks(), ruLinks);
assert.match(resultsMarkup(), /Matching passages/);
function inputQuery(value) {
  const target = element('#source-query');
  target.id = 'source-query';
  target.value = value;
  mainNode.listeners.get('input')({target});
}
inputQuery('Dhammapāda');
assert.equal(passageLinks().length, 11);
assert.equal(new URLSearchParams(location.hash.split('?')[1]).get('q'), 'Dhammapāda');
inputQuery('Dhammapada 22');
assert.match(resultsMarkup(), /No matches found/);
assert.equal(passageLinks().length, 0);
mainNode.listeners.get('click')({target: {closest: selector => selector === '#clear-search' ? {} : null}});
assert.equal(element('#source-query').value, '');
assert.equal(element('#results-count').textContent, 'Sources · 8');
assert.equal((resultsMarkup().match(/class="source-card"/g) || []).length, 8);
assert.equal(passageLinks().length, 0);
console.log('Browser-script integration smoke check passed (Node VM, static HTML order, RU/EN switch, query URL, clear search)');

// Verify that the published UI uses the audited membership in both
// languages, rather than counting a related passage as direct evidence.
function navigate(hash) {
  location.hash = hash;
  windowEvents.get('hashchange')();
}
function chooseLanguage(code) {
  element('.languages').listeners.get('click')({target: {closest: () => ({dataset: {language: code}})}});
}
for (const lang of langs) {
  chooseLanguage(lang);
  navigate('#/themes?topic=life&level=majority');
  assert.match(mainNode.innerHTML, lang === 'ru' ? /Найдено тем — 5/ : /Themes · 5/);
  const links = [...mainNode.innerHTML.matchAll(/href="#\/themes\/([a-z-]+)\?/g)].map(m => m[1]);
  assert.deepEqual([...new Set(links)].sort(), ['enough', 'generosity', 'parents', 'quarrels', 'truth']);
  for (const [id, [direct, related]] of Object.entries(extended)) {
    navigate('#/themes/' + id);
    const markup = mainNode.innerHTML;
    assert.equal((markup.match(/<article class="evidence">/g) || []).length, direct.length, lang + ' ' + id);
    const relatedMarkup = markup.match(/<section class="related-passages">([\s\S]*?)<\/section>/)?.[1] || '';
    assert.equal((relatedMarkup.match(/<li>/g) || []).length, related.length, lang + ' ' + id);
    for (const ref of related) assert.ok(relatedMarkup.includes('#/sources/' + ref), lang + ' ' + ref);
    if (related.length) assert.ok(relatedMarkup.includes(lang === 'ru' ? 'Эти фрагменты в подсчёт не входят.' : 'These passages are outside the count.'));
  }
}
console.log('Majority filter and direct/related rendering checks passed (RU/EN, eight themes)');
