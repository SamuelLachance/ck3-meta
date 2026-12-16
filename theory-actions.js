const indexRoot = './data/theory-actions/';
const cache = new Map();
const format = new Intl.NumberFormat('fr-CA');
const perPage = 30;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function link(label, href) {
  const anchor = node('a', label);
  anchor.href = href;
  return anchor;
}

function button(label, action) {
  const element = node('button', label);
  element.type = 'button';
  element.addEventListener('click', action);
  return element;
}

function fold(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const actionHref = id => `#theories/actions${id ? '/' + encodeURIComponent(id) : ''}`;

export function fetchTheoryData(url) {
  if (!cache.has(url)) {
    const load = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (!url.endsWith('.gz')) return response.json();
      const bytes = await response.arrayBuffer();
      const head = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
      if (head[0] !== 31 || head[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).json();
    })().catch(error => {
      cache.delete(url);
      throw error;
    });
    cache.set(url, load);
    if (cache.size > 12) cache.delete(cache.keys().next().value);
  }
  return cache.get(url);
}

function detailView(row, kind) {
  const article = node('article', null, 'theory-detail');
  article.append(link('Retour au domaine', actionHref(kind)), node('h2', row.name || row.id),
    node('p', row.id, 'theory-source'), node('p', row.source, 'theory-source'));
  if (row.developer) article.append(node('p', 'Définition de développement', 'theory-source'));
  function addSection(title, items, render) {
    if (!items?.length) return;
    const section = node('section');
    const list = node('ul');
    for (const item of items) {
      const line = node('li');
      render(line, item);
      list.append(line);
    }
    section.append(node('h3', title), list);
    article.append(section);
  }
  addSection('Effets', row.effects, (line, item) => {
    const value = [item.value, item.unit].filter(value => value !== '' && value != null).join(' ');
    line.append(node('strong', item.key));
    if (value) line.append(document.createTextNode(` · ${value}`));
    line.append(node('div', [item.type, ...item.scope, item.source].filter(Boolean).join(' · '), 'theory-source'));
  });
  addSection('Conditions relevées', row.gates, (line, item) => {
    line.append(node('span', item.expression || item.key), node('div', item.source, 'theory-source'));
  });
  addSection('Définitions liées', row.links, (line, item) => {
    line.append(link(item.target, actionHref(item.target)), node('div', `${item.kind} · ${item.source}`, 'theory-source'));
  });
  return article;
}

export function renderTheoryActions({patch, option = ''}) {
  const root = node('section', null, 'theory-actions');
  const controls = node('div', null, 'theory-controls');
  const domainLabel = node('label', 'Catégorie');
  const domain = node('select');
  domainLabel.append(domain);
  const searchLabel = node('label', 'Nom, clé, effet ou condition');
  const search = node('input');
  search.type = 'search';
  searchLabel.append(search);
  controls.append(domainLabel, searchLabel);
  const status = node('p', 'Chargement des catégories…');
  status.setAttribute('role', 'status');
  const results = node('div', null, 'theory-results');
  const pager = node('div', null, 'theory-pagination');
  root.append(controls, status, results, pager);
  let index, rows = [], page = 0, generation = 0;

  function render() {
    const terms = fold(search.value).trim().split(/\s+/).filter(Boolean);
    const filtered = terms.length ? rows.filter(row => {
      const text = fold([row.name, row.id, ...row.effects, ...row.gates].join(' '));
      return terms.every(term => text.includes(term));
    }) : rows;
    const pages = Math.max(1, Math.ceil(filtered.length / perPage));
    page = Math.min(page, pages - 1);
    status.textContent = `${format.format(filtered.length)} définitions · ${format.format(index.total)} dans le catalogue`;
    const list = node('ul');
    for (const row of filtered.slice(page * perPage, (page + 1) * perPage)) {
      const line = node('li');
      line.append(link(row.name || row.id, actionHref(row.id)), node('div', row.id, 'theory-source'));
      list.append(line);
    }
    results.replaceChildren(list);
    pager.replaceChildren();
    if (pages <= 1) return;
    const previous = button('Précédent', () => { page -= 1; render(); });
    const next = button('Suivant', () => { page += 1; render(); });
    previous.disabled = page === 0;
    next.disabled = page + 1 === pages;
    pager.append(previous, node('span', `${page + 1} / ${pages}`), next);
  }

  function validate(data, kind) {
    if (data.schema !== 1 || data.version !== patch.version || data.fingerprint !== patch.fingerprint ||
        (kind && data.kind !== kind)) throw new Error('Données incompatibles avec ce patch');
    return data;
  }

  async function load(group, id) {
    const request = ++generation;
    status.textContent = 'Chargement…';
    results.replaceChildren();
    pager.replaceChildren();
    try {
      const data = validate(await fetchTheoryData(indexRoot + group.path), group.kind);
      if (request !== generation) return;
      rows = data.rows;
      if (id) {
        const entry = rows.find(row => row.id === id);
        if (!entry) throw new Error('Définition introuvable');
        const details = validate(await fetchTheoryData(indexRoot + entry.detail), group.kind);
        if (request !== generation) return;
        const row = details.rows.find(item => item.id === id);
        if (!row) throw new Error('Fiche introuvable');
        status.textContent = 'Définition du patch';
        results.replaceChildren(detailView(row, group.kind));
      } else {
        page = 0;
        render();
      }
    } catch (error) {
      if (request !== generation) return;
      status.textContent = error.message;
      results.replaceChildren(button('Réessayer', () => load(group, id)));
    }
  }

  async function init() {
    try {
      index = validate(await fetchTheoryData(indexRoot + 'index.json'));
      for (const group of index.groups) {
        const entry = node('option', `${group.kind.replaceAll('_', ' ')} · ${format.format(group.count)}`);
        entry.value = group.kind;
        domain.append(entry);
      }
      const kind = option.split('/')[0] || 'decisions';
      const group = index.groups.find(entry => entry.kind === kind) || index.groups[0];
      domain.value = group.kind;
      load(group, option.includes('/') ? option : '');
    } catch (error) {
      status.textContent = error.message;
      results.replaceChildren(button('Réessayer', init));
    }
  }

  domain.addEventListener('change', () => { location.hash = actionHref(domain.value); });
  search.addEventListener('input', () => {
    if (option.includes('/')) return;
    page = 0;
    if (index) render();
  });
  search.disabled = option.includes('/');
  init();
  return root;
}
