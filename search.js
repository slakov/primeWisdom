'use strict';

// Shared by the static browser app and the offline regression tests.
(() => {
  // Fold Latin transcription accents and Russian stress marks, but keep й
  // distinct from и. Normalizing before tokenization also joins decomposed
  // characters and folds compatibility forms (such as full-width digits).
  function tokens(text) {
    return text.normalize('NFKC').toLowerCase().normalize('NFD')
      .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
      .replace(/[\u0300\u0301]/g, '')
      .normalize('NFC').replace(/ё/g, 'е')
      .match(/\p{L}[\p{L}\p{M}]*|\d+/gu) || [];
  }

  // Irregular inflections, not synonyms. Both sides of a search use the
  // same normalized key. Explicit forms cover changes at the word root.
  function inflections(groups) {
    return new Map(groups.flatMap(group => {
      const forms = tokens(group);
      // A separate key prevents unrelated regular stems from colliding
      // with an irregular family (e.g. друг and другой).
      return forms.map(form => [form, 'irregular:' + forms[0]]);
    }));
  }
  const russianIrregular = inflections([
    'мать матери матерью матерей матерям матерями матерях',
    'отец отца отцу отцом отце отцы отцов отцам отцами отцах',
    'ребенок ребенка ребенку ребенком ребенке дети детей детям детьми детях',
    'человек человека человеку человеком человеке люди людей людям людьми людях',
    'день дня дню днем дне дни дней дням днями днях',
    'любовь любви любовью',
    'семья семьи семье семью семьей семей семьям семьями семьях',
    'часть части частью частей частям частями частях',
    'время времени временем времена времен временам временами временах',
    'весь вся все всего всему всей всю всем всех всеми',
    'судья судьи судье судью судьей судей судьям судьями судьях',
    'друг друга другу другом друге друзья друзей друзьям друзьями друзьях',
    'говорить говорю говоришь говорит говорим говорите говорят говорил говорила говорили говорило',
    'делить делю делишь делит делим делите делят делил делила делили делило',
    'делиться делюсь делишься делится делимся делитесь делятся делился делилась делились делилось'
  ]);
  const englishIrregular = inflections([
    'child children', 'person people', 'man men', 'woman women',
    'foot feet', 'tooth teeth', 'mouse mice', 'life lives', 'wife wives',
    'lie lies lied lying', 'tie ties tied tying', 'die dies died dying',
    'give gives gave given giving', 'speak speaks spoke spoken speaking',
    'say says said saying', 'take takes took taken taking',
    'know knows knew known knowing', 'grow grows grew grown growing',
    'make makes made making', 'choose chooses chose chosen choosing',
    'see sees saw seen seeing', 'hear hears heard hearing',
    'keep keeps kept keeping', 'hold holds held holding',
    'leave leaves left leaving', 'write writes wrote written writing',
    'tell tells told telling', 'feed feeds fed feeding',
    'think thinks thought thinking', 'teach teaches taught teaching',
    'bring brings brought bringing', 'stand stands stood standing',
    'promise promises promised promising', 'judge judges judged judging',
    'change changes changed changing', 'advise advises advised advising',
    'agree agrees agreed agreeing'
  ]);

  // An inflection-focused Russian stemmer: remove one grammatical ending
  // after the first vowel (RV). Retain derivational endings such as -ость
  // and avoid stripping arbitrary trailing letters or short roots.
  function russianStem(word) {
    if (russianIrregular.has(word)) return russianIrregular.get(word);
    const vowel = word.search(/[аеиоуыэюя]/);
    if (vowel < 0) return word;
    const head = word.slice(0, vowel + 1);
    const rv = word.slice(vowel + 1);
    const adjective = /(?:ими|ыми|его|ого|ему|ому|ее|ие|ые|ое|ей|ий|ый|ой|ем|им|ым|ом|их|ых|ую|юю|ая|яя|ою|ею)$/;
    const noun = /(?:иями|ями|ами|ией|иям|ием|иях|ев|ов|ие|ье|еи|ии|ей|ой|ий|ям|ем|ам|ом|ах|ях|ия|ья|ию|ью|а|е|и|й|о|у|ы|ь|ю|я)$/;
    // Favor unambiguous regular verb endings over ambiguous past-tense
    // endings (e.g. правила is a noun as well as a verb).
    const verb = /(?:аться|яться|иться|еться|ать|ять|ить|еть|оть|уть|аешь|яешь|ает|яет|аем|яем|аете|яете|ают|яют|уйте|уйтеся)$/;
    const verbEnding = rv.match(verb);
    const ending = verbEnding || rv.match(adjective) || rv.match(noun);
    if (!ending) return word;
    const stem = head + rv.slice(0, -ending[0].length);
    const soft = stem.endsWith('ь') && stem.length > 3 ? stem.slice(0, -1) : stem;
    if (soft.length < 3) return word;
    // Do not equate an inflected verb with an unrelated noun (водить/вода).
    return verbEnding ? 'verb:' + soft : soft;
  }

  // English singular/plural and common regular verb inflections. Do not
  // remove derivational suffixes (-ness, -ity, -ly, etc.).
  function englishStem(word) {
    if (englishIrregular.has(word)) return englishIrregular.get(word);
    if (/^(?:news|series|species|means|physics|ethics|cosmos)$/.test(word)) return word;
    if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
    if (word.length > 4 && /(?:ches|shes|sses|xes|zzes)$/.test(word)) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith('s') && !/(?:ss|us|is|ous)$/.test(word)) return word.slice(0, -1);
    const ending = word.match(/(?:ing|ed)$/);
    if (!ending || word.endsWith('eed')) return word;
    let base = word.slice(0, -ending[0].length);
    if (base.length < 3 || !/[aeiouy]/.test(base)) return word;
    if (/(?:at|bl|iz)$/.test(base)) return base + 'e';
    if (/([bdfgmnprt])\1$/.test(base)) return base.slice(0, -1);
    if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(base)) return base + 'e';
    return base;
  }

  function grammarKey(word) {
    let stem;
    if (/^[а-я]+$/.test(word)) stem = russianStem(word);
    else if (/^[a-z]+$/.test(word)) stem = englishStem(word);
    // No morphology for references, other scripts or short function words.
    return stem && stem.length >= 3 ? stem : null;
  }

  // Keep exact and grammatical keys separate. There is deliberately no
  // substring or unrestricted prefix fallback (war must not match warm).
  function indexText(fields) {
    const exact = new Set(tokens(fields.join(' ')));
    const grammatical = new Set();
    for (const word of exact) {
      const key = grammarKey(word);
      if (key) grammatical.add(key);
    }
    return {exact, grammatical};
  }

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

  function createLibrarySearch(atlas) {
    const values = (record, fields) => ['ru','en'].flatMap(lang => fields.map(key => record[lang][key]));
    const index = atlas.sources.map(s => {
      const name = values(s, ['name','region','language']);
      return {
        id: s.id,
        source: indexText([...name, ...values(s, ['scope','blurb','description','edition'])]),
        passages: s.passages.map(p => {
          const topics = atlas.themes
            .filter(t => t.evidence.some(e => e.source === s.id && e.passage === p.id))
            .flatMap(t => [...values(t, ['title']), topicKeywords[t.id]]);
          return {
            id: p.id,
            index: indexText([...name, ...values(p, ['loc','text','quote']), ...topics])
          };
        })
      };
    });

    // Source ID -> set of matching passage IDs. Empty queries browse all
    // sources without passage hits. Each query token is required (AND).
    return function search(query) {
      const result = new Map();
      const browse = !query.trim();
      const words = [...new Set(tokens(query))].map(word => ({word, key: grammarKey(word)}));
      const matches = record => words.length > 0 && words.every(({word, key}) =>
        record.exact.has(word) || (key !== null && record.grammatical.has(key)));
      for (const entry of index) {
        const passages = new Set(browse ? [] : entry.passages.filter(p => matches(p.index)).map(p => p.id));
        if (browse || passages.size || matches(entry.source)) result.set(entry.id, passages);
      }
      return result;
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = createLibrarySearch;
  else window.createLibrarySearch = createLibrarySearch;
})();
