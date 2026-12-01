import { addDays } from './model.mjs';
import { shelves } from './discovery.mjs';

export const categories = [
  ['Ateliers', 'spark', 'Expérimenter et apprendre'],
  ['Cours réguliers', 'sun', 'Installer une pratique'],
  ['Retraites', 'mountain', 'Faire une pause et approfondir'],
  ['Rencontres', 'people', 'Partager et créer du lien'],
  ['Lieux', 'pin', 'Découvrir les espaces qui accueillent'],
  ['Ressources', 'book', 'Approfondir à votre rythme']
];

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });

export const profiles = [
  { id: 'mouvement', name: 'Les Matins en mouvement', type: 'Collectif', city: 'Toulouse', image: 'yoga',
    description: 'Un collectif qui imagine des rendez-vous en plein air autour du mouvement et du plaisir de se retrouver.',
    approach: 'Des séances ouvertes aux débutant·es, avec plusieurs façons de participer et la possibilité de faire une pause quand on en a besoin.' },
  { id: 'argile', name: 'Atelier Terre Vive', type: 'Facilitatrice', city: 'Ramonville', image: 'ceramique',
    description: 'Un atelier de pratique manuelle qui invite à prendre le temps d’observer, toucher et créer.',
    approach: 'La séance part d’un geste simple. Chacun peut ensuite faire évoluer sa pièce à son propre rythme.' },
  { id: 'lisiere', name: 'La Maison de la Lisière', type: 'Lieu', city: 'Ariège', image: 'foret',
    description: 'Un lieu à taille humaine, proche des sentiers, qui accueille des ateliers et des temps au vert.',
    approach: 'Les formats alternent temps encadrés et plages libres. La fiche de chaque séjour indique ses conditions d’hébergement.' },
  { id: 'commun', name: 'Le Cercle des communs', type: 'Collectif', city: 'Toulouse', image: 'cercle',
    description: 'Un groupe local qui propose des cercles d’écoute et des rencontres de quartier.',
    approach: 'La parole se prend à tour de rôle. On peut participer en écoutant, et chacun s’engage à respecter la confidentialité des échanges.' }
];

const examples = [
  ['yoga-garonne', 'Yoga au bord de la Garonne', 'Cours réguliers', 'Toulouse', 5, '09:30', 15, 'Français', 'mouvement', ['Yoga', 'Mouvement'],
    'Une pratique en plein air pour démarrer la journée en mouvement, au rythme de chacun.', 'Prévoyez un tapis et une tenue souple. Le point de rendez-vous est communiqué par le collectif.'],
  ['mains-argile', 'Les mains dans l’argile', 'Ateliers', 'Ramonville', 6, '14:00', 35, 'Français', 'argile', ['Créativité', 'Artisanat'],
    'Deux heures pour façonner un objet à la main et redécouvrir le plaisir de faire.', 'Matériel fourni dans ce format. Prévoir un tablier ou une tenue qui peut être salie.'],
  ['pause-foret', 'Une pause au cœur des bois', 'Retraites', 'Ariège', 12, '10:00', 145, 'Français, Anglais', 'lisiere', ['Nature', 'Méditation'],
    'Deux jours entre marche douce, temps libres et repas partagés dans un lieu entouré d’arbres.', 'Séjour de deux jours. Vérifiez le détail des repas, de l’hébergement et de l’accès avant de vous inscrire.'],
  ['cercle-ecoute', 'Cercle d’écoute et de partage', 'Rencontres', 'Toulouse', 8, '18:30', 0, 'Français', 'commun', ['Lien au collectif', 'Écoute'],
    'Une soirée en petit groupe avec un temps d’accueil et des tours de parole.', 'Il est possible de participer en écoutant. Prévoyez 90 minutes.'],
  ['marche-sentier', 'Marche attentive en lisière', 'Ateliers', 'Ariège', 15, '10:00', 20, 'Français', 'lisiere', ['Nature', 'Mouvement'],
    'Une balade facile avec des pauses pour regarder et écouter ce qui nous entoure.', 'Chaussures de marche et eau à apporter. Parcours vallonné sur sentier.'],
  ['matin-mouvement', 'Un matin pour bouger ensemble', 'Cours réguliers', 'Toulouse', 19, '10:30', 0, 'Français, Anglais', 'mouvement', ['Mouvement', 'Lien au collectif'],
    'Une séance de mouvement libre et guidé, suivie d’un moment pour faire connaissance.', 'Tenue confortable conseillée. Participation libre avec ou sans expérience préalable.']
];

export const events = examples.map(([id, title, category, city, offset, time, price, language, hostId, tags, description, practical]) => {
  const host = profiles.find(profile => profile.id === hostId);
  return { id, title, category, city, date: addDays(today, offset), time, price, language, hostId,
    host: host.name, tags, description, practical, image: host.image, demo: true };
}).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

const hostedVideos = [
  ['un-pour-cent-de-mieux', '1 % de mieux chaque jour', 'Habitudes', shelves[0], '6 min 39 s',
    'Une réflexion sur les petits changements que l’on peut répéter au quotidien.'],
  ['intuition-et-decision', 'Le rôle de l’intuition dans la prise de décision', 'Intuition', shelves[1], '6 min 39 s',
    'Une vidéo sur la place de l’intuition dans les décisions.'],
  ['lacher-prise', 'Lâcher prise ≠ renoncer', 'Lâcher prise', shelves[1], '6 min 17 s',
    'Une réflexion sur la différence entre lâcher prise et renoncer.'],
  ['corps-pensees-emotions', 'Corps, pensées, émotions', 'Émotions', shelves[1], '5 min 11 s',
    'Une exploration des liens entre les sensations du corps, les pensées et les émotions.'],
  ['crise-de-colere', 'Crise de colère : que faire ?', 'Parentalité', shelves[3], '6 min 19 s',
    'Une vidéo sur les moments de colère chez l’enfant et la façon de les accompagner.']
].map(([id, title, topic, shelf, length, description]) => ({
  id, title, topic, shelf, length, description, type: 'Vidéo',
  video: `media/${id}.mp4`, poster: `images/library/${id}.jpeg`
}));

export const resources = [
  ...hostedVideos,
  { id: 'premier-atelier', title: 'Choisir son premier atelier', type: 'Article', topic: 'Découverte', shelf: shelves[1], length: '4 min', image: 'ceramique',
    description: 'Quelques repères pour trouver un format qui vous convient et arriver avec l’esprit libre.',
    sections: [
      ['Partir de votre envie', 'Posez-vous une question simple : qu’aimeriez-vous faire pendant ce temps ? Apprendre un geste, bouger, échanger ou passer un moment dehors ? Cherchez ensuite un format concret.'],
      ['Lire la fiche avant de partir', 'Repérez la durée, la taille du groupe, le niveau attendu, les conditions d’accès et le coût complet. Si un détail compte pour vous, demandez-le à la personne qui organise.'],
      ['Faire le point après', 'Notez ce qui vous a plu et ce que vous aimeriez ajuster la prochaine fois. Deux ou trois phrases suffisent.']
    ] },
  { id: 'marche', title: 'Une marche pour mieux observer', type: 'Pratique', topic: 'Nature', shelf: shelves[0], length: '10 min', image: 'foret',
    description: 'Une courte invitation à regarder autrement un chemin déjà familier.',
    sections: [
      ['Choisir un trajet', 'Prenez un chemin connu de dix minutes où vous pouvez marcher à votre rythme. Choisissez un point de départ et un point d’arrivée.'],
      ['Suivre trois détails', 'Sur le trajet, choisissez un son, une texture et une couleur. Revenez-y quand vous remarquez que votre attention s’est éloignée.'],
      ['Garder une trace', 'À l’arrivée, écrivez un détail qui vous avait échappé jusque-là. Vous pouvez refaire le même trajet un autre jour et voir ce qui change.']
    ] },
  { id: 'cercle', title: 'Participer à un cercle de parole', type: 'Article', topic: 'Collectif', shelf: shelves[3], length: '5 min', image: 'cercle',
    description: 'Ce qu’un groupe peut convenir ensemble pour laisser à chacun une place.',
    sections: [
      ['Un cadre expliqué au début', 'Le groupe peut convenir d’une durée, d’un ordre de parole et de ce qu’il souhaite garder confidentiel. Prenez le temps de clarifier ces points.'],
      ['Le droit de passer son tour', 'Les personnes présentes peuvent parler ou écouter. Le rôle d’animation peut aider à équilibrer le temps de parole.'],
      ['Prévoir une clôture', 'Un dernier tour de parole facultatif permet à chacun de dire ce qu’il emporte du moment.']
    ] },
  { id: 'carnet', title: 'Tenir un carnet d’exploration', type: 'Pratique', topic: 'Créativité', shelf: shelves[2], length: '7 min', image: 'yoga',
    description: 'Un format simple pour garder les questions et idées qui émergent après une rencontre.',
    sections: [
      ['Trois lignes après une activité', 'Écrivez ce que vous avez essayé, ce que vous avez remarqué et une question qui vous reste.'],
      ['Relire au bout de quelques semaines', 'Cherchez les envies qui reviennent. Choisissez-en une pour décider de votre prochaine exploration.']
    ] },
  { id: 'gestes-attentifs', title: 'Une pause de pleine conscience', type: 'Vidéo', topic: 'Méditation', shelf: shelves[0],
    length: '3 min', image: 'yoga', source: 'France Culture · Christophe André',
    description: 'Un exercice guidé pour porter son attention sur les gestes ordinaires.',
    url: 'https://www.youtube.com/watch?v=WQUr50caOec' },
  { id: 'meditation-meta', title: 'La méditation, d’où vient-elle ?', type: 'Podcast', topic: 'Méditation', shelf: shelves[1],
    length: 'Série', image: 'foret', source: 'Méta de Choc · Élisabeth Feytit',
    description: 'Une série qui retrace les origines de différentes pratiques et interroge les promesses qui les entourent.',
    url: 'https://metadechoc.fr/podcast/chroniques-de-la-spiritualite-contemporaine-2/la-meditation/' },
  { id: 'changer-paradigme', title: 'Comment j’ai changé de paradigme', type: 'Podcast', topic: 'Parcours', shelf: shelves[2],
    length: 'Entretien', image: 'foret', source: 'Méta de Choc · Élisabeth Feytit',
    description: 'La créatrice de Méta de Choc revient sur son parcours et sa découverte de la pensée critique appliquée à soi.',
    url: 'https://metadechoc.fr/podcast/comment-jai-change-de-paradigme/' },
  { id: 'decouvrir-cnv', title: 'Découvrir la communication non violente', type: 'Article', topic: 'Écoute', shelf: shelves[3],
    length: 'Guide', image: 'cercle', source: 'Association pour la Communication NonViolente France',
    description: 'Quatre repères pour préparer une conversation et formuler une demande concrète.',
    url: 'https://cnvfrance.fr/communication-non-violente/' }
];
