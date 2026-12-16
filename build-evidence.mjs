import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { patch } from './patch-data.js';

const site = fileURLToPath(new URL('./', import.meta.url));
const nativeProfile = process.argv[2];
const matrix = process.argv[3];

function ensurePatch(source) {
  if (source.version !== patch.version || source.checksum !== patch.checksum) {
    throw Error('Le relevé natif et le patch public doivent avoir la même empreinte.');
  }
}

function publishedChecks(rows, log) {
  const results = [];
  for (const result of rows) {
    if (result.status !== 'cumul_observe') continue;
    const { values } = result;
    let detail;
    if (result.case === 'domaine') detail = {
      id: 'domaine-education', scope: 'partial',
      summary: 'Limite effective mesurée face au témoin · +' + values.places_supplementaires_plafond_effectif +
        '. Éducation IV seule · +' + values.education_niveau_4_modificateur_domaine +
        '. Le cinquième emplacement lié à Touche personnelle reste à mesurer.',
    };
    if (result.case === 'obligations') detail = {
      id: 'or-hamecons', scope: 'measured',
      summary: 'À cible solvable identique, le hameçon fort a payé ×' +
        String(values.rapport_or_fort_sur_faible_meme_cible_solvent).replace('.', ',') +
        '. Le faible a été consommé. Le fort est resté présent et momentanément indisponible.',
    };
    if (result.case === 'epee') detail = {
      id: 'guerres-par-epee', scope: 'partial',
      summary: 'Avec une guerre majeure déjà enregistrée, le moteur confirme les paramètres qui lèvent le plafond et réduisent le niveau de dévotion requis. La déclaration entière est à tester.',
    };
    if (!detail) continue;
    const excerpt = [];
    for (const source of Object.values(result.lines)) {
      const line = log[source - 1];
      if (line?.includes('CK3STRAT|case=' + result.case + '|') && line.endsWith('result=pass')) {
        excerpt.push({line: source, text: line});
      }
    }
    if (excerpt.length !== Object.keys(result.lines).length) throw Error('Extrait moteur incomplet · ' + result.case);
    results.push({...detail, status: 'pass', values, excerpt});
  }
  return results;
}

if (nativeProfile) {
  const result = JSON.parse(await readFile(join(nativeProfile, 'ck3meta-strategy-result.json'), 'utf8'));
  ensurePatch(result.scenario);
  const log = (await readFile(join(nativeProfile, 'logs', 'debug.log'), 'utf8')).split(/\r?\n/);
  const measurements = publishedChecks(result.measurements, log);
  const published = {
    version: patch.version, checksum: patch.checksum,
    scenario: {bookmark: result.scenario.bookmark, seed: result.scenario.seed},
    source: 'logs/debug.log',
    description: 'Assertions et interactions natives dans un profil de test local. Les états initiaux sont préparés par script.',
    measurements,
  };
  await writeFile(join(site, 'data', 'engine-addendum.json'), JSON.stringify(published, null, 2) + '\n', 'utf8');
  console.log(measurements.length + ' essais publiables avec extraits du journal natif');
}

if (matrix) {
  const index = JSON.parse(await readFile(matrix, 'utf8'));
  if (index.version !== patch.version || !index.fingerprint.startsWith(patch.fingerprint)) throw Error('Matrice d’un autre patch.');
  const profiles = new Map(index.profiles.map(row => [row.id, row.name || row.id]));
  const statistics = {};
  let total = 0;
  for (const [key, groups] of Object.entries(index.stat_pairs)) {
    const choices = [];
    const seen = new Set();
    for (const list of Object.values(groups)) {
      for (const example of list.slice(0, 3)) {
        const pair = [example.left, example.right].sort().join(':');
        if (seen.has(pair)) continue;
        seen.add(pair);
        const [left, right] = example.sources;
        choices.push({
          left: profiles.get(example.left), right: profiles.get(example.right),
          amount: example.amount, unit: example.unit, area: example.area,
          refs: [left, right].map(source => ({path: source.file, line: source.line})),
        });
      }
    }
    if (!choices.length) continue;
    statistics[key] = choices;
    total += choices.length;
  }
  await writeFile(join(site, 'data', 'cumuls.json'),
    JSON.stringify({version: patch.version, fingerprint: patch.fingerprint, total, statistics}) + '\n', 'utf8');
  console.log(total + ' pistes additives de la matrice, réparties sur ' + Object.keys(statistics).length + ' mécaniques');
}
