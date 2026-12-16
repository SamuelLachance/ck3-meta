import { lstat, mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';

const PUBLIC_ROOT = 'https://samuellachance.github.io/ck3-meta/';
const SITE = dirname(fileURLToPath(import.meta.url));
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*(?![\s\S])/u;

function cleanText(value) {
  return typeof value === 'string' ? value.replace(/\s+/gu, ' ').trim() : '';
}

function escapeMarkup(value) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

function appendSentence(value) {
  return /[.!?…]$/u.test(value) ? value : value + '.';
}

function descriptionFor(strategy) {
  const summary = cleanText(strategy.note) || cleanText(strategy.metric) ||
    cleanText(strategy.summary) || 'Conditions d’accès, effets et sources du patch de Crusader Kings III.';
  const words = Array.from(appendSentence(summary));
  if (words.length <= 165) return words.join('');
  const cutoff = words.slice(0, 164).join('');
  return cutoff.replace(/\s+\S*$/u, '').trimEnd() + '…';
}

function attributes(tag) {
  const parsed = {};
  for (const match of tag.matchAll(/\s+([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    parsed[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4];
  }
  return parsed;
}

function assertStrategy(strategy) {
  if (!strategy || typeof strategy.id !== 'string' || strategy.id.length > 100 ||
      !SLUG.test(strategy.id) || !cleanText(strategy.title)) {
    throw new Error('Chaque stratégie doit fournir un identifiant de page valide et un titre.');
  }
}

export function strategyUrl(id) {
  if (typeof id !== 'string' || id.length > 100 || !SLUG.test(id)) {
    throw new Error('Identifiant de page invalide.');
  }
  return new URL('synergies/' + id + '/', PUBLIC_ROOT).href;
}

export function renderPage(template, strategy) {
  assertStrategy(strategy);
  const description = descriptionFor(strategy);
  const head = /<head(?:\s[^>]*)?>[\s\S]*?<\/head\s*>/i;
  const body = /<body(?:\s[^>]*)?>/i;
  if (!head.test(template) || !body.test(template)) {
    throw new Error('Le modèle doit contenir un head et un body.');
  }
  const title = escapeMarkup(cleanText(strategy.title) + ' | Méta CK3');
  const canonical = escapeMarkup(strategyUrl(strategy.id));

  const page = template.replace(head, section => {
    const tag = section.match(/^<head(?:\s[^>]*)?>/i)[0];
    let inner = section.slice(tag.length).replace(/<\/head\s*>$/i, '');
    inner = inner.replace(/<title(?:\s[^>]*)?>[\s\S]*?<\/title\s*>/gi, '')
      .replace(/<base\b[^>]*>/gi, '')
      .replace(/<(?:meta|link)\b[^>]*>/gi, element => {
        const attr = attributes(element);
        if (attr.name?.toLowerCase() === 'description' ||
            attr.rel?.toLowerCase().split(/\s+/).includes('canonical')) return '';
        if (attr.property?.toLowerCase() === 'og:title') {
          return '<meta property="og:title" content="' + title + '">';
        }
        if (attr.property?.toLowerCase() === 'og:description') {
          return '<meta property="og:description" content="' + escapeMarkup(description) + '">';
        }
        if (attr.property?.toLowerCase() === 'og:url') {
          return '<meta property="og:url" content="' + canonical + '">';
        }
        return element;
      });
    const metadata = [
      '<base href="../../">',
      '<title>' + title + '</title>',
      '<meta name="description" content="' + escapeMarkup(description) + '">',
      '<link rel="canonical" href="' + canonical + '">',
    ].map(line => '  ' + line).join('\n');
    const charset = /<meta\s+charset\s*=[^>]*>/i;
    inner = charset.test(inner)
      ? inner.replace(charset, element => element + '\n' + metadata)
      : '\n' + metadata + inner;
    return tag + inner + '</head>';
  }).replace(body, tag => {
    const opening = tag.replace(/\s+data-detail-id\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    return opening.slice(0, -1) + ' data-detail-id="' + strategy.id + '">';
  });

  const name = escapeMarkup(cleanText(strategy.title));
  let mounted = false;
  const content = page.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main\s*>)/gi, (section, open, close) => {
    if (attributes(open).id !== 'deck') return section;
    mounted = true;
    return [
      open,
      '    <article class="page-banner">',
      '      <div class="banner-copy">',
      '        <h1>' + name + '</h1>',
      '        <p>' + escapeMarkup(description) + '</p>',
      '        <p><a href="./">Toutes les synergies</a></p>',
      '      </div>',
      '    </article>',
      '  ' + close,
    ].join('\n');
  });
  if (!mounted) throw new Error('Le modèle doit contenir main#deck pour afficher la fiche.');
  return content.replace(/[ \t]+$/gm, '');
}

export function renderSitemap(strategies) {
  const addresses = [PUBLIC_ROOT, ...strategies.map(row => strategyUrl(row.id)).sort()];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...addresses.map(url => '  <url><loc>' + escapeMarkup(url) + '</loc></url>'),
    '</urlset>',
    '',
  ].join('\n');
}

async function findEntry(path) {
  try {
    return await lstat(path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function localDirectory(parent, name) {
  const directory = join(parent, name);
  const entry = await findEntry(directory);
  if (entry && (entry.isSymbolicLink() || !entry.isDirectory())) {
    throw new Error('Le dossier de publication doit être un dossier local : ' + name);
  }
  if (!entry) await mkdir(directory);
  if (relative(parent, await realpath(directory)) !== name) {
    throw new Error('Le dossier de publication sort de son emplacement prévu : ' + name);
  }
  return directory;
}

async function publish(path, content) {
  const entry = await findEntry(path);
  if (entry && (entry.isSymbolicLink() || !entry.isFile())) {
    throw new Error('La cible de publication doit être un fichier local.');
  }
  if (entry && await readFile(path, 'utf8') === content) return;
  const temporary = path + '.' + randomUUID() + '.tmp';
  await writeFile(temporary, content, { encoding: 'utf8', flag: 'wx' });
  await rename(temporary, path);
}

export async function buildPages(site = SITE) {
  const root = await realpath(site);
  const catalog = join(root, 'strategies.js');
  if (!(await findEntry(catalog))?.isFile()) {
    throw new Error('Le catalogue local strategies.js doit exister avant de générer les pages.');
  }
  const [template, data] = await Promise.all([
    readFile(join(root, 'index.html'), 'utf8'),
    import(pathToFileURL(catalog).href),
  ]);
  const strategies = data.strategies;
  if (!Array.isArray(strategies) || !strategies.length) {
    throw new Error('Le catalogue doit exporter un tableau strategies non vide.');
  }

  const pages = new Map();
  for (const strategy of strategies) {
    assertStrategy(strategy);
    if (pages.has(strategy.id)) throw new Error('Identifiant de stratégie répété : ' + strategy.id);
    pages.set(strategy.id, renderPage(template, strategy));
  }
  const sitemap = renderSitemap(strategies);
  const strategiesDirectory = await localDirectory(root, 'synergies');
  for (const [slug, page] of pages) {
    const directory = await localDirectory(strategiesDirectory, slug);
    await publish(join(directory, 'index.html'), page);
  }
  await publish(join(root, 'sitemap.xml'), sitemap);
  return pages.size;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const count = await buildPages();
    console.log(count + ' fiches publiables et sitemap générés.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
