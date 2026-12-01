import { addDays, fold, matchEvents, weekStart } from './model.mjs';
import { categories, events, profiles, resources } from './data.mjs';

const icons = {
  search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 3v5m8-5v5M4 10h16"/>',
  heart: '<path d="M20 5.5a4.7 4.7 0 0 0-7 0l-1 1-1-1a4.7 4.7 0 0 0-7 0c-2 2-1.6 5.1.3 7l7.7 7.4 7.7-7.4c1.9-1.9 2.3-5 .3-7Z"/>',
  spark: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  mountain: '<path d="m2 19 7-13 4 6 3-4 6 11H2Zm5-9 2 2 2-2"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2m1-14a3 3 0 0 1 0 6m5 8v-2a5 5 0 0 0-3-4"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
  prev: '<path d="m14 5-7 7 7 7"/>', next: '<path d="m10 5 7 7-7 7"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const date = (value, options = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(new Date(value + 'T12:00:00Z'));
const money = value => value ? new Intl.NumberFormat('fr-FR', {
  style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0
}).format(value) : 'Gratuit';
const categoriesOfEvents = categories.slice(0, 4).map(([name]) => name);
const cities = [...new Set(events.map(event => event.city))].sort((a, b) => a.localeCompare(b, 'fr'));
const status = document.querySelector('#status');
const main = document.querySelector('#main');
const detail = document.querySelector('#detail');
const detailBody = document.querySelector('#detail-body');

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('explorateur-' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem('explorateur-' + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const favorites = new Set(read('favoris', []));
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
let agendaWeek = weekStart(events[0]?.date || today);
let activeFilters = {};
let view = 'liste';
let profileType = '';
let resourceType = '';
let toastTimer;
let detailOpener;
let currentPage;

function notify(message) {
  status.hidden = false;
  status.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { status.hidden = true; }, 3200);
}

function picture(name, extra = '') {
  return `<img src="images/${name}.webp" alt="" width="744" height="500" ${extra}>`;
}

function favoriteButton(id, title) {
  const saved = favorites.has(id);
  return `<button class="favorite icon-button" data-favorite="${id}" type="button" aria-label="${escape(title)} — favori" aria-pressed="${saved}" title="${saved ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${icon('heart')}</button>`;
}

function eventCard(event) {
  return `<article class="card event-card">
    <div class="card-media">${picture(event.image, 'loading="lazy"')}
      <span class="listing-type">${event.category}</span>${favoriteButton(event.id, event.title)}
    </div>
    <div class="card-body">
      <div class="event-date">${icon('calendar')} ${date(event.date)} · ${event.time.replace(':', ' h ')}</div>
      <h3><button class="text-button stretched" data-event="${event.id}">${event.title}</button></h3>
      <div class="card-location">${icon('pin')} ${event.city} <span>·</span> ${event.language}</div>
      <p>${event.description}</p>
      <div class="card-footer"><span>${event.host}</span><strong>${money(event.price)}</strong></div>
    </div>
  </article>`;
}

function profileCard(profile) {
  return `<article class="card"><div class="card-media">${picture(profile.image, 'loading="lazy"')}<span class="listing-type">${profile.type}</span></div>
    <div class="card-body"><div class="card-location">${icon('pin')} ${profile.city}</div>
    <h3><button class="text-button stretched" data-profile="${profile.id}">${profile.name}</button></h3><p>${profile.description}</p></div></article>`;
}

function resourceCard(resource) {
  return `<article class="card"><div class="card-media">${picture(resource.image, 'loading="lazy"')}<span class="listing-type">${resource.type}</span></div>
    <div class="card-body"><div class="event-date">${resource.topic} · ${resource.length}</div>
    <h3><button class="text-button stretched" data-resource="${resource.id}">${resource.title}</button></h3><p>${resource.description}</p></div></article>`;
}

function options(items, selected, placeholder) {
  return `<option value="">${placeholder}</option>` + items.map(item => {
    const [value, label] = Array.isArray(item) ? item : [item, item];
    return `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(label)}</option>`;
  }).join('');
}

function searchForm(home = false) {
  const filters = home ? {} : activeFilters;
  const prefix = home ? 'home' : 'catalog';
  return `<form class="search-panel ${home ? 'home-search' : ''}" id="${prefix}-search" role="search">
    <div class="search-main">
      <label class="search-field query-field" for="${prefix}-query">${icon('search')}<span><b>Quoi ?</b>
        <input id="${prefix}-query" name="query" type="search" placeholder="Yoga, nature, créativité…" value="${escape(filters.query)}"></span></label>
      <label class="search-field" for="${prefix}-city">${icon('pin')}<span><b>Où ?</b>
        <select id="${prefix}-city" name="city">${options(cities, filters.city, 'Tous les lieux')}</select></span></label>
      <label class="search-field" for="${prefix}-category">${icon('spark')}<span><b>Quel format ?</b>
        <select id="${prefix}-category" name="category">${options(categoriesOfEvents, filters.category, 'Tous les types')}</select></span></label>
      <button class="button button-orange search-submit" type="submit">${icon('search')} Rechercher</button>
    </div>
    ${home ? '' : `<div class="filters-extra">
      <label>À partir du <input name="from" type="date" value="${escape(filters.from)}"></label>
      <label>Jusqu’au <input name="to" type="date" value="${escape(filters.to)}"></label>
      <label>Budget <select name="price">${options([['free', 'Gratuit'], ['paid', 'Payant']], filters.price, 'Tous les prix')}</select></label>
      <label>Langue <select name="language">${options(['Français', 'Anglais'], filters.language, 'Toutes les langues')}</select></label>
      <button class="button button-outline" id="reset-filters" type="button">Réinitialiser</button>
    </div>`}
  </form>`;
}

function sectionHead(title, description, linkText, href) {
  return `<div class="section-head"><div><h2>${title}</h2><p>${description}</p></div><a class="button button-outline" href="${href}">${linkText}</a></div>`;
}

function home() {
  return `<section class="hero">
    ${picture('pyrenees', 'class="hero-photo" fetchpriority="high"')}
    <div class="shell hero-content">
      <p class="eyebrow hero-label">${icon('pin')} TOULOUSE & ENVIRONS</p>
      <h1>Explorez ce qui<br><em>vous fait du bien.</em></h1>
      <p class="hero-description">Des expériences à vivre, des ressources pour aller plus loin et des personnes à rencontrer près de chez vous.</p>
    </div>
  </section>
  <div class="shell search-wrap">${searchForm(true)}</div>
  <section class="shell block events-block">
    ${sectionHead('Les prochains rendez-vous', 'Un aperçu des ateliers, cours et retraites près de Toulouse.', 'Voir tout l’agenda', '#explorer')}
    <p class="demo-note">Aperçu du pilote · Événements de démonstration</p>
    <div class="cards">${events.slice(0, 3).map(eventCard).join('')}</div>
  </section>
  <section class="category-section"><div class="shell block">
    <h2>Explorez à votre rythme</h2>
    <div class="category-grid">${categories.map(([label, symbol, note]) => `<a class="category" href="${label === 'Ressources' ? '#inspiration' : label === 'Lieux' ? '#rencontres' : '#explorer'}" data-category="${label}">
      <span class="category-icon">${icon(symbol)}</span><strong>${label}</strong><small>${note}</small></a>`).join('')}</div>
  </div></section>
  <section class="shell block">
    ${sectionHead('Le carnet de l’Explorateur', 'Des lectures et des pratiques à essayer entre deux rencontres.', 'Voir les ressources', '#inspiration')}
    <div class="cards">${resources.slice(0, 3).map(resourceCard).join('')}</div>
  </section>
  <section class="shell block">
    ${sectionHead('Celles et ceux qui vous accueillent', 'Découvrez les personnes, les collectifs et les lieux derrière les activités.', 'Ouvrir l’annuaire', '#rencontres')}
    <p class="demo-note">Aperçu du pilote · Profils de démonstration</p>
    <div class="cards">${profiles.slice(0, 3).map(profileCard).join('')}</div>
  </section>
  <section class="shell block"><div class="callout"><div><h2>Vous animez une activité ?</h2><p>Préparez une proposition pour l’agenda local.</p></div><a class="button button-orange" href="#contribuer">Proposer une activité</a></div></section>`;
}

function pageHeading(label, title, copy, symbol) {
  return `<div class="page-hero"><div class="shell">
    <p class="eyebrow">${icon(symbol)} ${label}</p><h1>${title}</h1><p>${copy}</p>
  </div></div>`;
}

function empty(title, copy, action = '') {
  return `<div class="empty"><h2>${title}</h2><p>${copy}</p>${action}</div>`;
}

function agenda() {
  return `${pageHeading('EXPLORER', 'L’agenda des expériences', 'Trouvez des ateliers, cours, retraites et rencontres autour de Toulouse.', 'calendar')}
  <section class="shell page-body">${searchForm()}<div class="results-toolbar">
    <p id="result-count" aria-live="polite"></p>
    <div class="segmented" aria-label="Vue de l’agenda">
      <button type="button" data-view="liste" aria-pressed="${view === 'liste'}">${icon('list')} Liste</button>
      <button type="button" data-view="calendrier" aria-pressed="${view === 'calendrier'}">${icon('calendar')} Semaine</button>
    </div>
  </div>
  <p class="demo-note">Aperçu du pilote · Événements de démonstration</p><div id="agenda-results"></div></section>`;
}

function renderAgendaResults() {
  const found = matchEvents(events, activeFilters);
  const target = document.querySelector('#agenda-results');
  document.querySelector('#result-count').textContent = `${found.length} ${found.length === 1 ? 'activité' : 'activités'}`;
  document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', button.dataset.view === view));
  if (view === 'liste') {
    target.innerHTML = found.length ? `<div class="cards">${found.map(eventCard).join('')}</div>` :
      empty('Aucune activité trouvée', 'Modifiez vos filtres pour élargir la recherche.');
    return;
  }
  const last = addDays(agendaWeek, 6);
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(agendaWeek, index);
    const entries = found.filter(event => event.date === day);
    return `<div class="week-day"><strong>${date(day)}</strong>${entries.map(event => `<button data-event="${event.id}" type="button"><small>${event.time}</small>${event.title}</button>`).join('') || '<span>—</span>'}</div>`;
  }).join('');
  target.innerHTML = `<div class="week">
    <div class="week-nav"><button class="icon-button" data-week="-7" aria-label="Semaine précédente">${icon('prev')}</button>
      <strong>Du ${date(agendaWeek, { day: 'numeric', month: 'short' })} au ${date(last, { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
      <button class="icon-button" data-week="7" aria-label="Semaine suivante">${icon('next')}</button></div>
      <div class="week-grid">${days}</div></div>`;
}

function facets(items, selected, type) {
  return `<div class="facets" aria-label="Filtres">${[['', 'Tout voir'], ...items.map(item => [item, item])].map(([value, name]) =>
    `<button type="button" data-facet="${type}" data-value="${value}" aria-pressed="${value === selected}">${name}</button>`).join('')}</div>`;
}

function library() {
  const visible = resources.filter(resource => !resourceType || resource.type === resourceType);
  return `${pageHeading('S’INSPIRER', 'Le carnet de l’Explorateur', 'Des ressources pour préparer une rencontre, essayer une pratique ou approfondir un sujet.', 'book')}
  <section class="shell page-body">${facets(['Article', 'Pratique'], resourceType, 'resource')}
  <div id="library-results" class="cards">${visible.map(resourceCard).join('')}</div></section>`;
}

function directory() {
  const visible = profiles.filter(profile => !profileType || profile.type === profileType);
  return `${pageHeading('RENCONTRER', 'Le répertoire local', 'Explorez les approches des facilitateur·ices, des collectifs et des lieux qui accueillent les activités.', 'people')}
  <section class="shell page-body">${facets(['Collectif', 'Facilitatrice', 'Lieu'], profileType, 'profile')}
  <p class="demo-note">Aperçu du pilote · Profils de démonstration</p>
  <div id="directory-results" class="cards">${visible.map(profileCard).join('')}</div></section>`;
}

function saved() {
  const visible = events.filter(event => favorites.has(event.id));
  return `${pageHeading('MON EXPLORATION', 'Mes favoris', 'Retrouvez les activités enregistrées sur ce navigateur.', 'heart')}
  <section class="shell page-body">${visible.length ? `<p class="demo-note">Aperçu du pilote · Événements de démonstration</p><div class="cards">${visible.map(eventCard).join('')}</div>` :
    empty('Aucun favori pour le moment', 'Enregistrez une activité avec le bouton en forme de cœur.', '<a class="button button-dark" href="#explorer">Explorer l’agenda</a>')}</section>`;
}

function contribute() {
  const draft = read('proposition', {});
  return `${pageHeading('CONTRIBUER', 'Proposer une activité', 'Préparez une fiche et téléchargez-la pour la transmettre à l’équipe du pilote.', 'spark')}
  <section class="shell page-body"><form id="proposal" class="proposal">
    <p>Votre brouillon peut être enregistré sur cet appareil. Le téléchargement crée un fichier à partager vous-même.</p>
    <div class="form-grid">
      <label>Nom de l’activité <input name="title" value="${escape(draft.title)}" maxlength="120" required></label>
      <label>Organisateur·ice <input name="host" value="${escape(draft.host)}" maxlength="120" required></label>
      <label>Format <select name="category" required>${options(categoriesOfEvents, draft.category, 'Choisir un format')}</select></label>
      <label>Ville ou zone <input name="city" value="${escape(draft.city)}" maxlength="100" required></label>
      <label>Date <input name="date" type="date" value="${escape(draft.date)}" required></label>
      <label>Heure <input name="time" type="time" value="${escape(draft.time)}" required></label>
      <label>Langue(s) <input name="language" value="${escape(draft.language)}" maxlength="100" required></label>
      <label>Tarif (€) <input name="price" type="number" min="0" step="0.01" value="${escape(draft.price)}"></label>
      <label class="wide">Lien d’inscription <input name="bookingUrl" type="url" placeholder="https://" value="${escape(draft.bookingUrl)}" maxlength="400"></label>
      <label class="wide">Description et informations pratiques <textarea name="description" rows="5" maxlength="2000" required>${escape(draft.description)}</textarea></label>
    </div>
    <div class="form-actions"><button class="button button-outline" type="button" id="save-draft">Enregistrer le brouillon</button>
    <button class="button button-dark" type="submit">Télécharger la fiche</button></div>
  </form></section>`;
}

function about() {
  return `${pageHeading('LE PROJET', 'Découvrir, apprendre et rencontrer', 'L’Explorateur conscient rassemble des initiatives de connaissance de soi, de mieux-être et de lien au collectif.', 'spark')}
    <section class="shell page-body prose">
      <h2>Un départ à l’échelle locale</h2><p>Le pilote prend Toulouse et ses environs comme terrain d’exploration. Il réunit un agenda, un carnet de ressources et un annuaire des personnes et des lieux qui accueillent ces pratiques.</p>
      <h2>Des fiches pour choisir librement</h2><p>Chaque fiche présente le format, la date, le lieu, les langues, le prix et les informations pratiques. Quand un lien est disponible, l’inscription s’effectue auprès de l’organisateur.</p>
      <h2>Des propositions diverses</h2><p>Vous pouvez venir pour une lecture, un atelier ou une rencontre. Le projet donne de la place à des approches variées et invite chaque personne à choisir ce qui lui convient.</p>
      <a class="button button-dark" href="#contribuer">Contribuer au pilote</a>
    </section>`;
}

const pages = { accueil: home, explorer: agenda, inspiration: library, rencontres: directory, favoris: saved, contribuer: contribute, 'a-propos': about };
function render(resetScroll = false) {
  const asked = location.hash.slice(1);
  currentPage = Object.hasOwn(pages, asked) ? asked : 'accueil';
  if (detail.open) detail.close();
  main.innerHTML = pages[currentPage]();
  if (currentPage === 'explorer') renderAgendaResults();
  document.querySelectorAll('#navigation a, #favorites-link').forEach(link => {
    if (link.hash === '#' + currentPage) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('.site-header').classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Ouvrir le menu');
  if (resetScroll) window.scrollTo(0, 0);
}

function showDetail(body, opener) {
  if (!detail.open) detailOpener = opener;
  detailBody.innerHTML = body;
  if (!detail.open) detail.showModal();
  detail.querySelector('.close-dialog').focus();
  detail.scrollTop = 0;
}

function safeLink(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function showEvent(event, opener) {
  const booking = safeLink(event.bookingUrl);
  const reservation = booking && !event.demo ?
    `<a class="button button-dark" href="${escape(booking)}" target="_blank" rel="noopener noreferrer">S’inscrire auprès de l’organisateur</a>` :
    `<p class="demo-note">${event.demo ? 'Cette fiche est un exemple. Les inscriptions sont fermées.' : 'Le lien d’inscription reste à confirmer.'}</p>`;
  showDetail(`${picture(event.image, 'class="dialog-image"')}<div class="dialog-copy">
    <p class="eyebrow">${event.category}</p><h2 id="dialog-title">${event.title}</h2>
    <div class="facts"><span>${icon('calendar')} ${date(event.date)} · ${event.time}</span><span>${icon('pin')} ${event.city}</span><span>${event.language}</span><strong>${money(event.price)}</strong></div>
    <p>${event.description}</p><h3>Informations pratiques</h3><p>${event.practical}</p>
    <div class="tag-list">${event.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
    <p>Proposé par <button class="text-button inline-link" data-profile="${event.hostId}">${event.host}</button></p>
    <div class="dialog-actions">${reservation}${favoriteButton(event.id, event.title)}</div></div>`, opener);
}

function showProfile(profile, opener) {
  const linked = events.filter(event => event.hostId === profile.id);
  showDetail(`${picture(profile.image, 'class="dialog-image"')}<div class="dialog-copy">
    <p class="eyebrow">${profile.type} · Profil de démonstration</p><h2 id="dialog-title">${profile.name}</h2>
    <p class="facts">${icon('pin')} ${profile.city}</p><p>${profile.description}</p><h3>Son approche</h3><p>${profile.approach}</p>
    ${linked.length ? `<h3>Prochains rendez-vous</h3><ul class="related">${linked.map(event => `<li><button class="text-button inline-link" data-event="${event.id}">${event.title}</button> <span>· ${date(event.date)}</span></li>`).join('')}</ul>` : ''}</div>`, opener);
}

function showResource(resource, opener) {
  showDetail(`${picture(resource.image, 'class="dialog-image"')}<div class="dialog-copy">
    <p class="eyebrow">${resource.type} · ${resource.length}</p><h2 id="dialog-title">${resource.title}</h2><p>${resource.description}</p>
    ${resource.sections.map(([title, copy]) => `<h3>${title}</h3><p>${copy}</p>`).join('')}</div>`, opener);
}

function setFavorite(id) {
  const wasSaved = favorites.delete(id);
  if (!wasSaved) favorites.add(id);
  const persisted = write('favoris', [...favorites]);
  document.querySelectorAll('[data-favorite]').forEach(button => {
    if (button.dataset.favorite !== id) return;
    button.setAttribute('aria-pressed', !wasSaved);
    button.title = wasSaved ? 'Ajouter aux favoris' : 'Retirer des favoris';
  });
  if (currentPage === 'favoris' && !detail.open) {
    main.innerHTML = saved();
    main.querySelector('h1').setAttribute('tabindex', '-1');
    main.querySelector('h1').focus();
  }
  notify(persisted ? (wasSaved ? 'Activité retirée des favoris.' : 'Activité ajoutée aux favoris.') :
    'Favoris disponibles pendant cette visite.');
}

function downloadProposal(data) {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `activite-${fold(data.title).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proposition'}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('Fiche prête à être partagée.');
}

const menuButton = document.querySelector('#menu-button');
menuButton.innerHTML = icon('menu');
document.querySelector('#favorites-link').innerHTML = icon('heart');
const close = detail.querySelector('.close-dialog');
close.innerHTML = icon('close');
close.addEventListener('click', () => detail.close());
detail.addEventListener('click', event => { if (event.target === detail) detail.close(); });
detail.addEventListener('close', () => {
  if (currentPage === 'favoris' && detailOpener?.dataset.event && !favorites.has(detailOpener.dataset.event)) {
    main.innerHTML = saved();
    const title = main.querySelector('h1');
    title.setAttribute('tabindex', '-1');
    title.focus();
  } else if (detailOpener?.isConnected) {
    detailOpener.focus();
  }
});
menuButton.addEventListener('click', () => {
  const open = document.querySelector('.site-header').classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
});

document.addEventListener('click', event => {
  const control = event.target.closest('button, a[data-category]');
  if (!control) return;
  const { event: eventId, profile, resource, favorite, category, week, view: nextView, facet, value } = control.dataset;
  if (eventId) showEvent(events.find(item => item.id === eventId), control);
  if (profile) showProfile(profiles.find(item => item.id === profile), control);
  if (resource) showResource(resources.find(item => item.id === resource), control);
  if (favorite) setFavorite(favorite);
  if (category === 'Lieux') profileType = 'Lieu';
  if (categoriesOfEvents.includes(category)) {
    activeFilters = { category };
    view = 'liste';
  }
  if (week) {
    agendaWeek = addDays(agendaWeek, Number(week));
    renderAgendaResults();
    document.querySelector(`[data-week="${week}"]`).focus();
  }
  if (nextView) {
    view = nextView;
    renderAgendaResults();
  }
  if (facet) {
    if (facet === 'resource') resourceType = value;
    if (facet === 'profile') profileType = value;
    render();
    [...main.querySelectorAll('[data-facet]')].find(button => button.dataset.value === value)?.focus();
  }
  if (control.id === 'reset-filters') {
    activeFilters = {};
    agendaWeek = weekStart(events[0]?.date || today);
    render();
    document.querySelector('#catalog-query').focus();
  }
  if (control.id === 'save-draft') {
    const draft = Object.fromEntries(new FormData(document.querySelector('#proposal')));
    notify(write('proposition', draft) ? 'Brouillon enregistré sur cet appareil.' : 'Le navigateur bloque l’enregistrement du brouillon.');
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  const values = Object.fromEntries(new FormData(form));
  if (form.id === 'home-search' || form.id === 'catalog-search') {
    event.preventDefault();
    const end = form.elements.to;
    if (end && values.to && values.from && values.to < values.from) {
      end.setCustomValidity('La date de fin doit être égale ou postérieure à la date de début.');
      end.reportValidity();
      return;
    }
    activeFilters = values;
    const first = matchEvents(events, values)[0];
    agendaWeek = weekStart(values.from || first?.date || today);
    if (form.id === 'home-search') {
      view = 'liste';
      location.hash = 'explorer';
    } else {
      renderAgendaResults();
    }
  }
  if (form.id === 'proposal') {
    event.preventDefault();
    const booking = form.elements.bookingUrl;
    if (booking.value && !safeLink(booking.value)) {
      booking.setCustomValidity('Saisissez un lien commençant par https:// ou http://.');
      booking.reportValidity();
      return;
    }
    downloadProposal(values);
  }
});
document.addEventListener('input', event => {
  if (event.target.form?.id === 'catalog-search') event.target.form.elements.to.setCustomValidity('');
  if (event.target.name === 'bookingUrl') event.target.setCustomValidity('');
});
window.addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  render(true);
  main.setAttribute('tabindex', '-1');
  main.focus({ preventScroll: true });
});
render();
