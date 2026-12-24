// Loads the app's own TypeScript files, so the checks run on the real code and data.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cache = new Map();

export function lib(name) {
  if (cache.has(name)) return cache.get(name);
  const file = path.join(ROOT, 'lib', `${name}.ts`);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  cache.set(name, module.exports);
  new Function('module', 'exports', 'require', outputText)(module, module.exports, (id) => lib(path.basename(id)));
  cache.set(name, module.exports);
  return module.exports;
}

export const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
export const geojson = (name) => JSON.parse(read(`public/data/${name}.geojson`));

function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}
const polygons = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
export const contains = (feature, { lon, lat }) =>
  polygons(feature.geometry).some(([outer, ...holes]) => inRing(lon, lat, outer) && !holes.some((h) => inRing(lon, lat, h)));
export const points = (feature) => polygons(feature.geometry).flat(2);
