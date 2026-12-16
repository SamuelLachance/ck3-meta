import { slides as coreSlides, editorialPatch, editorialFingerprint } from './deck-content.js';
import { extraSlides } from './deck-extra.js';
import { rulesSlides } from './deck-rules.js';
import { patch } from './patch-data.js';

const appendix = coreSlides.findIndex(slide => slide.id === 'autres-systemes');
const slides = [...coreSlides.slice(0, appendix), ...extraSlides, ...rulesSlides, ...coreSlides.slice(appendix)];
const byId = id => document.getElementById(id);
const stage = byId('deck');
const outline = byId('outline');
const next = byId('next');
const prev = byId('prev');
const progress = byId('progress');
const number = new Intl.NumberFormat('fr-CA');
let current = 0;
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

function slideHeading(slide) {
  const head = node('header', 'slide-heading');
  if (slide.kicker) head.append(node('div', 'kicker', slide.kicker));
  const heading = node('h1', '', slide.title);
  heading.id = 'slide-title';
  head.append(heading);
  if (slide.subtitle) head.append(node('p', 'subtitle', slide.subtitle));
  return head;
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
    { label: 'Scripts et moteur', title: numberOrDash(patch.observations), body: 'Effets observés dans ' + numberOrDash(patch.sourceFiles) + ' fichiers suivis.' },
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

function render(index, updateHash = true) {
  if (index < 0 || index >= slides.length) return;
  current = index;
  const slide = slides[index];
  const article = node('article', 'slide slide-' + slide.type);
  article.setAttribute('aria-labelledby', 'slide-title');
  const heading = slideHeading(slide);
  if (patch.version !== editorialPatch || patch.fingerprint !== editorialFingerprint) {
    const notice = node('p', 'patch-notice', 'Données du patch ' + patch.version + ' · Classements et recettes annotés pour ' + editorialPatch + '. Vérification en cours.');
    notice.setAttribute('role', 'note');
    article.append(notice);
  }
  if (slide.type === 'intro') {
    const hero = node('div', 'intro-layout');
    const stat = node('div', 'hero-value');
    if (Number.isFinite(patch.engineKnightPoints)) {
      stat.append(node('strong', '', '+' + numberOrDash(patch.engineKnightPoints)), node('small', '', 'points d’efficacité des chevaliers mesurés'));
    } else {
      stat.append(node('strong', '', '—'), node('small', '', 'essai moteur à rejouer'));
    }
    hero.append(heading, stat);
    article.append(hero);
  } else {
    article.append(heading);
  }
  if (slide.type === 'tiers') article.append(tierGroups(slide.tiers));
  if (slide.type === 'combo') article.append(stepList(slide));
  if (slide.cards?.length) article.append(cards(slide.cards));
  if (slide.type === 'coverage') article.append(...coverageBlock());
  if (slide.type !== 'combo' && slide.evidence) article.append(evidenceMark(slide.evidence));
  if (slide.sources?.length) article.append(referenceList(slide.sources));
  stage.replaceChildren(article);
  byId('slide-number').textContent = String(index + 1).padStart(2, '0') + ' / ' + slides.length;
  byId('slide-name').textContent = slide.title;
  document.title = 'CK3 ' + patch.version + ' · ' + slide.title;
  prev.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  progress.querySelectorAll('button').forEach((button, position) => {
    if (position === index) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  byId('outline-grid').querySelectorAll('a').forEach((item, position) => {
    if (position === index) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  if (updateHash && location.hash !== '#' + slide.id) history.pushState(null, '', '#' + slide.id);
}

function change(index) {
  if (index === current || index < 0 || index >= slides.length) return;
  render(index);
  stage.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function followHash() {
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  render(index < 0 ? 0 : index, false);
}

byId('patch-label').textContent = [patch.label, patch.version].filter(Boolean).join(' · ');
byId('home').href = '#' + slides[0].id;
slides.forEach((slide, index) => {
  const pip = node('button');
  pip.type = 'button';
  pip.title = slide.title;
  pip.setAttribute('aria-label', 'Aller à ' + slide.title);
  pip.addEventListener('click', () => change(index));
  progress.append(pip);
  const item = link('', '#' + slide.id);
  item.append(node('b', '', String(index + 1).padStart(2, '0')), node('span', '', slide.title));
  item.addEventListener('click', event => {
    event.preventDefault();
    outline.close();
    change(index);
  });
  byId('outline-grid').append(item);
});
next.addEventListener('click', () => change(current + 1));
prev.addEventListener('click', () => change(current - 1));
byId('outline-open').addEventListener('click', () => outline.showModal());
byId('outline-close').addEventListener('click', () => outline.close());
byId('fullscreen').addEventListener('click', async () => {
  if (!document.fullscreenEnabled) return;
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
});
byId('fullscreen').hidden = !document.fullscreenEnabled;
window.addEventListener('hashchange', followHash);
window.addEventListener('popstate', followHash);
document.addEventListener('keydown', event => {
  if (outline.open || event.altKey || event.ctrlKey || event.metaKey ||
      ['INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY'].includes(event.target.tagName)) return;
  const command = { ArrowRight: current + 1, PageDown: current + 1, ArrowLeft: current - 1, PageUp: current - 1, Home: 0, End: slides.length - 1 };
  if (Object.hasOwn(command, event.key)) {
    event.preventDefault();
    change(command[event.key]);
  }
});
let touchX, touchY;
stage.addEventListener('touchstart', event => {
  const point = event.changedTouches[0];
  touchX = point.clientX;
  touchY = point.clientY;
}, { passive: true });
stage.addEventListener('touchend', event => {
  const point = event.changedTouches[0];
  const dx = point.clientX - touchX;
  const dy = point.clientY - touchY;
  if (Math.abs(dx) > 64 && Math.abs(dy) < 52 && !event.target.closest('select, a, button, summary')) change(current + (dx < 0 ? 1 : -1));
}, { passive: true });
followHash();
