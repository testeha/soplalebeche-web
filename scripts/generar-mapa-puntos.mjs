// Genera src/data/mapa-puntos.json: la rejilla de puntos del mapamundi
// (Natural Earth, world-atlas 110m) y la posición de cada país de paises.ts.
// Se ejecuta a mano solo si cambia la lista de países:  node scripts/generar-mapa-puntos.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoNaturalEarth1, geoContains } from 'd3-geo';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-110m.json');
const feats = feature(topo, topo.objects.countries).features.filter((f) => f.id !== '010'); // sin Antártida

const W = 1000, H = 500, STEP = 6;
const proj = geoNaturalEarth1().fitExtent([[0, 0], [W, H]], { type: 'FeatureCollection', features: feats });

// code de paises.ts -> [id numérico ISO 3166, lng, lat del punto de la crónica]
const PAISES = {
  es: ['724', -2.10, 38.37], pt: ['620', -8.43, 40.21], it: ['380', 8.53, 39.71], gr: ['300', 25.16, 37.54],
  tr: ['792', 28.98, 41.01], rs: ['688', 20.45, 44.79], ma: ['504', -7.99, 31.63], cv: ['132', -24.98, 16.89],
  mw: ['454', 33.93, -9.93], tz: ['834', 39.28, -6.80], co: ['170', -75.48, 10.39], ec: ['218', -78.47, -0.18],
  br: ['076', -34.90, -8.05], ph: ['608', 120.98, 14.60],
};
const idToCode = Object.fromEntries(Object.entries(PAISES).map(([c, [id]]) => [id, c]));

const dots = [];
for (let y = STEP / 2; y < H; y += STEP) {
  for (let x = STEP / 2; x < W; x += STEP) {
    const ll = proj.invert([x, y]);
    if (!ll) continue;
    const f = feats.find((f) => geoContains(f, ll));
    if (f) dots.push([x, y, idToCode[f.id] || '']);
  }
}
const r1 = (n) => Math.round(n * 10) / 10;
const pos = Object.fromEntries(Object.entries(PAISES).map(([c, [, lng, lat]]) => [c, proj([lng, lat]).map(r1)]));
pos.madrid = proj([-3.70, 40.42]).map(r1);

fs.writeFileSync(new URL('../src/data/mapa-puntos.json', import.meta.url), JSON.stringify({ W, H, dots, pos }));
console.log(`${dots.length} puntos, ${dots.filter((d) => d[2]).length} en países con crónica`);
