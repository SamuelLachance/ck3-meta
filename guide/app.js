"use strict";

const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

function initCatalog(form) {
  const cards = Array.from(document.querySelectorAll("[data-play]"));
  const controls = form.elements;
  const count = document.querySelector("[data-result-count]");
  const empty = document.querySelector("[data-empty]");
  const more = document.querySelector("[data-more]");
  const url = new URL(location.href);
  const limitStep = 9;
  let limit = limitStep;

  for (const name of ["q", "objectif", "annee", "tier"]) {
    if (url.searchParams.has(name)) controls[name].value = url.searchParams.get(name);
  }
  const update = () => {
    const words = normalize(controls.q.value.trim()).split(/\s+/).filter(Boolean);
    let matching = 0;
    for (const card of cards) {
      const { category, date, tier, search } = card.dataset;
      const matches = (!controls.objectif.value || controls.objectif.value === category)
        && (!controls.annee.value || controls.annee.value === date)
        && (!controls.tier.value || controls.tier.value === tier)
        && words.every((word) => normalize(search).includes(word));
      if (matches) matching++;
      card.hidden = !matches || matching > limit;
    }
    count.textContent = matching + (matching === 1 ? " stratégie" : " stratégies");
    empty.hidden = matching > 0;
    more.hidden = matching <= limit;
    const current = new URL(location.href);
    for (const name of ["q", "objectif", "annee", "tier"]) {
      if (controls[name].value) current.searchParams.set(name, controls[name].value);
      else current.searchParams.delete(name);
    }
    if (location.protocol !== "file:") history.replaceState(null, "", current);
    for (const choice of document.querySelectorAll("[data-pick]")) {
      if (choice.dataset.pick === controls.objectif.value) choice.setAttribute("aria-current", "true");
      else choice.removeAttribute("aria-current");
    }
  };
  const refilter = () => { limit = limitStep; update(); };
  form.addEventListener("input", refilter);
  form.addEventListener("change", refilter);
  form.addEventListener("submit", (event) => event.preventDefault());
  for (const choice of document.querySelectorAll("[data-pick]")) {
    choice.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      form.reset();
      controls.objectif.value = choice.dataset.pick;
      refilter();
      document.getElementById("strategies").scrollIntoView();
    });
  }
  document.querySelector("[data-reset]").addEventListener("click", () => {
    form.reset();
    refilter();
    controls.q.focus();
  });
  more.addEventListener("click", () => {
    const next = cards.filter((card) => !card.hidden).length;
    limit += limitStep;
    update();
    cards.filter((card) => !card.hidden)[next]?.querySelector("a")?.focus();
  });
  update();
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function compareCard(play) {
  const article = element("article", null, "comparison-card");
  article.append(element("span", "Tier " + play.tier, "tier tier-" + play.tier));
  const link = element("a", play.title);
  link.href = play.id + ".html";
  const title = element("h2");
  title.append(link);
  article.append(title);
  const result = element("div", null, "result-box");
  result.append(element("span", "Résultat du modèle"), element("strong", play.metric), element("p", play.metric_label));
  if (play.figures.length) {
    const list = element("dl");
    for (const [label, value] of play.figures) {
      const fact = element("div");
      fact.append(element("dt", label), element("dd", value));
      list.append(fact);
    }
    result.append(list);
  }
  article.append(result, element("h3", "Conditions d’accès"));
  const conditions = element("ul");
  for (const condition of play.requirements) conditions.append(element("li", condition));
  article.append(conditions, element("h3", "Limites du scénario"));
  const caveats = element("ul");
  for (const caveat of play.caveats) caveats.append(element("li", caveat));
  article.append(caveats);
  return article;
}

function initComparison(form) {
  const plans = window.CK3_PLANS;
  const results = document.querySelector("[data-comparison]");
  const category = form.elements.objectif;
  const first = form.elements.premier;
  const second = form.elements.second;
  const url = new URL(location.href);
  const desired = plans.find((play) => play.id === url.searchParams.get("plan"));
  const desiredSecond = url.searchParams.get("avec");
  if (desired) category.value = desired.category;
  const paint = () => {
    const inspected = [first.value, second.value].map((id) => plans.find((play) => play.id === id)).filter(Boolean);
    results.replaceChildren(...inspected.filter((play, i) => i === 0 || play.id !== inspected[0].id).map(compareCard));
    const current = new URL(location.href);
    current.searchParams.set("plan", first.value);
    if (second.value) current.searchParams.set("avec", second.value);
    else current.searchParams.delete("avec");
    if (location.protocol !== "file:") history.replaceState(null, "", current);
  };
  const updateSecond = (chosen) => {
    const comparable = plans.filter((play) => play.category === category.value && play.id !== first.value);
    second.replaceChildren(...comparable.map((play) => new Option(play.title, play.id)));
    second.disabled = comparable.length === 0;
    if (comparable.some((play) => play.id === chosen)) second.value = chosen;
    paint();
  };
  const fill = (one, two) => {
    const matching = plans.filter((play) => play.category === category.value);
    first.replaceChildren(...matching.map((play) => new Option(play.title, play.id)));
    if (matching.some((play) => play.id === one)) first.value = one;
    updateSecond(two);
  };
  category.addEventListener("change", () => fill());
  first.addEventListener("change", () => updateSecond(second.value));
  second.addEventListener("change", paint);
  form.addEventListener("submit", (event) => event.preventDefault());
  fill(desired?.id, desiredSecond);
}

const catalog = document.querySelector("[data-filters]");
if (catalog) initCatalog(catalog);
const compare = document.querySelector("[data-compare]");
if (compare && Array.isArray(window.CK3_PLANS)) initComparison(compare);
