import { fetchTheoryData } from './theory-actions.js';

const number = new Intl.NumberFormat('fr-CA', {maximumFractionDigits: 2});

function element(tag, contents) {
  const node = document.createElement(tag);
  if (contents != null) node.textContent = contents;
  return node;
}

function pretty(value) {
  return typeof value === 'number' ? number.format(value) : value;
}

export function renderLoopProjections({patch}) {
  const root = element('section');
  root.className = 'meta-rank-index';
  async function load() {
    root.replaceChildren(element('p', 'Chargement des simulations…'));
    try {
      const data = await fetchTheoryData('./data/meta-loop-projections.json');
      if (data.schema !== 1 || data.version !== patch.version || data.fingerprint !== patch.fingerprint) {
        throw new Error('Simulations indisponibles pour ce patch');
      }
      root.replaceChildren();
      for (const row of data.rows) {
        const card = element('article');
        card.className = 'meta-index-card';
        card.append(element('h2', row.title), element('p', row.observation));
        const frame = element('div');
        frame.className = 'meta-loop-table';
        const table = element('table');
        const headings = table.createTHead().insertRow();
        for (const text of row.columns) {
          const cell = element('th', text);
          cell.scope = 'col';
          headings.append(cell);
        }
        const body = table.createTBody();
        for (const item of row.cases) {
          const line = body.insertRow();
          for (const value of item) line.insertCell().textContent = pretty(value);
        }
        frame.append(table);
        const proof = element('a', 'Relevé de l’essai archivé');
        proof.href = '#mesure/' + row.id;
        card.append(frame, element('p', row.limits), proof);
        root.append(card);
      }
    } catch (error) {
      const retry = element('button', 'Réessayer');
      retry.type = 'button';
      retry.addEventListener('click', load);
      root.replaceChildren(element('p', error.message), retry);
    }
  }
  load();
  return root;
}
