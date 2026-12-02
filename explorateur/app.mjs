import { addDays, fold, matchEvents, monthDays, monthStart, moveMonths, weekStart } from './model.mjs';
import { categories, events, profiles, resources } from './data.mjs';
import { isayaUrl, isayaEvents, isayaCheckedOn, places, isPast, matchIsaya, shelves, retreatChecks } from './discovery.mjs';
import { mountGlobe } from './globe.mjs';
import { autopilot, editorialArticles, parentDossiers, readingGroups } from './editorial.mjs';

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
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  headphones: '<path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="5" height="7" rx="2"/><rect x="16" y="12" width="5" height="7" rx="2"/>',
  article: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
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
const resourceFormats = [
  { type: 'Vidéo', label: 'Vidéos', slug: 'videos', icon: 'video' },
  { type: 'Podcast', label: 'Podcasts', slug: 'podcasts', icon: 'headphones' },
  { type: 'Article', label: 'Articles', slug: 'articles', icon: 'article' },
  { type: 'Pratique', label: 'Pratiques', slug: 'pratiques', icon: 'spark' }
];
const libraryResources = [...resources, ...editorialArticles];
const resourceTopics = [...new Set(libraryResources.map(resource => resource.topic))].sort((a, b) => a.localeCompare(b, 'fr'));
const agendaRoutes = { liste: '#explorer', semaine: '#explorer/semaine', mois: '#explorer/calendrier' };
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
const firstAgendaDay = events[0]?.date || today;
let agendaWeek = weekStart(firstAgendaDay);
let agendaMonth = monthStart(firstAgendaDay);
let agendaDay = firstAgendaDay;
let activeFilters = {};
let view = 'liste';
let profileType = '';
let resourceFilters = {};
let isayaFilters = {};
let isayaPeriod = 'all';
let feedbackEvent = '';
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
  const isEditorial = Number.isInteger(resource.group);
  const visual = isEditorial ? '' : resource.poster
    ? `<img src="${escape(resource.poster)}" alt="" width="1280" height="720" loading="lazy"><span class="card-play" aria-hidden="true">${icon('video')}</span>`
    : picture(resource.image, 'loading="lazy"');
  const media = isEditorial ? '' : `<div class="card-media${resource.poster ? ' card-video-cover' : ''}">${visual}<span class="listing-type">${resource.type}</span></div>`;
  return `<article class="card${isEditorial ? ` article-card article-tone-${resource.group}` : ''}">${media}
    <div class="card-body">
      <div class="event-date">${isEditorial ? icon('article') + ' ' + escape(resource.topic) : escape(resource.shelf)} · ${escape(resource.length)}</div>
      <h3><button class="text-button stretched" data-resource="${escape(resource.id)}">${escape(resource.title)}</button></h3>
      <p>${escape(resource.description)}</p>${resource.source ? `<div class="card-footer"><span>${escape(resource.source)}</span></div>` : ''}
    </div></article>`;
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
      <button class="button button-accent search-submit" type="submit">${icon('search')} Rechercher</button>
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
  const spotlight = isayaEvents.slice(0, 3);
  const links = { Retraites: '#retraites', Lieux: '#rencontres', Ressources: '#inspiration' };
  return `${atlas()}
  <section class="shell block events-block">
    ${sectionHead('Isaya Events', 'Des événements qui rapprochent les personnes avant, pendant et après le rendez-vous.', 'Explorer Isaya Events', '#isaya')}
    <p class="snapshot-note">Sélection de l’agenda officiel, vérifiée le ${date(isayaCheckedOn, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
    <div class="cards">${spotlight.map(isayaCard).join('')}</div>
  </section>
  <section class="category-section"><div class="shell block">
    ${sectionHead('Explorer autour de Toulouse', 'Ateliers, pratiques régulières, retraites et rencontres du pilote.', 'Voir l’agenda local', '#explorer')}
    <div class="search-local">${searchForm(true)}</div>
    <div class="category-grid">${categories.map(([label, symbol, note]) => `<a class="category" href="${links[label] || '#explorer'}" data-category="${label}">
      <span class="category-icon">${icon(symbol)}</span><strong>${label}</strong><small>${note}</small></a>`).join('')}</div>
  </div></section>
  <section class="shell block">
    ${sectionHead('Bibliothèque consciente', 'Des articles, pratiques, vidéos et podcasts pour explorer à votre rythme.', 'Voir les ressources', '#inspiration')}
    ${libraryFormatChoices(true)}
    ${dossierCards()}
  </section>
  <section class="shell block">
    ${sectionHead('Celles et ceux qui vous accueillent', 'Découvrez les personnes, les collectifs et les lieux derrière les activités.', 'Ouvrir l’annuaire', '#rencontres')}
    <p class="demo-note">Aperçu du pilote · Profils de démonstration</p>
    <div class="cards">${profiles.slice(0, 3).map(profileCard).join('')}</div>
  </section>
  <section class="shell block"><div class="callout"><div><h2>Faites évoluer le pilote</h2><p>Proposez une activité ou partagez votre expérience de la plateforme.</p></div><div class="atlas-actions"><a class="button button-accent" href="#contribuer">Proposer une activité</a><a class="button atlas-outline" href="#retour">Préparer un retour</a></div></div></section>`;
}

function atlas() {
  const first = places[0];
  return `<section class="atlas" data-atlas>
    <div class="shell atlas-layout">
      <div class="atlas-editorial">
        <p class="eyebrow atlas-region">${icon('pin')} PILOTE · TOULOUSE ET ENVIRONS</p>
        <h1>Le monde se découvre<br><em>en se rencontrant.</em></h1>
        <p>Explorez des événements près de chez vous et prolongez les rencontres avec la Bibliothèque consciente.</p>
        <div class="atlas-actions">
          <a class="button button-accent" href="#isaya">${icon('calendar')} Voir Isaya Events</a>
          <a class="button atlas-outline" href="#inspiration">${icon('book')} Ouvrir la bibliothèque</a>
        </div>
      </div>
      <div class="atlas-map">
        <div class="globe-stage">
          <div class="globe-orbit" aria-hidden="true"></div>
          <canvas width="400" height="400" tabindex="0" aria-label="Globe terrestre interactif" aria-describedby="globe-help"></canvas>
          <button type="button" class="globe-pin" data-atlas-open aria-label="Voir les événements à Toulouse">Toulouse</button>
        </div>
        <div class="atlas-panel">
          <div class="atlas-controls">
            <button type="button" class="icon-button" data-atlas-rotate="-16" aria-label="Tourner le globe vers l’ouest">${icon('prev')}</button>
            <button type="button" class="icon-button" data-atlas-reset aria-label="Recentrer le globe sur Toulouse">${icon('globe')}</button>
            <button type="button" class="icon-button" data-atlas-rotate="16" aria-label="Tourner le globe vers l’est">${icon('next')}</button>
          </div>
          <p id="globe-help">Faites pivoter le globe ou choisissez une ville.</p>
          <div class="atlas-places" aria-label="Villes à explorer">
            ${places.map(place => `<button type="button" data-atlas-place="${place.id}" aria-pressed="${place.id === first.id}">${place.name}</button>`).join('')}
          </div>
          <div class="atlas-place-info"><span id="globe-caption" aria-live="polite">${first.note}</span><button type="button" class="text-button inline-link" data-atlas-open>Voir les événements</button></div>
        </div>
      </div>
    </div>
  </section>`;
}

function isayaDate(event) {
  const format = { day: 'numeric', month: 'long', year: 'numeric' };
  const last = date(event.end || event.start, format);
  if (!event.end || event.end === event.start) return last;
  if (event.end.slice(0, 7) === event.start.slice(0, 7)) return `${Number(event.start.slice(-2))}–${last}`;
  return `${date(event.start, { day: 'numeric', month: 'long' })} au ${last}`;
}

function isayaCard(event) {
  return `<article class="card isaya-card">
    <div class="isaya-art art-${event.color}" aria-hidden="true"><span>${event.city}</span></div>
    <div class="card-body">
      <p class="event-date">${icon('calendar')} ${isayaDate(event)}</p>
      <h3><button type="button" class="text-button stretched" data-isaya-event="${event.id}">${event.title}</button></h3>
      <p class="card-location">${icon('pin')} ${event.city} · ${event.theme}</p>
      <p>${event.description}</p>
      <div class="card-footer"><span>Isaya Events</span><strong>${isPast(event, today) ? 'Terminé' : 'À venir'}</strong></div>
    </div>
  </article>`;
}

function isaya() {
  return `${pageHeading('ÉVÉNEMENTS', 'Isaya Events', 'Découvrez la sélection issue de l’agenda public d’Isaya et ouvrez les fiches officielles pour accéder au programme et aux options de participation.', 'calendar')}
  <section class="shell page-body">
    <form id="isaya-search" class="search-panel isaya-search" role="search">
      <div class="search-main">
        <label class="search-field query-field">${icon('search')}<span><b>Événement ou thème</b><input type="search" name="query" placeholder="Nom, conférences, rencontres…" value="${escape(isayaFilters.query)}"></span></label>
        <label class="search-field">${icon('pin')}<span><b>Ville</b><select name="city">${options(places.map(place => place.name), isayaFilters.city, 'Toutes les villes')}</select></span></label>
        <button class="button button-accent search-submit" type="submit">${icon('search')} Rechercher</button>
      </div>
    </form>
    <div class="results-toolbar">
      <div class="facets compact" role="group" aria-label="Période">
        ${[['all', 'Tout voir'], ['future', 'À venir'], ['past', 'Archives']].map(([value, name]) =>
          `<button type="button" data-isaya-period="${value}" aria-pressed="${isayaPeriod === value}">${name}</button>`).join('')}
      </div>
      <a class="button button-outline" href="${isayaUrl}" target="_blank" rel="noopener noreferrer">Agenda complet sur Isaya</a>
    </div>
    <p class="snapshot-note">Sélection vérifiée le ${date(isayaCheckedOn, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
    <div id="isaya-results" aria-live="polite"></div>
    <section class="isaya-bridge">
      <div><h2>Les rencontres avec Isaya</h2><p>Selon l’événement, les personnes inscrites peuvent repérer d’autres participants, échanger pendant le rendez-vous et retrouver leurs contacts après.</p></div>
      <a class="button button-outline" href="${isayaUrl}/a-propos" target="_blank" rel="noopener noreferrer">Découvrir le fonctionnement d’Isaya</a>
    </section>
  </section>`;
}

function renderIsayaResults() {
  const found = matchIsaya(isayaEvents, isayaFilters);
  const recent = found.filter(event => !isPast(event, today));
  const older = found.filter(event => isPast(event, today));
  const archive = older.length ? `<section><h2>Événements passés</h2><div class="cards">${older.map(isayaCard).join('')}</div></section>` :
    empty('Aucune archive trouvée', 'Essayez un autre nom ou choisissez toutes les villes.');
  const upcoming = recent.length ? `<section><h2>À venir</h2><div class="cards">${recent.map(isayaCard).join('')}</div></section>` :
    empty('Pas de rendez-vous à venir dans cette sélection', 'Consultez l’agenda officiel pour les annonces les plus récentes.',
      `<a class="button button-outline" href="${isayaUrl}" target="_blank" rel="noopener noreferrer">Consulter Isaya Events</a>`);
  document.querySelectorAll('[data-isaya-period]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.isayaPeriod === isayaPeriod)));
  document.querySelector('#isaya-results').innerHTML = isayaPeriod === 'future' ? upcoming :
    isayaPeriod === 'past' ? archive : upcoming + archive;
}

function showIsayaEvent(event, opener) {
  const past = isPast(event, today);
  showDetail(`<div class="isaya-art dialog-art art-${event.color}" aria-hidden="true"><span>${event.city}</span></div><div class="dialog-copy">
    <p class="eyebrow">ISAYA EVENTS · ${past ? 'ARCHIVE' : 'À VENIR'}</p><h2 id="dialog-title">${event.title}</h2>
    <div class="facts"><span>${icon('calendar')} ${isayaDate(event)}</span><span>${icon('pin')} ${event.venue}</span></div>
    <p>${event.description}</p>
    <div class="dialog-actions"><a class="button button-dark" href="${isayaUrl}/${event.slug}" target="_blank" rel="noopener noreferrer">Voir la fiche officielle sur Isaya</a>
    ${past ? `<a class="button button-outline" href="#retour" data-feedback-event="${event.id}">Préparer un retour</a>` : ''}</div>
  </div>`, opener);
}

function retreats() {
  const examples = events.filter(event => event.category === 'Retraites');
  return `${pageHeading('PRENDRE LE TEMPS', 'Les retraites', 'Explorez les séjours et retrouvez les informations à vérifier avant de choisir.', 'mountain')}
  <section class="shell page-body">
    <div class="retreat-checks"><h2>Bien choisir sa retraite</h2><div class="check-grid">${retreatChecks.map(([title, copy]) =>
      `<article><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></div>
    <h2 class="examples-title">Aperçu d’une fiche retraite</h2>
    <p class="demo-note">Séjour de démonstration</p>
    <div class="cards">${examples.map(eventCard).join('')}</div>
  </section>`;
}

function feedback() {
  const draft = read('retour', {});
  return `${pageHeading('PILOTE TOULOUSE', 'Votre retour d’expérience', 'Après un événement ou une visite du site, indiquez ce qui vous a aidé et ce qui vous a manqué.', 'people')}
  <section class="shell page-body"><form id="feedback" class="proposal">
    <p>Préparez un retour sans coordonnées personnelles. Le bouton télécharge un fichier que vous pouvez transmettre vous-même.</p>
    <div class="form-grid">
      <label>Votre expérience <select name="event">${options(isayaEvents.map(event => [event.id, event.title]), feedbackEvent || draft.event, 'Plateforme en général')}</select></label>
      <label>Facilité d’utilisation <select name="ease" required>${options(['Très simple', 'Assez simple', 'Assez difficile', 'Très difficile'], draft.ease, 'Choisir une réponse')}</select></label>
      <label class="wide">Qu’est-ce qui a bien fonctionné ? <textarea name="useful" rows="3" maxlength="800" required>${escape(draft.useful)}</textarea></label>
      <label class="wide">Que pourrait-on améliorer ? <textarea name="improve" rows="4" maxlength="1200">${escape(draft.improve)}</textarea></label>
    </div>
    <div class="form-actions"><button class="button button-outline" type="button" id="save-feedback">Enregistrer le brouillon</button>
    <button class="button button-dark" type="submit">Télécharger mon retour</button></div>
  </form></section>`;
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
      <button type="button" data-view="semaine" aria-pressed="${view === 'semaine'}">${icon('calendar')} Semaine</button>
      <button type="button" data-view="mois" aria-pressed="${view === 'mois'}">${icon('calendar')} Calendrier</button>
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
  if (view === 'mois') {
    target.innerHTML = renderMonth(found);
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

const monthWeekdays = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
const fullDay = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
const arrowDays = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

function dateSummary(count) {
  return count ? `${count} ${count === 1 ? 'événement' : 'événements'}` : 'Aucun événement';
}

function renderMonth(found) {
  const byDay = new Map();
  for (const event of found) {
    if (!byDay.has(event.date)) byDay.set(event.date, []);
    byDay.get(event.date).push(event);
  }
  const days = monthDays(agendaMonth).map(day => {
    if (!day) return '<span class="month-spacer" aria-hidden="true"></span>';
    const count = byDay.get(day)?.length || 0;
    const selected = day === agendaDay;
    return `<button class="month-day" type="button" data-day="${day}" tabindex="${selected ? 0 : -1}" aria-pressed="${selected}"
      ${day === today ? 'aria-current="date"' : ''} aria-label="${date(day, fullDay)} · ${dateSummary(count)}" aria-controls="month-details">
      <span>${Number(day.slice(-2))}</span>${count ? `<small aria-hidden="true">${count}</small>` : ''}
    </button>`;
  }).join('');
  const entries = byDay.get(agendaDay) || [];
  return `<div class="month-layout">
    <div class="month-calendar">
      <div class="month-nav">
        <button class="icon-button" type="button" data-month-shift="-1" aria-label="Mois précédent">${icon('prev')}</button>
        <h2 id="month-caption" aria-live="polite">${date(agendaMonth, { month: 'long', year: 'numeric' })}</h2>
        <button class="icon-button" type="button" data-month-shift="1" aria-label="Mois suivant">${icon('next')}</button>
      </div>
      <div class="month-grid" role="group" aria-labelledby="month-caption">
        ${monthWeekdays.map(day => `<span class="month-weekday" aria-hidden="true">${day}</span>`).join('')}
        ${days}
      </div>
      <div class="month-footer">
        <button type="button" class="button button-outline" data-month-today>Aujourd’hui</button>
        <span>Le chiffre indique le nombre d’événements.</span>
      </div>
    </div>
    <section class="month-details" id="month-details" aria-live="polite" aria-labelledby="month-day-title">
      <h2 id="month-day-title">${date(agendaDay, fullDay)}</h2>
      <p>${dateSummary(entries.length)}</p>
      ${entries.length ? `<ul class="month-entries">${entries.map(event => `<li>
        <button class="month-entry" type="button" data-event="${event.id}">
          <span class="event-date">${event.time.replace(':', ' h ')} · ${event.city}</span>
          <strong>${event.title}</strong>
          <span class="month-entry-action">Voir la fiche</span>
        </button>
      </li>`).join('')}</ul>` : '<p class="month-no-events">Choisissez une autre date ou modifiez les filtres.</p>'}
    </section>
  </div>`;
}

function showMonth(dateValue) {
  agendaMonth = monthStart(dateValue);
  agendaDay = dateValue;
  renderAgendaResults();
}

function facets(items, selected, type) {
  return `<div class="facets" aria-label="Filtres">${[['', 'Tout voir'], ...items.map(item => [item, item])].map(([value, name]) =>
    `<button type="button" data-facet="${type}" data-value="${value}" aria-pressed="${value === selected}">${name}</button>`).join('')}</div>`;
}

function libraryFormatChoices(home = false) {
  const formats = home ? resourceFormats : [{ label: 'Tout voir', slug: '', icon: 'list' }, ...resourceFormats];
  const items = formats.map(format => {
    const content = `<span class="format-icon">${icon(format.icon)}</span><strong>${format.label}</strong>`;
    return home
      ? `<a class="format-choice" href="#inspiration/${format.slug}">${content}</a>`
      : `<button class="format-choice" type="button" data-library-format="${format.slug}" aria-pressed="${(resourceFilters.type || '') === (format.type || '')}">${content}</button>`;
  }).join('');
  return `<div class="format-choices${home ? ' format-choices-home' : ''}" role="group" aria-label="Parcourir par format">${items}</div>`;
}

function setLibraryFilters(filters) {
  resourceFilters = filters;
  const format = resourceFormats.find(item => item.type === filters.type);
  const hash = format ? `#inspiration/${format.slug}` : '#inspiration';
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
  renderLibraryResults();
}

const parentsHub = {
  slug: 'parents', title: 'Accompagner ses enfants', image: 'images/dossiers/mettre-des-mots.jpeg',
  description: 'Quatre sujets pour accompagner les émotions des enfants et celles des parents.'
};

function dossierCards(dossiers = [autopilot, parentsHub]) {
  if (!dossiers.length) return '';
  return `<div class="dossier-choices">${dossiers.map(dossier => {
    const featured = dossier === autopilot;
    return `<article class="dossier-tile${featured ? ' dossier-tile-featured' : ''}">
      <img src="${escape(dossier.image)}" alt="" width="${featured ? 900 : 1600}" height="${featured ? 1600 : 900}" loading="lazy">
      <div><p class="eyebrow">${featured ? 'DOSSIER' : 'PARENTALITÉ'}</p>
      <h3><a class="stretched" href="#dossier/${dossier.slug}">${escape(dossier.title)}</a></h3>
      <p>${escape(dossier.description)}</p></div>
    </article>`;
  }).join('')}</div>`;
}

function dossierPage() {
  const section = location.hash.split('/')[1];
  if (section === 'parents') {
    return `${pageHeading('PARENTALITÉ', 'Accompagner ses enfants', 'Des ressources pour les moments de colère ou de frustration, et pour parler des émotions au quotidien.', 'people')}
      <section class="shell page-body">
      <a class="back-link" href="#inspiration">Bibliothèque consciente</a>
      <div class="cards parent-cards">${parentDossiers.map(dossier => `<article class="card">
        <div class="card-media dossier-cover"><img src="${escape(dossier.image)}" alt="" width="1600" height="900" loading="lazy"></div>
        <div class="card-body"><h2><a class="stretched" href="#dossier/${dossier.slug}">${escape(dossier.title)}</a></h2><p>${escape(dossier.description)}</p></div>
      </article>`).join('')}</div>
    </section>`;
  }
  const dossier = section === autopilot.slug ? autopilot : parentDossiers.find(entry => entry.slug === section);
  if (!dossier) return `${pageHeading('BIBLIOTHÈQUE', 'Dossier introuvable', 'Retrouvez les dossiers et articles dans la bibliothèque.', 'book')}
    <section class="shell page-body"><a class="button button-dark" href="#inspiration">Ouvrir la bibliothèque</a></section>`;

  const isAutopilot = dossier === autopilot;
  return `<section class="shell page-body dossier-page">
    <a class="back-link" href="${isAutopilot ? '#inspiration' : '#dossier/parents'}">${isAutopilot ? 'Bibliothèque consciente' : 'Accompagner ses enfants'}</a>
    <div class="dossier-layout${isAutopilot ? ' dossier-portrait' : ''}">
      <header class="dossier-intro">
        <p class="eyebrow">${icon(isAutopilot ? 'book' : 'people')} ${isAutopilot ? 'DOSSIER THÉMATIQUE' : 'PARENTALITÉ'}</p>
        <h1>${escape(dossier.title)}</h1><p>${escape(dossier.description)}</p>
      </header>
      <figure><img src="${escape(dossier.image)}" alt="" width="${isAutopilot ? 900 : 1600}" height="${isAutopilot ? 1600 : 900}"></figure>
      <section class="reference-section" aria-label="Ressources du dossier">
        <h2>À lire, à écouter et à regarder</h2>
        <ul class="reference-list">${dossier.items.map(dossierReference).join('')}</ul>
      </section>
    </div>
  </section>`;
}

function dossierReference(item) {
  const kind = { 'Vidéo': 'video', Podcast: 'headphones', Article: 'article', 'À imprimer': 'book' }[item.type];
  const title = item.id
    ? `<button type="button" class="text-button stretched" data-resource="${escape(item.id)}">${escape(item.title)}</button>`
    : `<a class="stretched" href="${escape(safeLink(item.url))}" target="_blank" rel="noopener noreferrer">${escape(item.title)}</a>`;
  return `<li class="reference-item"><span class="format-icon">${icon(kind)}</span>
    <div><p class="reference-source">${escape(item.type)} · ${escape(item.source)}</p><h3>${title}</h3><p>${escape(item.copy)}</p></div></li>`;
}

function library() {
  return `${pageHeading('S’INSPIRER', 'Bibliothèque consciente', 'Choisissez ce que vous voulez regarder, écouter, lire ou essayer.', 'book')}
  <section class="shell page-body">
    <form class="search-panel library-search" id="library-search" role="search">
      <div class="search-main">
        <label class="search-field query-field">${icon('search')}<span><b>Mot-clé</b><input type="search" name="query" placeholder="Écoute, méditation, nature…" value="${escape(resourceFilters.query)}"></span></label>
        <label class="search-field">${icon('book')}<span><b>Thématique</b><select name="shelf">
          <option value="">Toutes les thématiques</option>
          <optgroup label="Thèmes">${resourceTopics.map(topic => `<option value="topic:${escape(topic)}"${resourceFilters.shelf === 'topic:' + topic ? ' selected' : ''}>${escape(topic)}</option>`).join('')}</optgroup>
          <optgroup label="Séries d’articles">${readingGroups.map((label, index) => `<option value="group:${index}"${resourceFilters.shelf === 'group:' + index ? ' selected' : ''}>${escape(label)}</option>`).join('')}</optgroup>
          <optgroup label="Rubriques">${shelves.map(shelf => `<option value="${escape(shelf)}"${resourceFilters.shelf === shelf ? ' selected' : ''}>${escape(shelf)}</option>`).join('')}</optgroup>
        </select></span></label>
        <label class="search-field"><span><b>Format</b><select name="type">${options(resourceFormats.map(format => [format.type, format.label]), resourceFilters.type, 'Tous les formats')}</select></span></label>
        <button class="button button-accent search-submit" type="submit">${icon('search')} Rechercher</button>
      </div>
    </form>
    ${libraryFormatChoices()}
    <div id="library-dossiers"></div><div id="library-results" aria-live="polite"></div>
  </section>`;
}

function renderLibraryResults() {
  const { query = '', type, shelf } = resourceFilters;
  const words = fold(query).split(/\s+/).filter(Boolean);
  const found = libraryResources.filter(resource => {
    const text = fold([resource.title, resource.topic, resource.shelf, readingGroups[resource.group], resource.description, resource.source].join(' '));
    return (!type || resource.type === type)
      && (!shelf || resource.shelf === shelf || 'topic:' + resource.topic === shelf || 'group:' + resource.group === shelf)
      && words.every(word => text.includes(word));
  });
  document.querySelectorAll('[data-library-format]').forEach(button => {
    const format = resourceFormats.find(item => item.slug === button.dataset.libraryFormat);
    button.setAttribute('aria-pressed', String((type || '') === (format?.type || '')));
  });
  const dossiers = [autopilot, ...parentDossiers].filter(dossier => {
    const topic = dossier === autopilot ? 'Habitudes' : 'Parentalité';
    const extra = dossier === autopilot ? 'autopilote stopper' : 'parents enfants';
    const searchable = fold([dossier.title, dossier.description, topic, extra].join(' '));
    return (!shelf || shelf === 'topic:' + topic) && words.every(word => searchable.includes(word));
  });
  document.querySelector('#library-dossiers').innerHTML = type ? '' : (!shelf && !words.length ? dossierCards() : dossierCards(dossiers));
  const groups = resourceFormats.map(format => {
    const entries = found.filter(resource => resource.type === format.type);
    if (!entries.length) return '';
    const cards = values => `<div class="cards">${values.map(resourceCard).join('')}</div>`;
    const content = format.type === 'Article' && entries.some(resource => Number.isInteger(resource.group))
      ? [...readingGroups.map((label, index) => [label, entries.filter(resource => resource.group === index)]),
        ['Autres lectures', entries.filter(resource => !Number.isInteger(resource.group))]]
        .filter(([, values]) => values.length)
        .map(([label, values]) => `<section class="reading-group"><h3>${label}</h3>${cards(values)}</section>`).join('')
      : cards(entries);
    return `<section class="library-group${entries.length > 3 ? ' library-group-wide' : ''}"><h2>${format.label}</h2>${content}</section>`;
  }).filter(Boolean);
  const result = groups.length ? `<div class="library-groups${groups.length > 1 ? ' library-groups-multiple' : ''}">${groups.join('')}</div>` :
    (!type && dossiers.length ? '' : empty('Aucune ressource trouvée', 'Essayez un autre mot-clé, une autre thématique ou un autre format.'));
  document.querySelector('#library-results').innerHTML = result ? `<p class="library-count">${found.length} ressource${found.length === 1 ? '' : 's'}</p>` + result : '';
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
      <h2>Un départ à l’échelle locale</h2><p>Le pilote prend Toulouse et ses environs comme terrain d’exploration. Il relie l’agenda local, une sélection issue des événements publics d’Isaya et une bibliothèque de ressources.</p>
      <h2>Des fiches pour choisir librement</h2><p>Chaque fiche présente le format, la date, le lieu, les langues, le prix et les informations pratiques. Quand un lien est disponible, l’inscription s’effectue auprès de l’organisateur.</p>
      <h2>Des propositions diverses</h2><p>Vous pouvez venir pour une lecture, un atelier ou une rencontre. Le projet donne de la place à des approches variées et invite chaque personne à choisir ce qui lui convient.</p>
      <h2>Des rôles à explorer</h2><p>Isaya publie les événements et gère les échanges et inscriptions sur ses fiches. L’Explorateur propose la sélection éditoriale. Toulouse Connexion figure parmi les relais locaux envisagés pour le pilote.</p>
      <a class="button button-dark" href="#contribuer">Contribuer au pilote</a>
    </section>`;
}

const pages = { accueil: home, isaya, explorer: agenda, inspiration: library, rencontres: directory,
  retraites: retreats, retour: feedback, favoris: saved, contribuer: contribute, dossier: dossierPage, 'a-propos': about };
let isayaRoute;
function render(resetScroll = false) {
  const [asked, sectionId] = location.hash.slice(1).split('/');
  if (asked === 'isaya' && isayaRoute !== location.hash) {
    isayaRoute = location.hash;
    isayaFilters = { city: places.find(place => place.id === sectionId)?.name || '' };
    isayaPeriod = 'all';
  }
  if (asked !== 'isaya') isayaRoute = undefined;
  if (asked === 'explorer') view = Object.keys(agendaRoutes).find(key => agendaRoutes[key] === location.hash) || 'liste';
  if (asked === 'inspiration') resourceFilters = { type: resourceFormats.find(format => format.slug === sectionId)?.type || '' };
  currentPage = Object.hasOwn(pages, asked) ? asked : 'accueil';
  if (detail.open) detail.close();
  main.innerHTML = pages[currentPage]();
  if (currentPage === 'explorer') renderAgendaResults();
  if (currentPage === 'isaya') renderIsayaResults();
  if (currentPage === 'inspiration') renderLibraryResults();
  if (currentPage === 'accueil') mountGlobe(main.querySelector('[data-atlas]'), places, city => {
    const place = places.find(location => location.name === city);
    location.hash = 'isaya/' + place.id;
  });
  document.querySelectorAll('#navigation a, #favorites-link').forEach(link => {
    if ((link.hash === '#' + currentPage || currentPage === 'dossier' && link.hash === '#inspiration')) link.setAttribute('aria-current', 'page');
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
  const isEditorial = Number.isInteger(resource.group);
  const cover = resource.video || isEditorial ? '' : picture(resource.image, 'class="dialog-image"');
  const player = resource.video ? `<video class="resource-player" controls playsinline preload="none" aria-labelledby="dialog-title"
    src="${escape(resource.video)}" poster="${escape(resource.poster)}">
    <a href="${escape(resource.video)}">Ouvrir la vidéo</a>
  </video>` : '';
  showDetail(`${cover}<div class="dialog-copy${resource.video || isEditorial ? ' dialog-video-copy' : ''}">
    <p class="eyebrow">${resource.type} · ${resource.length}</p><h2 id="dialog-title">${resource.title}</h2><p>${resource.description}</p>
    ${player}
    ${resource.sections?.map(([title, copy]) => `<h3>${title}</h3><p>${copy}</p>`).join('') || ''}
    ${resource.url ? `<p>Source · ${resource.source}</p><a class="button button-dark" href="${escape(safeLink(resource.url))}"
      target="_blank" rel="noopener noreferrer">${{ Article: 'Lire', Vidéo: 'Regarder', Podcast: 'Écouter' }[resource.type]} chez l’éditeur</a>` : ''}</div>`, opener);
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

function downloadJson(data, filename, message) {
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify(message);
}

const menuButton = document.querySelector('#menu-button');
menuButton.innerHTML = icon('menu');
document.querySelector('#favorites-link').innerHTML = icon('heart');
document.querySelector('#instagram-link').innerHTML = icon('instagram');
const close = detail.querySelector('.close-dialog');
close.innerHTML = icon('close');
close.addEventListener('click', () => detail.close());
detail.addEventListener('click', event => { if (event.target === detail) detail.close(); });
detail.addEventListener('close', () => {
  const video = detail.querySelector('video');
  if (video && !detail.open) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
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
  const control = event.target.closest('button, a[data-category], a[data-feedback-event]');
  if (!control) return;
  const { event: eventId, profile, resource, favorite, category, week, view: nextView, facet, value } = control.dataset;
  if (control.dataset.feedbackEvent) feedbackEvent = control.dataset.feedbackEvent;
  if (control.dataset.isayaPeriod) {
    isayaPeriod = control.dataset.isayaPeriod;
    renderIsayaResults();
  }
  if (control.dataset.isayaEvent) showIsayaEvent(isayaEvents.find(item => item.id === control.dataset.isayaEvent), control);
  if (eventId) showEvent(events.find(item => item.id === eventId), control);
  if (profile) showProfile(profiles.find(item => item.id === profile), control);
  if (resource) showResource(libraryResources.find(item => item.id === resource), control);
  if (favorite) setFavorite(favorite);
  if (category === 'Lieux') profileType = 'Lieu';
  if (category !== 'Retraites' && categoriesOfEvents.includes(category)) {
    activeFilters = { category };
    view = 'liste';
  }
  if (week) {
    agendaWeek = addDays(agendaWeek, Number(week));
    renderAgendaResults();
    document.querySelector(`[data-week="${week}"]`).focus();
  }
  if (control.dataset.day) {
    showMonth(control.dataset.day);
    document.querySelector('[data-day][aria-pressed="true"]').focus({ preventScroll: true });
    const details = document.querySelector('#month-details');
    if (innerWidth <= 760 && details.getBoundingClientRect().top > innerHeight - 80) {
      details.scrollIntoView({ block: 'nearest' });
    }
  }
  if (control.dataset.monthShift) {
    const month = moveMonths(agendaMonth, Number(control.dataset.monthShift));
    const first = matchEvents(events, activeFilters).find(event => monthStart(event.date) === month);
    showMonth(first?.date || month);
    document.querySelector(`[data-month-shift="${control.dataset.monthShift}"]`).focus({ preventScroll: true });
  }
  if (control.hasAttribute('data-month-today')) {
    showMonth(today);
    document.querySelector('[data-month-today]').focus({ preventScroll: true });
  }
  if (control.hasAttribute('data-library-format')) {
    const form = document.querySelector('#library-search');
    form.elements.type.value = resourceFormats.find(format => format.slug === control.dataset.libraryFormat)?.type || '';
    setLibraryFilters(Object.fromEntries(new FormData(form)));
  }
  if (nextView) {
    view = nextView;
    history.replaceState(history.state, '', agendaRoutes[view]);
    renderAgendaResults();
  }
  if (facet) {
    if (facet === 'profile') profileType = value;
    render();
    [...main.querySelectorAll('[data-facet]')].find(button => button.dataset.value === value)?.focus();
  }
  if (control.id === 'reset-filters') {
    activeFilters = {};
    agendaWeek = weekStart(firstAgendaDay);
    agendaMonth = monthStart(firstAgendaDay);
    agendaDay = firstAgendaDay;
    render();
    document.querySelector('#catalog-query').focus();
  }
  if (control.id === 'save-feedback') {
    const draft = Object.fromEntries(new FormData(document.querySelector('#feedback')));
    feedbackEvent = '';
    notify(write('retour', draft) ? 'Brouillon enregistré sur cet appareil.' : 'Le navigateur bloque l’enregistrement du brouillon.');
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
    agendaDay = first?.date || values.from || today;
    agendaMonth = monthStart(agendaDay);
    if (form.id === 'home-search') {
      view = 'liste';
      location.hash = 'explorer';
    } else {
      renderAgendaResults();
    }
  }
  if (form.id === 'isaya-search') {
    event.preventDefault();
    isayaFilters = values;
    renderIsayaResults();
  }
  if (form.id === 'library-search') {
    event.preventDefault();
    setLibraryFilters(values);
  }
  if (form.id === 'feedback') {
    event.preventDefault();
    downloadJson(values, 'retour-explorateur.json', 'Retour prêt à être partagé.');
  }
  if (form.id === 'proposal') {
    event.preventDefault();
    const booking = form.elements.bookingUrl;
    if (booking.value && !safeLink(booking.value)) {
      booking.setCustomValidity('Saisissez un lien commençant par https:// ou http://.');
      booking.reportValidity();
      return;
    }
    const slug = fold(values.title).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proposition';
    downloadJson(values, `activite-${slug}.json`, 'Fiche prête à être partagée.');
  }
});
document.addEventListener('keydown', event => {
  const day = event.target.dataset.day;
  if (!day || !Object.hasOwn(arrowDays, event.key)) return;
  event.preventDefault();
  showMonth(addDays(day, arrowDays[event.key]));
  document.querySelector('[data-day][aria-pressed="true"]').focus({ preventScroll: true });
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
