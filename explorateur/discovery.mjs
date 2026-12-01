import { fold } from './model.mjs';

export const isayaUrl = 'https://www.isaya.ai/events';
export const isayaCheckedOn = '2026-12-01';
export const places = [
  { id: 'toulouse', name: 'Toulouse', latitude: 43.6045, longitude: 1.444, note: 'Point de départ du pilote' },
  { id: 'labege', name: 'Labège', latitude: 43.530, longitude: 1.529, note: 'Occitanie · Archives Isaya' },
  { id: 'bordeaux', name: 'Bordeaux', latitude: 44.8378, longitude: -0.5792, note: 'Nouvelle-Aquitaine · Archives Isaya' }
];

export const isayaEvents = [
  {
    id: 'era', slug: 'era-impact-experience-2026', title: 'ERA Impact Experience', city: 'Toulouse',
    start: '2026-11-28', end: '2026-11-29', theme: 'Entrepreneuriat & collectif',
    venue: 'NH Hôtel Toulouse Airport · Blagnac',
    description: 'Des conférences, des tables rondes et des temps de rencontre autour de l’entrepreneuriat féminin.',
    color: 'terra'
  },
  {
    id: 'winbizz', slug: 'lancement-winbizz-1grv7z', title: 'L’expérience WINBIZZ', city: 'Bordeaux',
    start: '2026-04-11', theme: 'Conférences & rencontres', venue: 'Région bordelaise',
    description: 'Une journée de conférences et d’échanges pour le lancement de WINBIZZ.',
    color: 'violet'
  },
  {
    id: 'acceleration', slug: 'acceleration-2026', title: 'Accélération 2026', city: 'Labège',
    start: '2026-01-31', end: '2026-02-15', theme: 'Entrepreneurs & créateurs', venue: 'Pathé Labège',
    description: 'Un rendez-vous qui mêle conférences et rencontres pour les entrepreneurs et créateurs.',
    color: 'pine'
  }
];

export const isPast = (event, today) => (event.end || event.start) < today;

export function matchIsaya(catalogue, { query = '', city = '' } = {}) {
  const town = fold(city);
  const words = fold(query).split(/\s+/).filter(Boolean);
  return catalogue.filter(event => {
    const subject = fold([event.title, event.theme, event.description].join(' '));
    return (!town || fold(event.city).includes(town)) && words.every(word => subject.includes(word));
  });
}

export const shelves = [
  'Pratiques & outils', 'Comprendre & s’informer', 'Parcours & témoignages', 'Relations & collectif'
];

export const retreatChecks = [
  ['Programme & rythme', 'Demandez les horaires, le temps libre, la durée et les activités facultatives.'],
  ['Équipe & groupe', 'Identifiez qui encadre, son expérience, la taille du groupe et les modalités d’accompagnement.'],
  ['Séjour & accès', 'Vérifiez les chambres, les repas, les déplacements et les conditions d’accessibilité.'],
  ['Tarif & annulation', 'Vérifiez le prix total, ce qu’il inclut et les modalités de remboursement.']
];
