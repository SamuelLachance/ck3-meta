import {fetchTheoryData, renderTheoryActions} from './theory-actions.js';

const modes = [['cumuls', 'Cumuls'], ['parcours', 'Parcours'], ['actions', 'Mécaniques']];
const areas = {army: 'Armées', buildings: 'Construction', piety: 'Foi et piété', politics: 'Politique',
  economy: 'Économie', travel: 'Voyages', control: 'Contrôle', other: 'Autres'};
const counts = new Intl.NumberFormat('fr-CA');
const amounts = new Intl.NumberFormat('fr-CA', {maximumFractionDigits: 3, signDisplay: 'exceptZero'});

function el(tag, text, classes) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}

function link(text, target) {
  const anchor = el('a', text);
  anchor.href = target;
  return anchor;
}

function button(text, handler) {
  const result = el('button', text);
  result.type = 'button';
  result.addEventListener('click', handler);
  return result;
}

function query(text) {
  return String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function addOptions(select, values) {
  select.replaceChildren(...values.map(([value, text]) => {
    const option = el('option', text);
    option.value = value;
    return option;
  }));
}

function field(label, control, options) {
  const wrap = el('label', label);
  const input = el(control);
  if (options) addOptions(input, options);
  if (control === 'input') input.type = 'search';
  wrap.append(input);
  return [wrap, input];
}

function route(mode, id) {
  return `#theories/${mode}${id ? '/' + encodeURIComponent(id) : ''}`;
}

function formatValue(value, unit) {
  return [amounts.format(value), unit === '%' ? 'points' : unit].filter(Boolean).join(' ');
}

function conflicts(a, b, profiles) {
  const pa = profiles[a], pb = profiles[b];
  const left = [a, ...(pa.components || [])], right = [b, ...(pb.components || [])];
  if (left.some(key => right.includes(key))) return true;
  if (pa.excludes?.some(key => right.includes(key)) || pb.excludes?.some(key => left.includes(key))) return true;
  return pa.slot && pa.slot === pb.slot && Math.min(pa.capacity || 1, pb.capacity || 1) === 1;
}

function rank(entries, profiles, direction, limit) {
  const results = [];
  let examined = 0, retained = 0;
  const preference = direction === 'lower' ? -1 : 1;
  for (let i = 0; i < entries.length; i++) {
    const a = entries[i];
    for (let j = i + 1; j < entries.length; j++) {
      const b = entries[j];
      if (a[0] === b[0]) continue;
      examined += 1;
      if (conflicts(a[0], b[0], profiles)) continue;
      const sum = a[1] + b[1];
      if (preference * sum <= 0) continue;
      retained += 1;
      if (results.length === limit && preference * sum <= preference * results.at(-1).sum) continue;
      results.push({a, b, sum});
      results.sort((x, y) => preference * (y.sum - x.sum));
      if (results.length > limit) results.pop();
    }
  }
  return {results, examined, retained};
}

function factorView(entry, profiles, unit, add) {
  const [id, value, source, context] = entry;
  const profile = profiles[id];
  const section = el('section', null, 'theory-component');
  section.append(el('h4', `${profile.name} · ${formatValue(value, unit)}`), el('p', profile.kind.replaceAll('_', ' ')));
  if (source) section.append(el('p', source, 'theory-source'));
  if (context.length) section.append(el('p', context.join(' · ')));
  for (const [label, items] of [['Prérequis', profile.requires], ['DLC', profile.dlc]]) {
    if (items?.length) section.append(el('p', `${label} · ${items.join(', ')}`));
  }
  if (profile.conditional) section.append(el('p', 'Conditions de sélection dans le fichier source.'));
  section.append(button('Ajouter au cumul', () => add(entry)));
  return section;
}

function effects(root, data, option) {
  const metrics = Object.entries(data.metrics);
  const profiles = data.profiles;
  const [findWrap, find] = field('Rechercher un attribut', 'input');
  const [areaWrap, area] = field('Domaine', 'select', [['', 'Tous'], ...
    [...new Set(metrics.map(([, metric]) => metric.area))].sort().map(id => [id, areas[id] || id])]);
  const [metricWrap, metric] = field('Attribut', 'select');
  const [kindWrap, kind] = field('Type de facteur', 'select', [['', 'Tous'], ...
    [...new Set(Object.values(profiles).map(profile => profile.kind))].sort().map(id => [id, id.replaceAll('_', ' ')])]);
  const controls = el('div', null, 'theory-controls');
  controls.append(findWrap, areaWrap, metricWrap, kindWrap);
  const stack = el('section', null, 'theory-result-intro');
  const output = el('div', null, 'theory-results');
  root.append(controls, stack, output);
  const selected = new Map();
  let limit = 15;

  function renderStack() {
    stack.replaceChildren();
    const current = data.metrics[metric.value];
    if (!current) return;
    const entries = current.entries.filter(entry => !kind.value || profiles[entry[0]].kind === kind.value);
    const [wrap, picker] = field('Facteur à ajouter', 'select', entries.map((entry, index) =>
      [index, `${profiles[entry[0]].name} · ${formatValue(entry[1], current.unit)}`]));
    const controls = el('div', null, 'theory-selection');
    const add = button('Ajouter', () => {
      if (entries[picker.value]) {
        selected.set(entries[picker.value][0], entries[picker.value]);
        renderStack();
      }
    });
    add.disabled = entries.length === 0;
    controls.append(wrap, add);
    stack.append(el('h2', 'Composer un cumul'), controls);
    if (!selected.size) return;
    const values = [...selected.values()];
    const total = values.reduce((sum, entry) => sum + entry[1], 0);
    const incompatible = values.some((a, index) => values.slice(index + 1).some(b => conflicts(a[0], b[0], profiles)));
    const active = new Set(values.flatMap(([id]) => [id, ...(profiles[id].components || [])]));
    const missing = [...new Set(values.flatMap(([id]) => profiles[id].requires || []))].filter(id => !active.has(id));
    stack.append(el('strong', `Somme brute · ${formatValue(total, current.unit)}`));
    if (incompatible) stack.append(el('p', 'Ces facteurs partagent un composant ou présentent une exclusion connue.'));
    if (missing.length) stack.append(el('p', `Prérequis à réunir · ${missing.join(', ')}`));
    const list = el('ul');
    for (const [id, value, source] of values) {
      const item = el('li', `${profiles[id].name} · ${formatValue(value, current.unit)} `);
      item.append(button('Retirer', () => { selected.delete(id); renderStack(); }), el('div', source, 'theory-source'));
      list.append(item);
    }
    stack.append(list);
  }

  function render() {
    renderStack();
    output.replaceChildren();
    const key = metric.value, current = data.metrics[key];
    if (!current) {
      output.append(el('p', 'Aucun attribut trouvé.'));
      return;
    }
    const entries = current.entries.filter(entry => !kind.value || profiles[entry[0]].kind === kind.value);
    const {results, examined, retained} = rank(entries, profiles, current.direction, limit);
    output.append(el('h2', current.label), link('Lien vers cet attribut', route('cumuls', key)),
      el('p', `${counts.format(entries.length)} effets · ${counts.format(examined)} paires examinées · ${counts.format(retained)} cumuls favorables selon le modèle.`),
      el('p', 'Les sommes supposent un même bénéficiaire et des effets actifs simultanément.'));
    for (const cap of current.caps || []) output.append(el('p', `${cap.label} · ${cap.value} · ${cap.source}`, 'theory-source'));
    for (const pair of results) {
      const card = el('article', null, 'theory-pair');
      card.append(el('h3', `Somme brute · ${formatValue(pair.sum, current.unit)}`));
      const components = el('div', null, 'theory-components');
      for (const entry of [pair.a, pair.b]) {
        components.append(factorView(entry, profiles, current.unit, value => {
          selected.set(value[0], value);
          renderStack();
        }));
      }
      card.append(components);
      output.append(card);
    }
    if (retained > limit) output.append(button('Afficher plus', () => { limit += 15; render(); }));
  }

  function refresh() {
    const prior = metric.value || option || 'knight_effectiveness_mult';
    const terms = query(find.value);
    const filtered = metrics.filter(([key, row]) => {
      if (area.value && row.area !== area.value) return false;
      if (query(`${key} ${row.label}`).includes(terms)) return true;
      return row.entries.some(([id]) => query(`${id} ${profiles[id].name}`).includes(terms));
    });
    addOptions(metric, filtered.map(([key, row]) => [key, `${row.label} · ${row.entries.length}`]));
    if (filtered.some(([key]) => key === prior)) metric.value = prior;
    if (prior !== metric.value) selected.clear();
    limit = 15;
    render();
  }

  find.addEventListener('input', refresh);
  area.addEventListener('change', refresh);
  metric.addEventListener('change', () => { selected.clear(); limit = 15; render(); });
  kind.addEventListener('change', () => { limit = 15; render(); });
  refresh();
}

function chains(root, data, option) {
  const rows = data.rows.map(row => ({
    ...row, name: [...new Set(row.action_titles || [])].join(' → ') || row.id,
    search: query([row.mode, ...(row.action_titles || []), ...(row.actions || []), ...row.steps.flatMap(step =>
      [step.from, step.to, step.via, step.path, ...(step.context || [])])].join(' ')),
  }));
  const [wrap, search] = field('Rechercher un parcours', 'input');
  const domainOptions = [...new Set(rows.flatMap(row => row.action_kinds))].sort();
  const [domainWrap, domain] = field('Catégorie', 'select', [['', 'Toutes'], ...domainOptions.map(key => [key, key.replaceAll('_', ' ')])]);
  const kinds = {chain: 'Chaînes de prérequis', loop: 'Boucles courtes', exchange: 'Échanges de ressources',
    structural_cycle: 'Retours du graphe'};
  const [kindWrap, kind] = field('Type de parcours', 'select', [['', 'Tous'], ...Object.entries(kinds)]);
  const controls = el('div', null, 'theory-controls');
  controls.append(wrap, domainWrap, kindWrap);
  const output = el('div', null, 'theory-results');
  root.append(controls, output);
  let limit = 15;

  function render() {
    const q = query(search.value);
    const filtered = rows.filter(row => (!option || row.id === option) && row.search.includes(q) &&
      (!domain.value || row.action_kinds.includes(domain.value)) && (!kind.value || row.kind === kind.value));
    output.replaceChildren(el('p', `${counts.format(filtered.length)} parcours issus des scripts.`));
    if (option) output.append(link('Voir tous les parcours', route('parcours')));
    for (const row of filtered.slice(0, limit)) {
      const card = el('article', null, 'theory-chain');
      if (!option) {
        card.append(link(row.name, route('parcours', row.id)),
          el('p', `${kinds[row.kind]} · ${row.steps.length} liens · ${row.action_kinds.join(', ')}`, 'theory-source'));
      } else {
        card.append(el('h2', row.name));
        if (row.unit === 'ratio') card.append(el('p', `Rapport brut récompense/coût · ${row.arithmetic}`));
        for (const condition of row.timing || []) card.append(el('p', condition, 'theory-source'));
        const steps = el('ol');
        for (const step of row.steps) {
          const item = el('li', [step.from, step.via || step.type, step.to].filter(Boolean).join(' → '));
          if (step.value != null) item.append(el('p', `Valeur · ${step.value} ${step.unit || ''}`));
          if (step.path) item.append(el('div', `${step.path}:${step.line}`, 'theory-source'));
          if (step.context?.length) item.append(el('p', step.context.join(' · ')));
          steps.append(item);
        }
        card.append(steps);
      }
      output.append(card);
    }
    if (filtered.length > limit) output.append(button('Afficher plus', () => { limit += 15; render(); }));
  }

  search.addEventListener('input', () => { limit = 15; render(); });
  domain.addEventListener('change', () => { limit = 15; render(); });
  kind.addEventListener('change', () => { limit = 15; render(); });
  render();
}

export function renderTheory({patch, mode = 'cumuls', option = ''}) {
  if (!modes.some(([id]) => id === mode)) mode = 'cumuls';
  try { option = decodeURIComponent(option); } catch { option = ''; }
  const root = el('article', null, 'theory-catalog');
  const header = el('header');
  header.append(el('h1', 'Base théorique de CK3'), el('p', `Patch ${patch.version} · Configurations à essayer en partie`));
  const tabs = el('nav', null, 'subnav theory-tabs');
  tabs.setAttribute('aria-label', 'Base théorique');
  for (const [id, label] of modes) {
    const tab = link(label, route(id));
    if (id === mode) tab.setAttribute('aria-current', 'page');
    tabs.append(tab);
  }
  const content = el('div', null, 'theory-content');
  root.append(header, tabs, content);
  if (mode === 'actions') {
    content.append(renderTheoryActions({patch, option}));
    return root;
  }
  const url = mode === 'cumuls' ? './data/theory-effects.json' : './data/theory-chains.json.gz';
  async function load() {
    content.replaceChildren(el('p', 'Chargement du catalogue…'));
    try {
      const data = await fetchTheoryData(url);
      if (data.schema !== 1 || data.version !== patch.version || data.fingerprint !== patch.fingerprint) {
        throw new Error('Les données correspondent à un autre patch.');
      }
      content.replaceChildren();
      if (mode === 'cumuls') effects(content, data, option);
      else chains(content, data, option);
    } catch (error) {
      content.replaceChildren(el('p', `Chargement impossible · ${error.message}`), button('Réessayer', load));
    }
  }
  load();
  return root;
}
