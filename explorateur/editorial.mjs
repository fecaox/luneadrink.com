import { shelves } from './discovery.mjs';

export const readingGroups = [
  'Ce qu’on vit au quotidien',
  'Mieux se comprendre',
  'Explorer en profondeur'
];

const articles = [
  ['ralentir', 0, 'Rythme de vie', 'Pourquoi est-ce si difficile de ralentir, même quand on en a besoin ?',
    'Un geste d’observation pour les journées où l’on enchaîne tout sans reprendre son souffle.',
    [
      ['Quand la journée repart toute seule', 'À peine une tâche terminée, une autre commence. Les messages, le travail et les responsabilités à la maison donnent parfois à chaque minute libre l’air d’un créneau à remplir. Quand on obtient enfin une pause, l’envie de consulter son téléphone ou de régler encore un détail peut persister.'],
      ['Essayer une transition de trente secondes', 'Entre deux tâches, posez ce que vous avez en main. Remarquez une chose autour de vous et demandez-vous quelle est la prochaine action que vous alliez faire. Est-elle urgente, choisie ou devenue automatique ? Vous pouvez ensuite la faire quand même. L’exercice sert d’abord à voir l’enchaînement.'],
      ['Regarder aussi ce qui règle votre rythme', 'Si la journée laisse peu de marge, repérez une seule contrainte que vous pourriez modifier. Espacer deux rendez-vous, partager une tâche ou choisir une heure pour traiter les messages peut être plus réaliste que de vouloir ralentir toute la journée.']
    ]],
  ['pensees-en-boucle', 0, 'Pensées', 'Pensées qui tournent en boucle : comment retrouver un peu d’espace ?',
    'Reconnaître le moment où une réflexion se répète, puis tester une façon d’en sortir.',
    [
      ['Voir si la réflexion débouche sur quelque chose', 'Après un échange difficile, y revenir peut aider à préciser ce que vous auriez aimé dire. Si la scène revient plusieurs fois avec la même accusation ou le même « et si », notez si une information, une décision ou une action nouvelle en sort.'],
      ['Mettre une pensée sur le papier', 'Écrivez la phrase qui revient, puis distinguez ce que vous savez de ce que vous imaginez. Si cela vous convient, revenez ensuite à un détail concret, comme le contact des pieds avec le sol ou le bruit de la pièce. Vous pouvez faire cet essai les yeux ouverts.'],
      ['Choisir ce qui est faisable maintenant', 'Une action peut tenir en une ligne. Vérifier un rendez-vous, demander une clarification ou décider d’y revenir demain à une heure précise donne un point d’appui. Certaines situations restent ouvertes même après avoir fait ce qui était possible aujourd’hui.']
    ]],
  ['reconnaitre-ses-besoins', 0, 'Besoins', 'Comment reconnaître ses besoins avant d’arriver à saturation ?',
    'Identifier des indices de fatigue et faire la part des attentes des autres.',
    [
      ['Repérer vos premiers indices', 'Vous relisez trois fois le même message, supportez moins le bruit ou répondez sèchement à une question ordinaire. Remarquez le changement par rapport à votre manière habituelle de réagir. Regardez aussi le contexte, depuis quand vous êtes sollicité et quand vous vous êtes accordé une vraie pause.'],
      ['Distinguer ce que vous voulez de ce qui est attendu', 'Écrivez deux phrases sur une situation précise. « On attend de moi que je réponde ce soir » et « Pour répondre correctement, j’aurais besoin de relire demain ». Vous identifiez alors ce qui relève de l’engagement envers l’autre et ce qui aiderait à le tenir.'],
      ['Formuler une demande vérifiable', 'Essayez un ajustement limité, par exemple demander quinze minutes de calme ou proposer un autre délai. Notez ce que cela change dans les heures suivantes. Vous saurez mieux reconnaître le même signal la prochaine fois.']
    ]],
  ['dire-non', 0, 'Limites', 'Dire non sans culpabiliser : comment poser ses limites ?',
    'Des formulations simples pour refuser une demande tout en préservant la relation.',
    [
      ['Prendre le temps de répondre', 'Quand quelqu’un demande un service, un « oui » peut venir avant même d’avoir regardé votre disponibilité. Essayez « Laisse-moi vérifier, je te réponds demain. » Gardez ce délai pour évaluer ce que la demande implique, y compris les préparatifs ou le temps de trajet.'],
      ['Dire votre limite clairement', '« Je ne peux pas prendre cette tâche cette semaine. » Si une autre proposition vous convient, donnez un périmètre précis. « Je peux relire deux pages jeudi. » Vous pouvez exprimer votre attachement à la relation sans reprendre toute la demande à votre charge.'],
      ['Supporter le moment qui suit', 'Il se peut que l’autre soit déçu et que vous ressentiez de la culpabilité. Relisez la raison pour laquelle vous avez posé cette limite. Si la personne insiste, répéter simplement votre réponse peut être plus clair que d’ajouter de nouvelles justifications.']
    ]],
  ['signaux-du-corps', 1, 'Corps', 'Comment écouter les signaux de son corps sans tout surinterpréter ?',
    'Partir de la sensation et examiner le contexte avant d’en tirer une conclusion.',
    [
      ['Décrire ce qui est perceptible', '« J’ai la mâchoire serrée depuis le début de la réunion » laisse la place à plusieurs explications. Vous pouvez noter l’endroit, l’heure, l’intensité ressentie et ce qui se passait autour de vous à ce moment-là.'],
      ['Laisser coexister plusieurs hypothèses', 'Une tension peut arriver après une longue posture, dans un environnement bruyant ou au milieu d’un échange qui vous préoccupe. Observez ce qui change après avoir bougé ou quand la situation se termine. La même sensation peut avoir un sens différent selon le contexte.'],
      ['Essayer un petit ajustement', 'Si vous êtes resté assis longtemps, levez-vous et voyez comment vous vous sentez. Pour une sensation nouvelle, persistante ou inquiétante, en parler à un professionnel de santé permet de l’examiner dans son contexte.']
    ]],
  ['schemas-relationnels', 1, 'Relations', 'Pourquoi répète-t-on parfois les mêmes schémas relationnels ?',
    'Reconstituer un échange concret pour repérer les moments où une autre réponse devient possible.',
    [
      ['Repartir d’une situation précise', 'Vous vous taisez lorsqu’un proche vous coupe la parole, puis vous repensez à la conversation le soir. Notez la phrase ou le geste qui a précédé votre réponse, ce que vous avez fait et ce qui s’est produit ensuite. Faites de même pour une situation comparable.'],
      ['Observer le contexte des répétitions', 'La réaction arrive-t-elle surtout quand vous êtes fatigué, en public ou face à cette personne ? Avez-vous besoin de temps pour formuler votre réponse, ou d’être écouté jusqu’au bout ? Cherchez ce qui se répète et les situations où vous réagissez autrement.'],
      ['Tester une réponse à votre portée', 'Une option est de dire « J’aimerais terminer ce que je disais. » Vous pouvez aussi demander de reprendre l’échange plus tard. Après coup, observez votre ressenti et vérifiez si l’autre laisse réellement de la place à ce changement.']
    ]],
  ['se-comparer', 1, 'Comparaison', 'Se comparer aux autres : comment revenir à son propre chemin ?',
    'Utiliser un moment de comparaison pour retrouver un critère qui compte pour soi.',
    [
      ['Regarder ce que vous comparez', 'Vous ouvrez un réseau social entre deux tâches et tombez sur une annonce qui donne l’impression que tout le monde avance plus vite. Distinguez ce que la publication montre, ce que vous supposez de la vie de la personne et ce que vous savez de votre propre situation.'],
      ['Repérer l’envie derrière le malaise', 'Qu’est-ce qui vous touche précisément ? La liberté de choisir vos horaires, le temps consacré à un projet ou la reconnaissance reçue ? Cette précision vous donne une piste plus utile qu’un jugement global sur votre parcours.'],
      ['Retenir un critère personnel', 'Choisissez ce que serait une semaine satisfaisante pour vous même si personne ne la voyait. Écrivez un indicateur simple, comme une soirée libre ou une conversation que vous vouliez avoir. Réexaminez-le à la fin de la semaine.']
    ]],
  ['boussole-interieure', 1, 'Choix', 'Je ne sais plus ce que je veux : comment retrouver sa boussole intérieure ?',
    'Une manière de démêler envies, besoins, peurs et attentes quand les décisions deviennent floues.',
    [
      ['Séparer quatre voix', 'Prenez une décision qui vous occupe et complétez quatre phrases. « J’ai envie de… », « J’ai besoin de… », « J’ai peur que… », « Je pense que l’on attend de moi… ». Répondez à partir de cette situation plutôt que de chercher à définir toute votre vie.'],
      ['Repérer ce sur quoi vous avez prise', 'Entourez une réponse que vous pouvez examiner cette semaine. Si l’envie est de changer de rythme et le besoin de stabilité financière est fort, renseignez-vous sur une option partielle ou réversible et notez les conditions concrètes.'],
      ['Donner une date à l’essai', 'Une conversation, un essai d’une demi-journée ou l’observation d’une activité peut vous apprendre quelque chose. Laissez-vous quelques jours, puis regardez ce qui reste attirant et ce qui s’est précisé, y compris si votre première idée évolue.']
    ]],
  ['peur-du-changement', 2, 'Changement', 'Pourquoi le changement fait-il peur, même quand on le désire ?',
    'Faire une place à l’enthousiasme et aux coûts réels d’un changement.',
    [
      ['Nommer ce que vous gagnez et ce que vous quittez', 'Une proposition de travail peut vous attirer tout en vous obligeant à quitter une équipe, un trajet connu ou des horaires compatibles avec votre vie. Mettre les deux aspects sur le papier rend l’hésitation plus facile à comprendre.'],
      ['Distinguer les inconnues des contraintes', 'Certaines questions se vérifient, comme un budget ou une date. D’autres resteront ouvertes, dont la manière dont vous vous sentirez dans quelques mois. Faites d’abord la liste des renseignements que vous pourriez obtenir avant de vous engager.'],
      ['Chercher un premier pas réversible', 'Une observation sur place, une conversation avec une personne qui a vécu un changement proche ou un essai limité vous donnera des éléments concrets. Décidez ce que vous souhaitez apprendre au cours de cet essai avant de fixer une date.']
    ]],
  ['periode-de-transition', 2, 'Transition', 'Comment traverser une période de transition quand on ne sait pas encore où l’on va ?',
    'Des repères pour avancer pendant une reconversion, une séparation ou un autre changement de vie.',
    [
      ['Faire la distinction entre l’urgent et la suite', 'Une transition mélange parfois du concret et de grandes questions. Fixez une courte liste pour les prochains jours, comme les démarches, le logement ou les personnes à prévenir. Placez les décisions à plus long terme dans une liste que vous pourrez rouvrir au bon moment.'],
      ['Garder quelques points d’appui', 'Choisissez un geste ou un rendez-vous accessible. Voir quelqu’un chaque semaine, marcher à un moment régulier ou préparer un repas nourrissant peut donner une structure à la période. Vous pouvez ajuster ces repères selon votre énergie réelle.'],
      ['Prendre des décisions à la bonne échelle', 'Si vous hésitez entre plusieurs directions, choisissez une question à éclaircir et une manière de la tester dans les deux semaines. Une orientation peut se former au fil des réponses, sans attendre une certitude générale.']
    ]],
  ['mediter-sans-faire-le-vide', 2, 'Méditation', 'La méditation est-elle faite pour moi si je n’arrive pas à faire le vide ?',
    'Des façons simples d’explorer l’attention quand les pensées continuent de venir.',
    [
      ['Choisir un point d’attention', 'Assis confortablement ou debout, prenez un détail que vous pouvez observer facilement, comme les points de contact des pieds au sol. Lancez une minute si un repère de durée vous aide. Quand une pensée vous emporte, remarquez-le et revenez au détail choisi.'],
      ['Essayer une autre façon si besoin', 'Vous pouvez garder les yeux ouverts, écouter quelques sons ou marcher lentement sur un chemin connu. Si l’attention à la respiration vous gêne, choisissez plutôt un son ou un objet devant vous. Donnez-vous la possibilité d’arrêter à tout moment.'],
      ['Décider à partir de l’expérience', 'Demandez-vous si la manière d’essayer vous convient. Une minute de marche attentive peut vous sembler plus simple qu’un exercice assis. La vidéo guidée de Christophe André disponible dans la bibliothèque est un autre point de départ.']
    ]],
  ['evoluer-sans-se-corriger', 2, 'Développement personnel', 'Développement personnel : comment avancer sans chercher à devenir « une meilleure version de soi » ?',
    'Choisir une évolution qui a du sens dans la vie que vous menez.',
    [
      ['Identifier ce qui se cache derrière « je devrais »', 'Faites la liste des améliorations que vous vous imposez en ce moment. Pour chacune, demandez-vous à quel problème concret elle répond et d’où vient l’attente. Repérez aussi les pratiques que vous appréciez déjà sans chercher à mesurer vos progrès.'],
      ['Choisir une action qui sert votre quotidien', 'Si vous souhaitez mieux protéger vos soirées, essayez de fixer une heure de fin de travail trois jours cette semaine. Évaluez ce que cela change pour votre fatigue et votre disponibilité. Vous pourrez conserver, déplacer ou abandonner l’essai.'],
      ['Faire de la place à ce qui va déjà bien', 'Notez une manière de faire ou une relation que vous aimeriez entretenir. Vous aurez ainsi un point de comparaison avec les nouveaux projets. Une démarche d’évolution peut aussi consister à utiliser davantage ce qui vous aide déjà.']
    ]]
];

export const editorialArticles = articles.map(([id, group, topic, title, description, sections]) => ({
  id, group, topic, title, description, sections, type: 'Article',
  shelf: shelves[[0, 1, 2][group]],
  length: '2 min'
}));

const parentSource = 'Naître et grandir';
const article = (title, source, copy, url) => ({ type: 'Article', title, source, copy, url });
const podcast = (title, source, copy, url) => ({ type: 'Podcast', title, source, copy, url });
const local = (id, type, title, copy) => ({ id, type, title, copy, source: 'Bibliothèque consciente' });

export const autopilot = {
  slug: 'pilote-automatique',
  title: 'Sortir du pilote automatique',
  description: 'Des ressources pour repérer les moments où l’on enchaîne par habitude et retrouver un peu de choix dans le quotidien.',
  image: 'images/dossiers/pilote-automatique.jpeg',
  items: [
    podcast('Questionner ses habitudes : pourquoi et comment ?', 'Apprends-toi', 'Un épisode pour faire le tri entre les habitudes qui nous aident et celles que l’on souhaite faire évoluer.', 'https://podcast.ausha.co/apprends-toi/questionner-ses-habitudes-pourquoi-et-comment'),
    { type: 'Vidéo', title: 'Accomplir les actes de notre quotidien en pleine conscience', source: 'France Culture · Christophe André', copy: 'Une invitation guidée à porter attention à un geste ordinaire.', url: 'https://www.youtube.com/watch?v=WQUr50caOec' },
    article('Entretien avec Christophe André', 'Christophe André · La Vie', 'Un entretien sur la pleine conscience, l’attention et les automatismes du quotidien.', 'https://www.christopheandre.com/wp-content/uploads/Grand-entretien-HS-La-Vie-2014.pdf'),
    podcast('Comment je suis sortie du pilote automatique', 'Une place à soi · Sophie Riou', 'Un récit de parcours sur la manière dont l’autrice a appris à prêter davantage attention à ses sensations et à ses choix.', 'https://podcasts.apple.com/fr/podcast/4-javais-tout-mais-je-nhabitais-pas-mon-corps-comment/id1811585830?i=1000709854844'),
    { type: 'Vidéo', title: 'Surcharge mentale : retrouver de l’espace pour soi', source: 'Sensées', copy: 'Un épisode filmé sur l’enchaînement des tâches au travail, à la maison et dans l’organisation familiale.', url: 'https://www.youtube.com/watch?v=y9zmW1b87Vw' },
    local('ralentir', 'Article', 'Pourquoi est-ce si difficile de ralentir ?', 'Un essai de trente secondes entre deux tâches pour remarquer l’enchaînement.'),
    local('un-pour-cent-de-mieux', 'Vidéo', '1 % de mieux chaque jour', 'Une vidéo de la bibliothèque sur les changements que l’on peut répéter au quotidien.')
  ]
};

export const parentDossiers = [
  {
    slug: 'crise-de-colere', title: 'Crise de colère : que faire ?', image: 'images/library/crise-de-colere.jpeg',
    description: 'Des repères pour accompagner un enfant au moment de la crise et reprendre la conversation après.',
    items: [
      local('crise-de-colere', 'Vidéo', 'Crise de colère : que faire ?', 'La vidéo déjà disponible dans la bibliothèque.'),
      article('Crises de colère : les comprendre pour mieux intervenir', parentSource, 'Une fiche centrée sur les tout-petits, avec des repères avant, pendant et après une crise.', 'https://naitreetgrandir.com/fr/etape/1_3_ans/comportement/fiche.aspx?doc=ik-naitre-grandir-enfant-crise-de-colere-intervenir-prevenir'),
      article('Comment aider votre adolescent à gérer une crise émotionnelle', 'UNICEF Parentalité', 'Un entretien sur l’accompagnement des émotions intenses à l’adolescence.', 'https://www.unicef.org/parenting/fr/sante-mentale/aider-votre-ado-a-gerer-une-crise-emotionnelle')
    ]
  },
  {
    slug: 'mettre-des-mots', title: 'Mettre des mots sur ses émotions', image: 'images/dossiers/mettre-des-mots.jpeg',
    description: 'Des idées pour élargir le vocabulaire des émotions et faciliter les échanges en famille.',
    items: [
      article('Apprendre à l’enfant à gérer ses émotions', parentSource, 'Des exemples de phrases et de petits échanges pour les enfants de 5 à 8 ans.', 'https://naitreetgrandir.com/fr/etape/5-8-ans/comportement/ik-naitre-grandir-enfant-apprendre-maitriser-emotion/'),
      article('Communiquer efficacement avec votre enfant', 'UNICEF Parentalité', 'Des repères d’écoute active et de reformulation à essayer lors de conversations ordinaires.', 'https://www.unicef.org/parenting/fr/soins-attentifs/communiquer-efficacement-avec-votre-enfant'),
      { type: 'À imprimer', title: 'Une affiche pour nommer les émotions', source: parentSource, copy: 'Un imagier à utiliser ensemble pour trouver un mot ou montrer une expression.', url: 'https://naitreetgrandir.com/documentsng/pdf/affiche_nommer_emotions.pdf' }
    ]
  },
  {
    slug: 'frustration', title: 'Frustration : que faire ?', image: 'images/dossiers/frustration.jpeg',
    description: 'Accompagner la déception, l’attente et les petits refus du quotidien.',
    items: [
      article('Aider son enfant à s’autocontrôler', parentSource, 'Une fiche pour les 3 à 5 ans avec une section consacrée à la frustration et à l’attente.', 'https://naitreetgrandir.com/fr/etape/3-5-ans/comportement/autocontrole/'),
      article('Éduquer son enfant avec bienveillance', 'UNICEF Parentalité', 'Des pistes pour exprimer des attentes claires et anticiper les moments difficiles.', 'https://www.unicef.org/parenting/fr/soins-attentifs/eduquer-son-enfant-avec-bienveillance')
    ]
  },
  {
    slug: 'rester-calme', title: 'Quand ça déborde, comment rester calme ?', image: 'images/dossiers/rester-calme.jpeg',
    description: 'Des ressources pour les adultes quand la patience s’amenuise.',
    items: [
      podcast('Comment garder son calme ?', parentSource, 'Un épisode court du Petit guide de la discipline d’aujourd’hui, consacré à la colère des parents.', 'https://naitreetgrandir.com/fr/balado/guide-discipline/comment-garder-son-calme/'),
      article('Comment réduire le stress', 'UNICEF Parentalité', 'Des idées pour faire une pause, chercher du soutien et repérer ce qui vous met sous pression.', 'https://www.unicef.org/parenting/fr/sante-mentale/comment-reduire-le-stress')
    ]
  }
];
