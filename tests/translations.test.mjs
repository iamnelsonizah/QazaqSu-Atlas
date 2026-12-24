import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';
import { ROOT, lib, read } from './helpers/load.mjs';
import { COMPONENTS, uiStrings, untranslatedText } from './helpers/uiStrings.mjs';

const { tr } = lib('i18n');
const { PLACES } = lib('places');
const { PLACE_TEXT } = lib('placeText');

/** [English, Kazakh, Russian] rows, read from the source so that repeats are visible. */
const entries = [];
const walk = (n) => {
  if (ts.isArrayLiteralExpression(n) && n.elements.length === 2 && ts.isStringLiteralLike(n.elements[0]) && ts.isArrayLiteralExpression(n.elements[1])) {
    entries.push([n.elements[0].text, ...n.elements[1].elements.map((e) => e.text)]);
  } else ts.forEachChild(n, walk);
};
walk(ts.createSourceFile('i18n.ts', read('lib/i18n.ts'), ts.ScriptTarget.Latest, true));

const list = (problems) => assert.deepEqual(problems, []);
const known = new Set(entries.map((e) => e[0]));
const texts = [
  ...entries.map(([en, kk, ru]) => ({ id: en, en, kk, ru })),
  ...Object.entries(PLACE_TEXT).map(([id, t]) => ({ id, ...t })),
  ...PLACES.map((p) => ({ id: p.id, ...p.name })),
];

test('the translation table was read', () => assert.ok(entries.length > 400, `only ${entries.length} rows found`));

test('every string on screen has a Kazakh and Russian translation', () =>
  list([...uiStrings()].filter(([text]) => !known.has(text)).map(([text, where]) => `${where}: ${text}`)));

// Names that stay the same in every language.
const NAMES = ['QazaqSu', '° E (GloFAS, Open-Meteo).', 'Wikidata', 'OpenStreetMap', 'Kazhydromet', 'OpenStreetMap · Geofabrik Kazakhstan', 'CSV', 'GeoJSON'];
test('no other English is written straight into the page', () =>
  list(untranslatedText().filter((t) => !NAMES.includes(t))));

test('no translation is empty or repeated', () => {
  list(texts.filter((t) => !t.en?.trim() || !t.kk?.trim() || !t.ru?.trim()).map((t) => t.id));
  list(entries.map((e) => e[0]).filter((k, i, all) => all.indexOf(k) !== i));
  assert.equal(tr('kk', 'River'), entries.find((e) => e[0] === 'River')[1]);
});

test('no translation is left over from removed text', () => {
  const used = uiStrings();
  const source = [...COMPONENTS, ...fs.readdirSync(path.join(ROOT, 'lib')).filter((f) => f !== 'i18n.ts').map((f) => `lib/${f}`)].map(read).join('\n');
  list([...known].filter((k) => !used.has(k) && ![`'${k.replaceAll("'", "\\'")}'`, `"${k}"`, `\`${k}\``].some((quoted) => source.includes(quoted))));
});

test('placeholders such as {total} survive translation', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  list(texts.filter((t) => holes(t.en) !== holes(t.kk) || holes(t.en) !== holes(t.ru)).map((t) => t.id));
});

test('numbers are the same in all three languages', () => {
  // 371,000 = 371 000 and 0.7 = 0,7
  const numbers = (s, comma) => (s.replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1')
    .replace(comma ? /(\d),(?=\d{3}(?!\d))/g : /$^/g, '$1').replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d+)?/g) ?? []).sort().join(' ');
  list(texts.flatMap((t) => ['kk', 'ru'].filter((l) => numbers(t.en, true) !== numbers(t[l], false)).map((l) => `${l}: ${t.id} | ${t[l]}`)));
});

test('Kazakh and Russian words do not contain look-alike Latin letters', () =>
  list(texts.flatMap((t) => [t.kk, t.ru]).flatMap((s) => s.match(/[\p{L}]+/gu) ?? []).filter((w) => /[A-Za-z]/.test(w) && /\p{Script=Cyrillic}/u.test(w))));

// "Жетісу" is the region's official name in Russian too.
test('Russian text has no Kazakh-only letters', () =>
  list(texts.filter((t) => /[әғқңөұүһі]/i.test(t.ru.replaceAll('Жетісу', ''))).map((t) => `${t.id}: ${t.ru}`)));
