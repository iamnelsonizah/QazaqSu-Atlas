// Collects every English string the app can show, so none is left untranslated.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { ROOT, geojson, lib, read } from './load.mjs';

export const COMPONENTS = fs.readdirSync(path.join(ROOT, 'components'), { recursive: true })
  .filter((f) => f.endsWith('.tsx')).map((f) => path.join('components', f));

function fromComponent(file, add) {
  const literals = (n) => {
    if (ts.isStringLiteralLike(n)) add(n.text, file);
    else if (ts.isConditionalExpression(n)) { literals(n.whenTrue); literals(n.whenFalse); }
    else if (ts.isBinaryExpression(n)) { literals(n.left); literals(n.right); }
    else if (ts.isParenthesizedExpression(n)) literals(n.expression);
  };
  const walk = (n) => {
    if (ts.isCallExpression(n)) {
      const fn = n.expression.getText().split('.').pop();
      if (fn === 'tr' && n.arguments[1]) literals(n.arguments[1]);
      if (/^(fact|setError|setNotice|setToast|onNotice)$/.test(fn) && n.arguments[0]) literals(n.arguments[0]);
    }
    // Strings passed on to a component or table that calls tr() itself.
    if (ts.isJsxAttribute(n) && /^(title|note|unit|forecastLabel)$/.test(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer)) add(n.initializer.text, file);
    if (ts.isPropertyAssignment(n) && /^(path|use|what|elevation|label|short)$/.test(n.name.getText()) && ts.isStringLiteral(n.initializer)) add(n.initializer.text, file);
    if (ts.isVariableDeclaration(n) && n.name.getText() === 'verificationText' && n.initializer) literals(n.initializer);
    ts.forEachChild(n, walk);
  };
  walk(ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
}

/** Map of English string -> where it is used. */
export function uiStrings() {
  const found = new Map();
  const add = (text, where) => { if (text && /[A-Za-z]{2}/.test(text) && !/^[A-Z]{2}$/.test(text)) found.set(text, where); };
  COMPONENTS.forEach((f) => fromComponent(f, add));

  for (const l of lib('layers').LAYERS) [l.label, l.source, l.group, ...l.legend.map((x) => x.label)].forEach((t) => add(t, `layer ${l.id}`));
  for (const s of lib('sources').SOURCES) [s.use, s.how, s.status].forEach((t) => add(t, `source ${s.name}`));
  for (const b of lib('basemaps').BASEMAPS) add(b.label, 'basemaps');
  add(lib('basemaps').BASEMAP_PROVIDER, 'basemap provider');
  for (const u of lib('basinWater').USE_STEPS) add(u.label, 'basinWater');
  const popup = lib('popupText');
  for (const values of [popup.ROAD_CLASS, popup.ROAD_SURFACE, popup.ROAD_ONEWAY]) Object.values(values).forEach((t) => add(t, 'road popup'));
  for (const drawn of ['osm', 'naturalearth', undefined]) add(popup.riverCredit({ drawn }), 'river popup');
  for (const Hylak_id of [1, undefined]) add(popup.lakeCredit({ Hylak_id }), 'lake popup');
  for (const f of geojson('kz-adm1').features) add(f.properties.shapeName, 'region popup');
  for (const l of Object.values(lib('types').ALERT_LABEL)) add(l, 'alert levels');
  for (const s of lib('places').SORTS) add(s.label, 'sort options');
  for (const c of lib('openmeteo').CITIES) add(c.name, 'cities');
  for (const f of lib('floods').PAST_FLOODS.features) [f.properties.name, f.properties.note].forEach((t) => add(t, 'past floods'));
  for (const [type, m] of Object.entries(lib('places').TYPE_META)) [m.label, m.plural].forEach((t) => add(t, `type ${type}`));
  for (const p of lib('places').PLACES) {
    [p.source, p.lineDrawnFrom, p.sizeUnit, p.region, p.basin, ...(p.regionsCrossed?.split('; ') ?? [])].forEach((t) => add(t, p.id));
  }
  for (const [id, w] of Object.entries(lib('placeLinks').WATER_LINKS)) {
    [...(w.from ?? []), ...(Array.isArray(w.to) ? w.to : [])].filter((n) => !lib('places').placeNamed(n)).forEach((t) => add(t, `links of ${id}`));
  }
  return found;
}

/** English words in an expression that do not pass through tr(). */
function bareWords(node, add) {
  if (ts.isCallExpression(node) || ts.isPropertyAccessExpression(node)) return;
  if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) { if (/[A-Za-z]{2}/.test(node.text)) add(node.text); }
  else if (ts.isConditionalExpression(node)) { bareWords(node.whenTrue, add); bareWords(node.whenFalse, add); }
  else ts.forEachChild(node, (c) => bareWords(c, add));
}

/** English written straight into the page or a map popup, without tr(). */
export function untranslatedText() {
  const found = [];
  for (const file of COMPONENTS) {
    const walk = (n) => {
      if (ts.isJsxText(n) && /[A-Za-z]{2}/.test(n.text)) found.push(n.text.trim());
      if (ts.isJsxAttribute(n) && /^(aria-label|placeholder|alt)$/.test(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer) && n.initializer.text) found.push(n.initializer.text);
      // Map popups are built with el(tag, text) and row(root, label, value).
      if (ts.isCallExpression(n) && n.expression.getText() === 'el' && n.arguments[1]) bareWords(n.arguments[1], (t) => found.push(t));
      if (ts.isCallExpression(n) && n.expression.getText() === 'row') n.arguments.slice(1).forEach((a) => bareWords(a, (t) => found.push(t)));
      ts.forEachChild(n, walk);
    };
    walk(ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  }
  return found;
}
