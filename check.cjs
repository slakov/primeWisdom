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
