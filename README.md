# Первоистоки · Prime Wisdom

[Русский](https://slakov.github.io/primeWisdom/?lang=ru) · [English](https://slakov.github.io/primeWisdom/?lang=en)

A bilingual atlas of ancient texts about daily life and the origins of the world. Browse 86 passages in eight sources, compare 19 themes and explore a short practice for each of the 15 practical themes.

Русско-английский атлас древних текстов о жизни и устройстве мира. В подборке 86 фрагментов, восемь источников и 19 тем. Для каждой из 15 практических тем есть упражнение на день.

## Reading the atlas

- [Browse the library](https://slakov.github.io/primeWisdom/?lang=en#/sources) or search for a word, reference or author. Search uses both editions at once, folds transliteration accents, and matches common inflected word forms. All query words must match; reference numbers are exact, and incomplete words are not unrestricted prefixes.
- [Explore shared advice](https://slakov.github.io/primeWisdom/?lang=en#/themes?topic=life&level=majority) or [compare two sources](https://slakov.github.io/primeWisdom/?lang=en#/themes?source=torah&other=veda). A majority means at least five of the eight selected sources. Each source counts once per theme. The first four books of the Torah form one source.
- [Explore cosmology](https://slakov.github.io/primeWisdom/?lang=en#/themes?topic=cosmos). A shared question can have different answers.
- [Read the selection method](https://slakov.github.io/primeWisdom/?lang=en#/about). The comparisons, paraphrases and practical exercises are editorial. Each passage links to a translation. For practical themes, direct agreement means that a passage in context endorses the specific principle of conduct, not merely a shared image or related idea. Thematic parallels are listed separately and do not count. The two December 16 evidence audits cover all 15 practical themes; five meet the majority criterion. A modern practice (such as pausing before replying) is not itself a claim that the sources prescribe that technique. See [the second audit's passage-by-passage decisions](EVIDENCE_AUDIT_2026-12-16.md).

## Как читать атлас

В [библиотеке](https://slakov.github.io/primeWisdom/?lang=ru#/sources) можно искать по слову и номеру стиха сразу на двух языках, в том числе по распространённым падежным формам и без диакритических знаков в латинице. Учитываются все слова запроса, числа совпадают точно, поиск по произвольной части слова не используется. В [пересечениях](https://slakov.github.io/primeWisdom/?lang=ru#/themes) можно выбрать два текста и увидеть их общие темы. Большинство означает как минимум пять источников из восьми. Каждый источник учитывается один раз. Засчитывается только прямое согласие с конкретным советом, а не тематическое сходство. Близкие по смыслу фрагменты приводятся отдельно. Две проверки 16 декабря охватывают все 15 практических тем; критерию большинства соответствуют пять. Современное упражнение (например, пауза перед ответом) не означает, что источники предписывают именно этот приём. [Решения по фрагментам](EVIDENCE_AUDIT_2026-12-16.md). Подсчёт описывает только выбранные тексты. Подробнее о [методе](https://slakov.github.io/primeWisdom/?lang=ru#/about).

## Development

Open `index.html` directly or run `python3 -m http.server 8000` from this directory. No build step, external fonts, API keys or production dependencies are required. The root of `gh-pages` serves the same static files as `main`.

- `content.js` holds the paired Russian and English entries in `window.ATLAS`. Keep source, theme and passage IDs stable for shared links. Check each passage against the linked edition, including its numbering.
- Each theme references passages by ID in `evidence`. Use `related` with a note in each language for a near match. Use `kind: 'question'` for a shared question. The daily suggestion is drawn from practical themes by local calendar day.
- `app.js` handles rendering, filtering and navigation. The language switch remembers a preference locally when available. An explicit `?lang=en` or `?lang=ru` takes precedence. Russian is the default.
- `search.js` builds one bilingual index of source fields, passages and cited theme keywords. It uses Unicode normalization, whole-word tokens, conservative grammatical stems and selected irregular inflections, not a full morphological dictionary. It is shared by the browser and the offline tests.
- `style.css` and `assets/` provide the responsive layout and original illustrations. Update the cache versions in `index.html` when changing scripts or styles.
- Run `node check.cjs` to validate paired records, reference integrity, unique sources per comparison, translation URL formats and illustration files, as well as bilingual search regressions. This offline check does not test external server availability.
