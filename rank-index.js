import { fetchTheoryData } from './theory-actions.js';

const ranks = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
const pageSize = 25;
const number = new Intl.NumberFormat('fr-CA', {maximumFractionDigits: 4});
const domains = {
  guerre: 'Guerre', army: 'Armées', economie: 'Économie', gold: 'Or', culture: 'Culture et foi',
  piety: 'Piété', pouvoir: 'Pouvoir', politics: 'Politique', dynastie: 'Dynastie',
  activites: 'Activités', activities: 'Activités', 'sans-terre': 'Sans terre', buildings: 'Construction',
  control: 'Contrôle', control_baseline_add: 'Référence de contrôle',
  expansion: 'Expansion', intrigue: 'Intrigue', health: 'Santé', growth: 'Croissance',
  prestige: 'Prestige', prosperity: 'Prospérité', stress: 'Stress', renown: 'Renommée',
  diplo: 'Diplomatie', other: 'Autres', succession: 'Succession', xp: 'Expérience', trade: 'Commerce',
  modifiers: 'Modificateurs', events: 'Événements', legitimacy: 'Légitimité', traits: 'Traits',
};

function node(tag, text, classes) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (classes) element.className = classes;
  return element;
}

function link(text, href) {
  const anchor = node('a', text);
  anchor.href = href;
  return anchor;
}

function button(text, handler) {
  const control = node('button', text);
  control.type = 'button';
  control.addEventListener('click', handler);
  return control;
}

function fold(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function domainName(id) {
  return domains[id] || id;
}

function filterSelect(controls, title, options) {
  const label = node('label', title);
  const select = node('select');
  select.setAttribute('aria-label', title);
  select.append(new Option('Tous', ''));
  for (const [id, text] of options) select.append(new Option(text, id));
  label.append(select);
  controls.append(label);
  return select;
}

function detailLink(row) {
  return row.id.startsWith('plan-') ? row.route : '#classement/calcule/' + encodeURIComponent(row.id);
}

function resultDetail(root, row) {
  root.append(link('Retour au classement', '#classement/calcule'));
  if (!row) {
    root.append(node('p', 'Entrée introuvable.'));
    return;
  }
  const card = node('article', null, 'meta-index-card');
  card.append(node('h2', row.title), node('p', `Rang ${row.rank} · ${domainName(row.domain)}`));
  const amount = row.value == null ? '' : [number.format(row.value), row.unit].filter(Boolean).join(' ');
  const fields = [['Attribut', row.metric], ['Valeur', amount], ['Méthode', row.method], ['Preuve', row.evidence],
    ['Justification', row.reason], ['Source', row.source], ['Facteurs', row.factors?.map(factor => factor.name).join(', ')]];
  for (const [label, value] of fields) {
    if (value) card.append(node('p', `${label} · ${value}`));
  }
  if (row.route) card.append(link('Ouvrir les étapes et les sources', row.route));
  root.append(card);
}

function listing(root, data, verdicts) {
  const editorial = verdicts.map(item => ({
    id: 'plan-' + item.id, title: item.title, rank: item.rank, domain: item.category, metric: item.metric,
    method: 'Analyse stratégique', evidence: 'Fiche détaillée', reason: item.judge, factors: [], route: '#meta/' + item.id,
  }));
  const all = [...editorial, ...data.rows];
  const intro = node('p', `${number.format(verdicts.length)} plans détaillés et ${number.format(data.total)} entrées calculées.`);
  const rules = node('details');
  const list = node('ul');
  for (const rule of data.rules) list.append(node('li', rule));
  rules.append(node('summary', 'Critères du classement calculé'), list);
  const controls = node('div', null, 'theory-controls');
  const tier = filterSelect(controls, 'Rang', ranks.map(rank => [rank, rank]));
  const distinct = field => [...new Set(all.map(row => row[field]))];
  const domain = filterSelect(controls, 'Domaine', distinct('domain')
    .map(id => [id, domainName(id)]).sort((a, b) => a[1].localeCompare(b[1], 'fr')));
  const evidence = filterSelect(controls, 'Preuve', distinct('evidence').sort().map(id => [id, id]));
  const searchLabel = node('label', 'Mots-clés');
  const search = node('input');
  search.type = 'search';
  searchLabel.append(search);
  controls.append(searchLabel);
  const count = node('p');
  count.setAttribute('role', 'status');
  const results = node('div', null, 'theory-results');
  const pager = node('div', null, 'theory-pagination');
  root.append(intro, rules, controls, count, results, pager);

  const indexed = all.map(row => {
    const fields = [row.id, row.title, row.metric, row.domain, domainName(row.domain), row.method,
      ...row.factors.flatMap(factor => [factor.id, factor.name])];
    return { row, text: fold(fields.join(' ')) };
  }).sort((a, b) => ranks.indexOf(a.row.rank) - ranks.indexOf(b.row.rank));
  let page = 0, filtered = indexed;
  function showPage() {
    count.textContent = `${number.format(filtered.length)} résultats`;
    results.replaceChildren();
    pager.replaceChildren();
    for (const {row} of filtered.slice(page * pageSize, (page + 1) * pageSize)) {
      const card = node('article', null, 'meta-index-card');
      const heading = node('h3');
      heading.append(link(row.title, detailLink(row)));
      card.append(heading, node('p', `Rang ${row.rank} · ${domainName(row.domain)} · ${row.evidence}`),
        node('p', row.reason));
      results.append(card);
    }
    const pages = Math.ceil(filtered.length / pageSize);
    if (pages <= 1) return;
    const prev = button('Précédent', () => { page -= 1; showPage(); });
    const next = button('Suivant', () => { page += 1; showPage(); });
    prev.disabled = page === 0;
    next.disabled = page + 1 >= pages;
    pager.append(prev, node('span', `Page ${page + 1} / ${pages}`), next);
  }
  function filter() {
    const words = fold(search.value).trim().split(/\s+/).filter(Boolean);
    filtered = indexed.filter(({row, text}) => (!tier.value || row.rank === tier.value) &&
      (!domain.value || row.domain === domain.value) && (!evidence.value || row.evidence === evidence.value) &&
      words.every(word => text.includes(word)));
    page = 0;
    showPage();
  }
  for (const control of [tier, domain, evidence]) control.addEventListener('change', filter);
  search.addEventListener('input', filter);
  showPage();
}

export function renderRankIndex({patch, reference = '', verdicts = []}) {
  const root = node('section', null, 'meta-rank-index');
  const status = node('p');
  status.setAttribute('role', 'status');
  let id = '';
  try { id = decodeURIComponent(reference); } catch { id = reference; }
  async function load() {
    status.textContent = 'Chargement du classement…';
    root.replaceChildren(status);
    try {
      const data = await fetchTheoryData('./data/meta-rank-index.json.gz');
      if (data.schema !== 1 || data.version !== patch.version || data.fingerprint !== patch.fingerprint) {
        throw new Error('Classement indisponible pour ce patch');
      }
      root.replaceChildren();
      if (id) resultDetail(root, data.rows.find(row => row.id === id));
      else listing(root, data, verdicts);
    } catch (error) {
      status.textContent = error.message;
      root.replaceChildren(status, button('Réessayer', load));
    }
  }
  load();
  return root;
}
