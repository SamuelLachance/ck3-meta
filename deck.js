import { slides as coreSlides, editorialPatch, editorialFingerprint } from './deck-content.js';
import { extraSlides } from './deck-extra.js';
import { rulesSlides } from './deck-rules.js';
import { panels } from './atlas-panels.js';
import { strategies } from './strategies.js';
import { patch } from './patch-data.js';
import { renderTheory } from './theory.js';
import { metaFingerprint, metaTiers, metaVerdicts } from './meta-verdicts.js';
import { renderRankIndex } from './rank-index.js';
import { renderLoopProjections } from './loop-projections.js';

const slides = [...coreSlides, ...extraSlides, ...rulesSlides];
const byId = id => document.getElementById(id);
const stage = byId('deck');
const outline = byId('outline');
const next = byId('next');
const prev = byId('prev');
const number = new Intl.NumberFormat('fr-CA');
let dataRequest;
let pairRequest;

function node(tag, classes, value) {
  const element = document.createElement(tag);
  if (classes) element.className = classes;
  if (value !== undefined && value !== null) element.textContent = String(value);
  return element;
}

function link(label, url) {
  const target = node('a', '', label);
  target.href = url;
  return target;
}

function cards(data) {
  const collection = node('div', 'cards');
  for (const row of data || []) {
    const item = node('article', 'card');
    if (row.label) item.append(node('small', '', row.label));
    item.append(node('h2', '', row.title), node('p', '', row.body));
    collection.append(item);
  }
  return collection;
}

function tierGroups(tiers) {
  const collection = node('div', 'tiers');
  for (const tier of tiers || []) {
    const item = node('article', 'tier');
    item.dataset.rank = tier.rank;
    const heading = node('div', 'rank-line');
    heading.append(node('span', 'rank', tier.rank), node('h2', '', tier.label));
    const entries = node('ul');
    for (const data of tier.entries || []) {
      const entry = node('li');
      entry.append(node('h3', '', data.title), node('p', '', data.body));
      entries.append(entry);
    }
    item.append(heading, entries);
    collection.append(item);
  }
  return collection;
}

function evidenceMark(data) {
  const item = node('section', 'evidence');
  item.dataset.status = data.status || (data.label.toLowerCase().includes('moteur') ? 'moteur' : 'piste');
  item.append(node('small', '', data.label), node('p', '', data.body));
  return item;
}

function stepList(slide) {
  const container = node('div', 'combo-grid');
  const steps = node('ol', 'steps');
  for (const text of slide.steps || []) {
    const step = node('li', 'step');
    step.append(node('p', '', text));
    steps.append(step);
  }
  const aside = node('aside', 'combo-aside');
  if (slide.evidence) aside.append(evidenceMark(slide.evidence));
  if (slide.conditions?.length) {
    const conditions = node('section', 'condition');
    const list = node('ul');
    slide.conditions.forEach(text => list.append(node('li', '', text)));
    conditions.append(node('div', 'conditions-title', 'Avant de te lancer'), list);
    aside.append(conditions);
  }
  container.append(steps, aside);
  return container;
}

function referenceList(sources) {
  const details = node('details', 'refs');
  details.append(node('summary', '', 'Sources et repères du jeu'));
  const list = node('ul');
  for (const reference of sources) {
    const item = node('li');
    if (reference.label) item.append(node('span', '', reference.label), ' · ');
    item.append(node('code', '', reference.path + (reference.line ? ':' + reference.line : '')));
    list.append(item);
  }
  details.append(list);
  return details;
}

function numberOrDash(value) {
  return Number.isFinite(value) ? number.format(value) : '—';
}

function profilesData() {
  if (!dataRequest) {
    dataRequest = fetch('./data/profiles.json')
      .then(response => {
        if (!response.ok) throw Error('profils');
        return response.json();
      })
      .then(result => Array.isArray(result) ? result : result.profiles);
  }
  return dataRequest;
}

function pairsData() {
  if (!pairRequest) {
    pairRequest = fetch('./data/synergy-index.json').then(async response => {
      if (!response.ok) throw Error('matrice');
      const data = await response.json();
      const bytes = Uint8Array.from(atob(data.matrix_zlib_base64), letter => letter.charCodeAt(0));
      const decoded = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
      return { order: new Map(data.matrix_order.map((id, index) => [id, index])), flags: data.flags, cells: new Uint8Array(decoded) };
    });
  }
  return pairRequest;
}

function labelsFor(flags, bitfield) {
  return Object.entries(flags).filter(([bit]) => Number(bit) & bitfield).map(([, label]) => label);
}

function makeSelect(id, label) {
  const wrap = node('label', '', label + ' ');
  const control = node('select');
  control.id = id;
  wrap.htmlFor = id;
  wrap.append(control);
  return [wrap, control];
}

function profileDetails() {
  const details = node('details', 'refs');
  details.append(node('summary', '', 'Comparer deux profils culturels, religieux ou politiques'));
  const body = node('div', 'condition');
  const notice = node('p', '', 'Choisis deux composantes. La matrice affiche les bonus communs, les liens et les incompatibilités reconnues.');
  body.append(notice);
  details.append(body);
  let started = false;
  details.addEventListener('toggle', async () => {
    if (!details.open || started) return;
    started = true;
    try {
      const [profiles, matrix] = await Promise.all([profilesData(), pairsData()]);
      const byKey = new Map(profiles.map(item => [item.id, item]));
      const group = node('div', 'profile-tool');
      const [firstLabel, first] = makeSelect('profile-first', 'Premier profil');
      const [secondLabel, second] = makeSelect('profile-second', 'Second profil');
      const output = node('div', 'profile-output');
      output.setAttribute('aria-live', 'polite');
      const choices = profiles.filter(item => matrix.order.has(item.id)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
      const groups = new Map();
      for (const item of choices) {
        if (!groups.has(item.kind)) groups.set(item.kind, []);
        groups.get(item.kind).push(item);
      }
      const groupsLabels = {
        culture: 'Cultures', tradition: 'Traditions', pillar: 'Piliers', innovation: 'Innovations',
        faith: 'Fois', religion: 'Religions', rite: 'Rites', tenet: 'Principes de foi', doctrine: 'Doctrines',
        government: 'Gouvernements', law: 'Lois', focus: 'Intérêts', lifestyle_perk: 'Atouts', dynasty_legacy: 'Paliers d’héritages',
        trait: 'Traits', activity: 'Activités', travel_option: 'Voyages', regiment: 'Hommes d’armes',
        orientation: 'Orientations', sex: 'Sexes', title_rank: 'Rangs de titres', fame_rank: 'Renommée personnelle',
        devotion_rank: 'Dévotion', dynasty_track: 'Branches d’héritages', legitimacy: 'Légitimité',
        court_position: 'Postes de cour', trade_good: 'Marchandises', scheme: 'Complots',
      };
      for (const [kind, entries] of [...groups.entries()].sort(([a], [b]) => (groupsLabels[a] || a).localeCompare(groupsLabels[b] || b, 'fr'))) {
        for (const select of [first, second]) {
          const family = node('optgroup');
          family.label = groupsLabels[kind] || kind;
          for (const entry of entries) {
            const option = node('option', '', entry.name);
            option.value = entry.id;
            family.append(option);
          }
          select.append(family);
        }
      }
      function evaluate() {
        const left = byKey.get(first.value);
        const right = byKey.get(second.value);
        output.replaceChildren();
        if (!left || !right || left.id === right.id) {
          output.append(node('p', '', 'Sélectionne deux profils différents.'));
          return;
        }
        const [a, b] = [matrix.order.get(left.id), matrix.order.get(right.id)].sort((x, y) => x - y);
        const offset = a * (2 * matrix.order.size - a - 1) / 2 + b - a - 1;
        const badges = labelsFor(matrix.flags, matrix.cells[offset]);
        const common = (left.positive || []).filter(key => right.positive?.includes(key));
        output.append(node('p', '', badges.length ? badges.join(' · ') : 'Aucun lien reconnu dans les scripts indexés.'));
        if (common.length) output.append(node('p', '', 'Bonus communs · ' + common.slice(0, 20).join(', ')));
        const source = node('p', '', [left.source, right.source].filter(Boolean).join(' · '));
        output.append(source);
        for (const profile of [left, right]) {
          for (const rule of (profile.mechanics || []).slice(0, 3)) {
            output.append(node('p', '', [rule.note, rule.source].filter(Boolean).join(' · ')));
          }
          if (!profile.starts) continue;
          for (const [date, options] of Object.entries(profile.starts)) {
            const selected = options.no_dlc || options.all_declared_dlc_features;
            if (!selected || !selected.tenets.length) continue;
            const names = selected.tenets.map(id => byKey.get(id)?.name || id);
            output.append(node('p', '', profile.name + ' · ' + date.split('.')[0] + ' · ' + names.join(', ')));
          }
        }
      }
      first.value = matrix.order.has('tradition/tradition_only_the_strong') ? 'tradition/tradition_only_the_strong' : choices[0].id;
      second.value = matrix.order.has('tenet/tenet_unrelenting_faith') ? 'tenet/tenet_unrelenting_faith' : choices[1].id;
      first.addEventListener('change', evaluate);
      second.addEventListener('change', evaluate);
      group.append(firstLabel, secondLabel);
      body.append(group, output);
      evaluate();
    } catch {
      body.append(node('p', '', 'Les données de comparaison sont momentanément indisponibles. Les fichiers de couverture restent téléchargeables.'));
    }
  });
  return details;
}

function coverageBlock() {
  const result = node('div', 'coverage-links');
  const statistics = [
    { label: 'Comparées explicitement', title: numberOrDash(patch.matrixPairs), body: numberOrDash(patch.matrixProfiles) + ' profils de règles, cultures, rites et choix du souverain.' },
    { label: 'Scripts et moteur', title: numberOrDash(patch.observations), body: 'Observations relevées dans ' + numberOrDash(patch.sourceFiles) + ' fichiers suivis.' },
    { label: 'Actions interrogeables', title: numberOrDash(patch.actionDefinitions), body: 'Définitions avec effets ou relations. Leur univers de paires est conservé sous forme d’index.' },
  ];
  const types = patch.keyCounts || {};
  const split = node('p', 'subtitle', [
    ['culture', 'cultures'], ['tradition', 'traditions'], ['religion', 'religions'], ['faith', 'fois'],
    ['rite', 'rites'], ['doctrine', 'doctrines'], ['tenet', 'principes de foi'], ['trait', 'traits'],
    ['lifestyle_perk', 'atouts'], ['activity', 'activités'], ['regiment', 'types d’hommes d’armes'],
    ['dynasty_legacy', 'paliers d’héritages'], ['title_rank', 'rangs de titre'],
  ].filter(([key]) => types[key]).map(([key, label]) => numberOrDash(types[key]) + ' ' + label).join(' · '));
  result.append(link('Profils complets', './data/profiles.json'), link('Couverture par domaine', './data/coverage.json'),
    link('Index des actions', './data/actions.csv'), link('Relevés du moteur', './data/engine-evidence.json'));
  return [cards(statistics), split, profileDetails(), result];
}


const categories = [
  ['tout', 'Tout'], ['guerre', 'Guerre'], ['economie', 'Économie'], ['pouvoir', 'Pouvoir'],
  ['dynastie', 'Dynastie'], ['culture', 'Culture et foi'], ['activites', 'Activités'], ['sans-terre', 'Sans terre'],
];
const names = new Map(categories);
const sectionNames = {synthese: 'Tier list', puissance: 'Guerre', royaume: 'Royaume', personnages: 'Personnages', catalogue: 'Catalogue'};
const panelArt = {synthese: 0, puissance: 0, royaume: 1, personnages: 2, catalogue: 3};
const groupsByPanel = {
  synthese: ['guerre', 'economie', 'pouvoir', 'dynastie', 'culture', 'activites', 'sans-terre'],
  puissance: ['guerre', 'culture'],
  royaume: ['economie', 'activites', 'sans-terre'],
  personnages: ['pouvoir', 'dynastie', 'culture'],
};
const panelByGroup = {guerre: 'puissance', economie: 'royaume', pouvoir: 'personnages', dynastie: 'personnages', culture: 'personnages', activites: 'royaume', 'sans-terre': 'royaume'};
const archiveHome = new Map(panels.flatMap(panel => panel.sections.flatMap(section => section.ids.map(id => [id, panel.id]))));
const byStrategy = new Map(strategies.map(item => [item.id, item]));
const currentVerdicts = patch.fingerprint === metaFingerprint ? metaVerdicts : [];
const byVerdict = new Map(currentVerdicts.map(item => [item.id, item]));
const byLegacy = new Map(slides.map(item => [item.id, item]));
const aliases = {
  man: 'construction-locale-man', chevaliers: 'chevaliers-elite', camp: 'camp-or-batailles',
  rites: 'grands-rites-en-reseau', influence: 'influence-a-la-cour',
  'errance-prosperite': 'errance-par-comte', 'tactiques-voyage': 'tactiques-monuments',
};
const statusNames = {partiel: 'Portée mesurée', script: 'Script', essai: 'À tester'};
const tiers = {S: 'Prioritaire', A: 'Fort', B: 'Situatif'};
const evidence = new Map();
const auditedCases = new Map();
const measuredFindings = new Map();
let productionAudit;
const detailPage = document.body.dataset.detailId || '';
const buildMatches = patch.version === editorialPatch && patch.fingerprint === editorialFingerprint;
let candidateRequest;
let activeRoute = null;
let lastRoute = '';

function art(value, classes) {
  const item = node('span', 'art ' + classes);
  item.dataset.art = value;
  item.setAttribute('aria-hidden', 'true');
  return item;
}

function badge(status) {
  const item = node('span', 'status-badge');
  item.dataset.status = status;
  item.append(node('span', 'legend-dot'), statusNames[status] || statusNames.essai);
  return item;
}

function proofStatus(item) {
  if (auditedCases.has(item.id)) return 'partiel';
  if (!buildMatches) return 'essai';
  const legacyMeasure = evidence.has(item.id) || (item.id === 'chevaliers-elite' && Number.isFinite(patch.engineKnightPoints));
  if (!productionAudit && legacyMeasure) return 'partiel';
  return ['moteur', 'partiel', 'essai'].includes(item.status) ? 'essai' : 'script';
}

function panelHref(panel, filter = '') {
  return './#' + panel + (filter && filter !== 'tout' ? '/' + filter : '');
}

function strategyHref(id) {
  return './synergies/' + id + '/';
}

function findingHref(id) {
  return './#mesure/' + id;
}

function banner({title, subtitle, kicker, picture, strategy, parent, aside}) {
  const header = node('header', 'page-banner' + (strategy ? ' sheet-banner' : ''));
  const copy = node('div', 'banner-copy');
  if (strategy) {
    const links = node('div', 'sheet-links');
    const back = link('← ' + sectionNames[parent], panelHref(parent));
    back.className = 'back-link';
    const chip = node('b', 'rank-chip', strategy.rank);
    chip.dataset.rank = strategy.rank;
    links.append(back, chip, badge(proofStatus(strategy)));
    copy.append(links);
  } else {
    copy.append(node('span', 'kicker', kicker));
  }
  const heading = node('h1', '', title);
  heading.id = 'page-title';
  copy.append(heading);
  if (strategy) copy.append(node('p', 'sheet-metric', strategy.metric));
  if (subtitle) copy.append(node('p', '', subtitle));
  header.append(art(picture, 'banner-art'), copy);
  if (aside) header.append(aside);
  return header;
}

function folio(className) {
  const article = node('article', className);
  article.setAttribute('aria-labelledby', 'page-title');
  if (!buildMatches) {
    const notice = node('p', 'notice', 'Les données sont au patch ' + patch.version + '. Les rangs éditoriaux datent du patch ' + editorialPatch + '.');
    notice.setAttribute('role', 'note');
    article.append(notice);
  }
  return article;
}

function compactCard(strategy) {
  const anchor = link('', strategyHref(strategy.id));
  anchor.className = 'tier-card';
  anchor.dataset.strategy = strategy.id;
  anchor.setAttribute('aria-label', strategy.title + '. Rang ' + strategy.rank + '. ' + strategy.metric);
  const thumb = art(strategy.art, 'tier-card-thumb');
  thumb.append(badge(proofStatus(strategy)));
  const body = node('div', 'tier-card-copy');
  body.append(node('h3', '', strategy.title), node('p', 'card-metric', strategy.metric));
  anchor.append(thumb, body);
  return anchor;
}

function metaBoard() {
  const section = node('section', 'meta-board');
  const intro = node('div', 'meta-intro');
  intro.append(node('h2', '', 'Stratégies classées de S à F'),
    node('p', '', 'Le rang tient compte du bénéfice, du délai, des coûts et du contexte décrit dans chaque fiche.'));
  const shortcuts = node('div', 'coverage-links meta-shortcuts');
  shortcuts.append(link('Classement calculé de toutes les pistes recensées', '#classement/calcule'),
    link('Simulations de boucles à partir des archives', '#classement/simulations'));
  intro.append(shortcuts);
  const filters = node('div', 'theory-controls meta-filters');
  const [domainLabel, domain] = makeSelect('meta-domain', 'Domaine');
  const [rankLabel, tier] = makeSelect('meta-tier', 'Rang');
  domain.setAttribute('aria-label', 'Domaine du plan');
  tier.setAttribute('aria-label', 'Rang du plan');
  for (const [key, label] of categories) domain.append(new Option(label, key));
  tier.append(new Option('Tous', 'tout'));
  for (const [rank, label] of Object.entries(metaTiers)) tier.append(new Option(rank + ' · ' + label, rank));
  const searchLabel = node('label', '', 'Stratégie ou objectif');
  const search = node('input');
  search.type = 'search';
  searchLabel.append(search);
  filters.append(domainLabel, rankLabel, searchLabel);
  const status = node('p', 'meta-count');
  status.setAttribute('role', 'status');
  const rows = node('div');
  section.append(intro, filters, status, rows);
  const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function render() {
    const terms = fold(search.value).trim().split(/\s+/).filter(Boolean);
    const visible = currentVerdicts.filter(entry => (domain.value === 'tout' || entry.category === domain.value) &&
      (tier.value === 'tout' || entry.rank === tier.value) &&
      terms.every(term => fold([entry.title, entry.situation, entry.metric, entry.judge].join(' ')).includes(term)));
    status.textContent = number.format(visible.length) + ' fiches sur ' + number.format(currentVerdicts.length);
    rows.replaceChildren();
    for (const [rank, label] of Object.entries(metaTiers)) {
      const matches = visible.filter(entry => entry.rank === rank);
      if (!matches.length) continue;
      const row = node('section', 'tier-row');
      row.dataset.rank = rank;
      row.setAttribute('aria-label', 'Rang ' + rank + ' · ' + label);
      const heading = node('h3', 'rank-meta');
      heading.append(node('strong', '', rank), node('small', '', label));
      const pile = node('div', 'tier-cards');
      for (const verdict of matches) {
        const card = link('', '#meta/' + verdict.id);
        card.className = 'tier-card meta-card';
        const copy = node('div', 'tier-card-copy');
        copy.append(node('span', 'meta-situation', verdict.situation), node('h4', '', verdict.title),
          node('p', 'card-metric', verdict.metric));
        card.append(art(verdict.art, 'tier-card-thumb'), copy);
        pile.append(card);
      }
      row.append(heading, pile);
      rows.append(row);
    }
  }
  domain.addEventListener('change', render);
  tier.addEventListener('change', render);
  search.addEventListener('input', render);
  render();
  return section;
}

function measuredCards() {
  const section = node('section', 'combo-section');
  section.append(node('h2', '', 'Résultats vérifiés'));
  const cards = node('div', 'tier-cards');
  for (const row of measuredFindings.values()) {
    const card = link('', findingHref(row.id));
    card.className = 'tier-card';
    const thumb = art(panelArt.personnages, 'tier-card-thumb');
    const copy = node('div', 'tier-card-copy');
    copy.append(node('h3', '', row.title), node('p', 'card-metric', row.summary));
    card.append(thumb, copy);
    cards.append(card);
  }
  section.append(cards);
  return section;
}

function routeLegend() {
  const legend = node('div', 'route-legend');
  for (const [label, status] of [['Portée mesurée', 'partiel'], ['Observé dans les scripts', 'script'], ['Essai requis', 'essai']]) {
    const item = node('span', '', '');
    item.dataset.status = status;
    item.append(node('span', 'legend-dot'), label);
    legend.append(item);
  }
  return legend;
}

function renderTierBoard(panelId, selected) {
  const available = groupsByPanel[panelId];
  const active = available.includes(selected) ? selected : 'tout';
  const wrapper = node('section', 'tier-board');
  const filterbar = node('div', 'filterbar');
  const filters = node('nav', 'subnav');
  filters.setAttribute('aria-label', 'Filtrer les synergies');
  for (const [id, label] of categories.filter(([id]) => id === 'tout' || available.includes(id))) {
    const item = link(label, panelHref(panelId, id));
    if (id === active) item.setAttribute('aria-current', 'page');
    filters.append(item);
  }
  filterbar.append(filters, routeLegend());
  wrapper.append(filterbar);
  const visible = strategies.filter(strategy => available.includes(strategy.group) && (active === 'tout' || strategy.group === active));
  const lanes = node('div', 'lanes');
  for (const [rank, label] of Object.entries(tiers)) {
    const matches = visible.filter(entry => entry.rank === rank);
    if (!matches.length) continue;
    const row = node('section', 'tier-row');
    row.dataset.rank = rank;
    row.setAttribute('aria-label', 'Rang ' + rank + ' · ' + label);
    const rankMeta = node('h2', 'rank-meta');
    rankMeta.append(node('strong', '', rank), node('small', '', label));
    const pile = node('div', 'tier-cards');
    matches.forEach(entry => pile.append(compactCard(entry)));
    row.append(rankMeta, pile);
    lanes.append(row);
  }
  wrapper.append(visible.length ? lanes : node('p', 'no-results', 'Aucune fiche publiée dans cette catégorie.'));
  return wrapper;
}

function archiveLinks(panelsToShow, singleSection = false) {
  const section = node('section', 'archive');
  section.id = 'documentation';
  section.append(node('h2', '', panelsToShow.length > 1 ? 'Toutes les fiches de référence' : 'Fiches de référence'));
  const rows = node('div', 'archive-rows');
  for (const panel of panelsToShow) {
    const groups = singleSection ? [{title: sectionNames[panel.id], ids: panel.sections.flatMap(row => row.ids)}] : panel.sections;
    for (const entry of groups) {
      const group = node('div', 'archive-group');
      group.append(node('h3', '', entry.title));
      for (const id of entry.ids) {
        const sheet = byLegacy.get(id);
        if (sheet) group.append(link(sheet.title, './#fiche/' + id));
      }
      rows.append(group);
    }
  }
  section.append(rows);
  return section;
}

function candidateBrowser() {
  const details = node('details', 'refs');
  details.append(node('summary', '', 'Explorer les pistes additives de la matrice'));
  let started = false;
  details.addEventListener('toggle', async () => {
    if (!details.open || started) return;
    started = true;
    const body = node('div', 'condition');
    details.append(body);
    try {
      candidateRequest ||= fetch('./data/cumuls.json').then(response => {
        if (!response.ok) throw Error('pistes indisponibles');
        return response.json();
      });
      const data = await candidateRequest;
      if (data.fingerprint !== patch.fingerprint) throw Error('pistes en attente de mise à jour');
      const mechanicLabels = {
        knight_effectiveness_mult: 'Efficacité des chevaliers', build_gold_cost: 'Coût de construction',
        cultural_head_fascination_mult: 'Fascination culturelle', domain_limit: 'Limite de domaine',
        control_baseline_add: 'Contrôle de référence', scheme_phase_duration_mult: 'Durée des phases de complot',
      };
      const label = key => mechanicLabels[key] || key;
      const [selectorLabel, selector] = makeSelect('candidate-stat', 'Mécanique');
      const bar = node('div', 'profile-tool');
      bar.append(selectorLabel);
      const display = node('div', 'profile-output');
      display.setAttribute('aria-live', 'polite');
      const ordered = Object.keys(data.statistics).sort((a, b) => label(a).localeCompare(label(b), 'fr'));
      for (const key of ordered) {
        const option = node('option', '', label(key));
        option.value = key;
        selector.append(option);
      }
      if (Object.hasOwn(data.statistics, 'knight_effectiveness_mult')) selector.value = 'knight_effectiveness_mult';
      function showCandidates() {
        const rows = data.statistics[selector.value] || [];
        const list = node('ul');
        for (const row of rows) {
          const numeric = (row.amount > 0 ? '+' : '') + numberOrDash(row.amount) + (row.unit ? ' ' + row.unit : '');
          const entry = node('li', '', (row.left || 'Profil') + ' + ' + (row.right || 'Profil') + ' · ' + numeric);
          const sources = row.refs.map(item => item.path + ':' + item.line).join(' · ');
          entry.append(node('small', 'candidate-source', sources));
          list.append(entry);
        }
        display.replaceChildren(list);
      }
      selector.addEventListener('change', showCandidates);
      body.append(node('p', '', numberOrDash(data.total) + ' pistes de cumul. Les sommes supposent que les deux effets touchent le même bénéficiaire.'), bar, display);
      showCandidates();
    } catch {
      body.append(node('p', '', 'Le relevé des pistes n’est pas disponible pour ce patch.'));
    }
  });
  return details;
}

function renderData() {
  const section = node('section', 'index-data');
  section.append(node('h2', '', 'Inventaire et comparateur'));
  const theory = link('Ouvrir la base théorique', '#theories');
  theory.className = 'button theory-entry';
  section.append(theory);
  const stats = node('div', 'stats');
  for (const [value, label] of [
    [patch.matrixPairs, 'paires de profils examinées'],
    [patch.actionDefinitions, 'définitions d’action indexées'],
    [patch.engineKnightPoints, 'points d’efficacité mesurés pour la chevalerie'],
  ]) {
    const item = node('div', 'stat');
    item.append(node('strong', '', numberOrDash(value)), node('small', '', label));
    stats.append(item);
  }
  section.append(stats, profileDetails(), candidateBrowser());
  const documents = node('div', 'coverage-links');
  for (const [label, address] of [
    ['Matrice des profils', './data/profiles.json'], ['Couverture par domaine', './data/coverage.json'],
    ['Index des actions', './data/actions.csv'], ['Preuves du moteur', './data/engine-evidence.json'],
  ]) documents.append(link(label, address));
  if (productionAudit) {
    section.append(node('p', '', numberOrDash(productionAudit.measures.length) + ' cas relus dans les journaux du moteur · ' +
      numberOrDash(productionAudit.queues.returns) + ' retours du graphe à examiner en partie.'));
    const surveys = productionAudit.surveys || {};
    const coverage = [
      [surveys.decision?.checks, 'conditions de décision'], [surveys.interaction?.checks, 'contrôles d’interaction'],
      [surveys.interaction?.activity_checks, 'contrôles d’activité'], [surveys.building?.checks, 'contrôles de construction'],
    ].filter(([value]) => Number.isSafeInteger(value) && value > 0);
    if (coverage.length) section.append(node('p', '', coverage.map(([value, label]) => `${number.format(value)} ${label}`).join(' · ')));
    documents.append(link('Audit et portées mesurées', './data/production-audit.json'));
  }
  if (evidence.size) documents.append(link('Essais moteur précédents', './data/engine-addendum.json'));
  section.append(documents);
  return section;
}

function renderPanel(id, selected) {
  const panel = panels.find(item => item.id === id);
  const article = folio('screen');
  const headline = id === 'synthese' ? 'La méta de CK3' : id === 'catalogue' ? 'Le catalogue du patch' : {
    puissance: 'Guerre et armées', royaume: 'Économie et royaume', personnages: 'Personnages et pouvoir',
  }[id];
  const hints = {
    synthese: currentVerdicts.length ? 'Domaine productif et armée de métier par défaut. Par l’épée pour les grandes conquêtes. Hæsteinn pour attaquer dès 867.' :
      'Classement du patch · Choisis une catégorie ou ouvre une fiche.',
    puissance: 'Chevaliers, régiments, sièges et expansion.',
    royaume: 'Revenus, constructions, commerce et activités.',
    personnages: 'Culture, foi, intrigue, succession et héritages.',
    catalogue: 'Profils, comparateur, sources et dossiers complets.',
  };
  const aside = node('div', 'banner-note');
  const total = id === 'catalogue' ? patch.matrixPairs : id === 'synthese' && currentVerdicts.length ? currentVerdicts.length : strategies.length;
  aside.append(node('strong', '', numberOrDash(total)),
    node('span', '', id === 'catalogue' ? 'paires examinées' : 'stratégies classées'));
  article.append(banner({title: headline, subtitle: hints[id], kicker: patch.label + ' · ' + patch.version, picture: panelArt[id], aside}));
  if (id === 'catalogue') article.append(renderData(), archiveLinks(panels, true));
  else {
    if (id === 'synthese' && selected === 'tout') {
      if (currentVerdicts.length) article.append(metaBoard());
      const theory = link('Ouvrir la base de recherche', '#theories');
      theory.className = 'button theory-entry theory-home';
      article.append(theory);
    }
    article.append(renderTierBoard(id, selected));
    if (id === 'synthese' && selected === 'tout' && measuredFindings.size) article.append(measuredCards());
    if (id !== 'synthese') article.append(archiveLinks([panel]));
  }
  return article;
}

function pointsSection(title, values, ordered = false) {
  const section = node('section', 'combo-section');
  section.append(node('h2', '', title));
  const list = node(ordered ? 'ol' : 'ul');
  for (const item of values) list.append(node('li', '', item));
  section.append(list);
  return section;
}

function measuredSheet(id) {
  const finding = measuredFindings.get(id);
  const receipt = productionAudit?.measures.find(item => item.id === id);
  const article = folio('screen');
  const back = link('← Tier list', panelHref('synthese'));
  back.className = 'back-link';
  article.append(banner({title: finding?.title || receipt?.title || 'Mesure indisponible', subtitle: finding?.summary || receipt?.label,
    kicker: patch.label + ' · ' + patch.version, picture: panelArt.personnages, aside: back}));
  if (finding) {
    article.append(pointsSection('Résultats', finding.facts), pointsSection('Portée des preuves', [finding.scope]));
  } else if (receipt) {
    article.append(pointsSection('Portée de l’essai', [receipt.scope, ...(receipt.notes || [])]));
    for (const [phase, step] of Object.entries(receipt.steps || {})) {
      const values = Object.entries(step.values || {}).map(([key, value]) =>
        key.replaceAll('_', ' ') + ' · ' + (typeof value === 'number' ? number.format(value) : value));
      const checks = Object.entries(step.checks || {}).map(([key, value]) =>
        key.replaceAll('_', ' ') + ' · ' + (value === 'pass' ? 'confirmé' : value === 'fail' ? 'échoué' : value));
      if (values.length || checks.length) article.append(pointsSection(phase.replace(/[_-]/g, ' '), [...values, ...checks]));
    }
  }
  return article;
}

function metaSheet(id) {
  const verdict = byVerdict.get(id);
  const article = folio('sheet');
  const back = link('← Tier list', panelHref('synthese'));
  back.className = 'back-link';
  article.append(banner({title: verdict.title, subtitle: verdict.metric,
    kicker: 'Rang ' + verdict.rank + ' · ' + verdict.situation, picture: verdict.art, aside: back}));
  const body = node('div', 'sheet-body');
  const decision = node('section', 'combo-section');
  decision.append(node('h2', '', 'Verdict'), node('p', '', verdict.judge));
  const evidence = node('section', 'combo-section');
  evidence.append(node('h2', '', 'Conditions et résultats'), node('p', '', verdict.gates), node('p', '', verdict.evidence));
  body.append(decision, pointsSection('Ordre des actions', verdict.order, true), evidence);
  const references = node('section', 'reference-group');
  references.append(referenceList(verdict.sources.map(source => {
    const [path, line] = source.split(':');
    return {path, line};
  })));
  const further = node('div', 'coverage-links');
  for (const [label, href] of verdict.links) further.append(link(label, href));
  references.append(further);
  article.append(body, references);
  return article;
}

function verification(strategy) {
  const measured = evidence.get(strategy.id);
  const audited = auditedCases.get(strategy.id);
  let points = [...(strategy.checks || [])];
  if (audited?.scope) points = [audited.scope, ...points];
  else if (buildMatches && !productionAudit && measured?.summary) points = [measured.summary, ...points];
  return points;
}

function strategySheet(id) {
  const strategy = byStrategy.get(id);
  const parent = panelByGroup[strategy.group];
  const article = folio('sheet');
  article.append(banner({title: strategy.title, subtitle: strategy.note, picture: strategy.art, strategy, parent}));
  const body = node('div', 'sheet-body');
  if (strategy.steps?.length) body.append(pointsSection('Étapes', strategy.steps, true));
  if (strategy.gates?.length) body.append(pointsSection('Conditions', strategy.gates));
  const checks = verification(strategy);
  if (checks.length) body.append(pointsSection('Vérification', checks));
  article.append(body);
  const references = node('section', 'reference-group');
  if (strategy.sources?.length) references.append(referenceList(strategy.sources));
  if (strategy.archives?.length) {
    const documents = node('div', 'coverage-links');
    strategy.archives.forEach(id => {
      const info = byLegacy.get(id);
      if (info) documents.append(link(info.title + ' · fiche complète', './#fiche/' + id));
    });
    references.append(documents);
  }
  if (auditedCases.has(strategy.id)) {
    references.append(link('Mesure et références vérifiées', './data/production-audit.json'));
  }
  if (evidence.has(strategy.id)) {
    const raw = node('details', 'refs');
    raw.append(node('summary', '', 'Voir le journal du moteur'));
    const extract = evidence.get(strategy.id).excerpt || [];
    raw.append(node('pre', 'engine-log', extract.map(row => row.line + '  ' + row.text).join('\n')));
    references.append(raw, link('Données du test moteur', './data/engine-addendum.json'));
  } else if (strategy.id === 'chevaliers-elite') {
    references.append(link('Données du test moteur', './data/engine-evidence.json'));
  }
  const related = strategies.filter(s => s.id !== id && s.group === strategy.group).slice(0, 4);
  if (related.length) {
    const links = node('div', 'coverage-links');
    related.forEach(s => links.append(link(s.title, strategyHref(s.id))));
    references.append(node('h2', '', 'Voir aussi'), links);
  }
  article.append(references);
  return article;
}

function legacySheet(id) {
  const slide = byLegacy.get(id);
  const parent = archiveHome.get(id) || 'catalogue';
  const article = folio('sheet');
  const title = banner({title: slide.title, subtitle: slide.subtitle, kicker: 'Fiche de référence', picture: panelArt[parent]});
  const back = link('← ' + sectionNames[parent], panelHref(parent));
  back.className = 'back-link';
  title.querySelector('.banner-copy').prepend(back);
  const content = node('section', 'index-data');
  if (slide.type === 'tiers') content.append(tierGroups(slide.tiers));
  if (slide.type === 'combo') content.append(stepList(slide));
  if (slide.cards?.length) content.append(cards(slide.cards));
  if (slide.type === 'coverage') content.append(...coverageBlock());
  if (slide.evidence && slide.type !== 'combo') content.append(evidenceMark(slide.evidence));
  if (slide.sources?.length) content.append(referenceList(slide.sources));
  article.append(title, content);
  return article;
}

function fullRankSheet(route) {
  const article = folio('screen');
  const isSimulation = route.view === 'simulations';
  const back = link('← Stratégies détaillées', panelHref('synthese'));
  back.className = 'back-link';
  article.append(banner({title: isSimulation ? 'Simulations de boucles' : 'Classement calculé S à F',
    subtitle: isSimulation ? 'Projections hors jeu à partir des journaux et des règles du patch.' :
      'Cumuls, prérequis et retours recensés. Filtre par rang, domaine ou niveau de preuve.',
    picture: panelArt.catalogue, kicker: patch.label + ' · ' + patch.version, aside: back}));
  article.append(isSimulation ? renderLoopProjections({patch}) :
    renderRankIndex({patch, reference: route.reference, verdicts: currentVerdicts}));
  return article;
}

function parseRoute() {
  const [key, option, reference] = location.hash.slice(1).split('/');
  if (detailPage && byStrategy.has(detailPage)) return {kind: 'strategy', id: detailPage, panel: panelByGroup[byStrategy.get(detailPage).group]};
  if (key === 'theories') return {kind: 'theory', mode: option || 'cumuls', reference, panel: 'catalogue'};
  if (key === 'meta' && byVerdict.has(option)) return {kind: 'meta', id: option, panel: 'synthese'};
  if (key === 'classement' && ['calcule', 'simulations'].includes(option)) {
    return {kind: 'ranking', view: option, reference, panel: 'synthese'};
  }
  if (key === 'mesure' && /^[a-z0-9-]+$/.test(option || '')) return {kind: 'finding', id: option, panel: 'synthese'};
  if (key === 'fiche' && byLegacy.has(option)) return {kind: 'legacy', id: option, panel: archiveHome.get(option) || 'catalogue'};
  if (aliases[key] && byStrategy.has(aliases[key])) return {kind: 'strategy', id: aliases[key], panel: panelByGroup[byStrategy.get(aliases[key]).group]};
  if (key !== 'depart' && key !== 'couverture' && byStrategy.has(key)) return {kind: 'strategy', id: key, panel: panelByGroup[byStrategy.get(key).group]};
  if (key !== 'depart' && key !== 'couverture' && byLegacy.has(key)) return {kind: 'legacy', id: key, panel: archiveHome.get(key) || 'catalogue'};
  const panel = key === 'couverture' ? 'catalogue' : Object.hasOwn(sectionNames, key) ? key : 'synthese';
  return {kind: 'panel', id: panel, panel, filter: option || 'tout'};
}

function renderStage(route = parseRoute(), force = false) {
  const serialized = JSON.stringify(route);
  if (!force && serialized === lastRoute) return;
  activeRoute = route;
  lastRoute = serialized;
  const page = route.kind === 'theory' ? renderTheory({patch, mode: route.mode, option: route.reference}) :
    route.kind === 'ranking' ? fullRankSheet(route) :
    route.kind === 'meta' ? metaSheet(route.id) : route.kind === 'strategy' ? strategySheet(route.id) : route.kind === 'legacy' ?
    legacySheet(route.id) : route.kind === 'finding' ? measuredSheet(route.id) : renderPanel(route.id, route.filter);
  const scrollTop = force ? stage.scrollTop : 0;
  stage.replaceChildren(page);
  stage.scrollTop = scrollTop;
  const idx = panels.findIndex(row => row.id === route.panel);
  document.title = (page.querySelector('h1')?.textContent || sectionNames[route.panel]) + ' · Méta CK3';
  byId('slide-number').textContent = String(idx + 1).padStart(2, '0') + ' / ' + panels.length;
  byId('slide-name').textContent = sectionNames[route.panel];
  prev.disabled = idx === 0;
  next.disabled = idx === panels.length - 1;
  document.querySelectorAll('[data-panel]').forEach(item => {
    if (item.dataset.panel === route.panel) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
}

function go(delta) {
  const idx = panels.findIndex(item => item.id === activeRoute.panel) + delta;
  if (panels[idx]) window.location.href = panelHref(panels[idx].id);
}

for (const [idx, panel] of panels.entries()) {
  const item = link(sectionNames[panel.id], panelHref(panel.id));
  item.dataset.panel = panel.id;
  byId('panel-nav').append(item);
  const overview = link('', panelHref(panel.id));
  overview.append(node('strong', '', String(idx + 1).padStart(2, '0')), node('span', '', sectionNames[panel.id]));
  overview.addEventListener('click', () => outline.close());
  byId('outline-grid').append(overview);
}

byId('patch-label').textContent = patch.label + ' ' + patch.version;
byId('home').href = panelHref('synthese');
prev.addEventListener('click', () => go(-1));
next.addEventListener('click', () => go(1));
byId('outline-open').addEventListener('click', () => outline.showModal());
byId('outline-close').addEventListener('click', () => outline.close());
document.addEventListener('fullscreenchange', () => {
  byId('fullscreen').setAttribute('aria-label', document.fullscreenElement ? 'Quitter le plein écran' : 'Passer en plein écran');
});
byId('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
  } catch {
    byId('fullscreen').title = 'Plein écran indisponible dans ce navigateur';
  }
});
byId('fullscreen').hidden = !document.fullscreenEnabled;
window.addEventListener('hashchange', () => renderStage());
window.addEventListener('popstate', () => renderStage());
document.addEventListener('keydown', event => {
  if (outline.open || event.altKey || event.ctrlKey || event.metaKey ||
      ['INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY'].includes(event.target.tagName)) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    go(event.key === 'ArrowRight' ? 1 : -1);
  }
});
renderStage();
const productionData = path => fetch(path).then(result => result.ok ? result.json() : null).catch(() => null);
const samePatch = result => result && result.checksum === patch.checksum && result.version === patch.version;
Promise.all([
  patch.productionAudit ? productionData('./data/production-audit.json') : null,
  buildMatches ? productionData('./data/engine-addendum.json') : null,
  patch.findings ? productionData('./data/measured-findings.json') : null,
]).then(([manifest, addendum, findings]) => {
  if (samePatch(manifest) && manifest.schema === 1 && manifest.integrity === 'verified' &&
      typeof manifest.fingerprint === 'string' && manifest.fingerprint.slice(0, 12) === patch.fingerprint &&
      Array.isArray(manifest.measures) && manifest.queues) {
    productionAudit = manifest;
    for (const row of manifest.measures) {
      if (['pass', 'partial'].includes(row.status) && byStrategy.has(row.id)) auditedCases.set(row.id, row);
    }
  }
  if (!productionAudit && samePatch(addendum) && Array.isArray(addendum.measurements)) {
    for (const row of addendum.measurements) {
      if (row.status === 'pass' && byStrategy.has(row.id)) evidence.set(row.id, row);
    }
  }
  if (samePatch(findings) && findings.schema === 1 && typeof findings.fingerprint === 'string' &&
      findings.fingerprint.slice(0, 12) === patch.fingerprint && Array.isArray(findings.findings)) {
    for (const row of findings.findings) {
      if (row && ['pass', 'partial'].includes(row.proof) && /^[a-z0-9-]+$/.test(row.id || '') &&
          typeof row.title === 'string' && typeof row.summary === 'string' &&
          typeof row.scope === 'string' && Array.isArray(row.facts) && row.facts.every(fact => typeof fact === 'string')) {
        measuredFindings.set(row.id, row);
      }
    }
  }
  if (!['theory', 'ranking'].includes(activeRoute.kind) && (productionAudit || evidence.size || measuredFindings.size)) renderStage(activeRoute, true);
});
