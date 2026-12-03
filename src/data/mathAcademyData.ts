import type { MathTopic } from '../types';

export const MATH_TOPICS: MathTopic[] = [
  {
    id: 'math-proportionnalite',
    order: 1,
    title: 'Proportionnalité',
    subtitle: 'Grandeurs proportionnelles, coefficient et tableaux',
    definition:
      'Deux grandeurs sont proportionnelles lorsque l’on obtient les valeurs de l’une en multipliant les valeurs de l’autre par un même nombre constant appelé coefficient de proportionnalité.',
    formula: 'y = k × x   et   a / b = c / d',
    spokenFormula: 'y est égal à k multiplié par x, et le rapport a sur b est égal au rapport c sur d.',
    symbols: [
      { symbol: 'x', meaning: 'Grandeur de départ (cause ou quantité de référence).' },
      { symbol: 'y', meaning: 'Grandeur correspondante obtenue.' },
      { symbol: 'k', meaning: 'Coefficient de proportionnalité constant (k = y / x).' },
      { symbol: 'a, b, c, d', meaning: 'Quatre nombres formant une proportion avec b et d non nuls.' },
    ],
    reasoningPrinciple:
      'Avant de calculer, vérifie toujours si doubler x double aussi y. Si oui, la situation est proportionnelle (exemple : prix au kilo, distance à vitesse constante). Si non (exemple : âge et taille), n’applique jamais la proportionnalité.',
    malagasyNote:
      'Mifandanja mahitsy ny zavatra roa raha mitombo avo roa heny ny voalohany dia mitombo avo roa heny koa ny faharoa. Ny "k" no isa tsy miova ampitomboana.',
    solvedExample: {
      statement: 'Une commune achète 15 ramettes de papier pour 270 000 Ar. Quel est le prix de 24 ramettes au même tarif ?',
      steps: [
        'Étape 1 : Identifier si la situation est proportionnelle : chaque ramette coûte le même prix.',
        'Étape 2 : Calculer le coefficient k (prix unitaire d’une ramette) : k = 270 000 / 15 = 18 000 Ar.',
        'Étape 3 : Multiplier par la nouvelle quantité : y = 18 000 × 24 = 432 000 Ar.',
      ],
      conclusion: '24 ramettes coûtent 432 000 Ar.',
    },
    guidedExercise: {
      statement: 'Un véhicule administratif parcourt 180 km avec 15 litres de carburant. Combien de litres faut-il pour parcourir 300 km dans les mêmes conditions ?',
      stepPrompts: [
        {
          prompt: 'Calcule d’abord la distance parcourue avec 1 litre (ou les litres pour 100 km) : combien de km avec 1 litre ?',
          hint: 'Divise 180 km par 15 litres.',
          expected: '12',
        },
        {
          prompt: 'Maintenant, combien de litres faut-il pour 300 km ?',
          hint: 'Divise 300 km par 12 km/L.',
          expected: '25',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Pour préparer un dossier de concours, 8 agents saisissent 1 200 fiches en une journée. Au même rythme, combien de fiches saisissent 14 agents en une journée ?',
      expectedNumericOrText: '2100',
      unit: 'fiches',
      explainedCorrection: [
        'Calculons d’abord le rendement d’un seul agent : 1 200 / 8 = 150 fiches par agent.',
        'Multiplions par 14 agents : 150 × 14 = 2 100 fiches.',
        'Vérification par proportion : (1 200 × 14) / 8 = 16 800 / 8 = 2 100.',
      ],
      alternativeMethod: 'Décomposition : 8 agents = 1 200 fiches ; 4 agents = 600 ; 2 agents = 300. Or 14 = 8 + 4 + 2, donc 1 200 + 600 + 300 = 2 100 fiches.',
      pitfall: 'Attention aux situations de proportionnalité inverse (plus d’ouvriers = moins de jours) qu’il ne faut pas confondre avec la proportionnalité directe.',
    },
  },
  {
    id: 'math-regle-de-trois',
    order: 2,
    title: 'Règle de trois',
    subtitle: 'Quatrième proportionnelle simple et composée',
    definition:
      'La règle de trois (ou produit en croix) permet de trouver une quatrième valeur inconnue à partir de trois valeurs connues dans une situation de proportionnalité directe ou inverse.',
    formula: 'x = (b × c) / a',
    spokenFormula: 'x est égal à b multiplié par c, le tout divisé par a.',
    symbols: [
      { symbol: 'a', meaning: 'Valeur initiale connue de la première grandeur.' },
      { symbol: 'b', meaning: 'Valeur correspondante connue de la seconde grandeur.' },
      { symbol: 'c', meaning: 'Nouvelle valeur connue de la première grandeur.' },
      { symbol: 'x', meaning: 'Quatrième valeur recherchée.' },
    ],
    reasoningPrinciple:
      'Pose toujours les grandeurs de même nature l’une sous l’autre. Demande-toi d’abord : "Si la première grandeur augmente, la seconde augmente-t-elle (directe) ou diminue-t-elle (inverse) ?"',
    malagasyNote:
      'Amin’ny fitsipiky ny telo (règle de trois), apetraho mifanitsy ny zavatra mitovy karazana. Jereo tsara aloha raha mifandanja mahitsy na mifamadika (inverse).',
    solvedExample: {
      statement: 'Une imprimante de préfecture imprime 450 pages en 6 minutes. Combien de pages imprime-t-elle en 14 minutes ?',
      steps: [
        '6 min -> 450 pages ; 14 min -> x pages (plus de minutes = plus de pages : proportionnalité directe).',
        'Passage à l’unité : en 1 minute, elle imprime 450 / 6 = 75 pages.',
        'Pour 14 minutes : 75 × 14 = 1 050 pages.',
      ],
      conclusion: 'L’imprimante produit 1 050 pages en 14 minutes.',
    },
    guidedExercise: {
      statement: '6 agents classent un fonds d’archives en 10 jours. Combien de jours mettront 15 agents au même rythme ?',
      stepPrompts: [
        {
          prompt: 'S’agit-il d’une proportionnalité directe ou inverse ? Calcule la charge totale en "jours-agent" (6 × 10).',
          hint: 'Plus il y a d’agents, moins il faut de jours : multiplie 6 par 10 pour obtenir le travail total.',
          expected: '60',
        },
        {
          prompt: 'Divise cette charge totale par 15 agents pour trouver le nombre de jours.',
          hint: '60 / 15 = ?',
          expected: '4',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Un lot de 12 cartes électorales pèse 84 grammes. Combien pèsent 35 cartes identiques ?',
      expectedNumericOrText: '245',
      unit: 'grammes',
      explainedCorrection: [
        '12 cartes -> 84 g.',
        'Poids d’une carte : 84 / 12 = 7 g.',
        'Poids de 35 cartes : 35 × 7 = 245 g.',
      ],
      alternativeMethod: '35 = 3 × 12 - 1, soit 3 × 84 - 7 = 252 - 7 = 245 g.',
      pitfall: 'Ne jamais appliquer (b × c) / a aveuglément sur une situation inverse (vitesse/temps ou nombre d’ouvriers/durée).',
    },
  },
  {
    id: 'math-pourcentages',
    order: 3,
    title: 'Pourcentages',
    subtitle: 'Taux, évolutions successives, TVA et remises',
    definition:
      'Un pourcentage représente une fraction de dénominateur 100. Il permet d’exprimer une proportion, une hausse ou une baisse par rapport à une valeur initiale.',
    formula: 'P = V × (t / 100)   |   V_finale = V_initiale × (1 ± t / 100)',
    spokenFormula: 'La part P est égale à la valeur V multipliée par t divisé par 100. La valeur finale est égale à la valeur initiale multipliée par 1 plus ou moins t divisé par 100.',
    symbols: [
      { symbol: 'V', meaning: 'Valeur de référence (100%).' },
      { symbol: 't', meaning: 'Taux en pourcentage (%).' },
      { symbol: '1 + t/100', meaning: 'Coefficient multiplicateur d’une augmentation.' },
      { symbol: '1 - t/100', meaning: 'Coefficient multiplicateur d’une diminution.' },
    ],
    reasoningPrinciple:
      'Les pourcentages ne s’additionnent jamais directement lors d’évolutions successives : on multiplie toujours les coefficients multiplicateurs ! Par exemple, +20% puis -20% donne 1,20 × 0,80 = 0,96, soit une baisse de 4%.',
    malagasyNote:
      'Ny isan-jato dia ampahany amin’ny 100. Tandremo fa raha miakatra 20% ary midina 20% avy eo, tsy miverina amin’ny teo aloha fa mihena 4% (1,2 × 0,8 = 0,96).',
    solvedExample: {
      statement: 'Un budget communal de 40 000 000 Ar augmente de 15%, puis subit une réduction de 10%. Quel est le nouveau budget ?',
      steps: [
        'Coefficient multiplicateur de +15% : 1 + 0,15 = 1,15.',
        'Coefficient multiplicateur de -10% : 1 - 0,10 = 0,90.',
        'Coefficient global : 1,15 × 0,90 = 1,035 (soit +3,5%).',
        'Nouveau budget : 40 000 000 × 1,035 = 41 400 000 Ar.',
      ],
      conclusion: 'Le budget final est de 41 400 000 Ar.',
    },
    guidedExercise: {
      statement: 'Dans un concours, 1 200 candidats sont inscrits. 35% sont admissibles à l’oral, et 25% des admissibles sont définitivement reçus.',
      stepPrompts: [
        {
          prompt: 'Calcule d’abord le nombre de candidats admissibles à l’oral (35% de 1 200).',
          hint: '1 200 × 0,35 = ?',
          expected: '420',
        },
        {
          prompt: 'Combien de candidats sont définitivement reçus (25% des admissibles) ?',
          hint: 'Un quart (25%) de 420.',
          expected: '105',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Après une remise de 20%, un manuel administratif coûte 24 000 Ar. Quel était son prix initial avant la remise ?',
      expectedNumericOrText: '30000',
      unit: 'Ar',
      explainedCorrection: [
        'Après une remise de 20%, on paie 80% du prix initial, soit Prix_initial × 0,80 = 24 000.',
        'Donc Prix_initial = 24 000 / 0,80 = 30 000 Ar.',
        'Vérification : 20% de 30 000 = 6 000 ; 30 000 - 6 000 = 24 000 Ar.',
      ],
      alternativeMethod: '80% vaut 24 000 Ar -> 10% vaut 3 000 Ar -> 100% vaut 30 000 Ar.',
      pitfall: 'L’erreur classique du concours consiste à ajouter 20% à 24 000 (ce qui donnerait 28 800, faux !). On divise toujours par le coefficient multiplicateur (0,80).',
    },
  },
  {
    id: 'math-durees-vitesses',
    order: 4,
    title: 'Durées et vitesses',
    subtitle: 'Mouvement uniforme, système sexagésimal et rencontres',
    definition:
      'La vitesse moyenne d’un mobile est le quotient de la distance parcourue par la durée du parcours. Les durées exprimées en heures et minutes doivent être converties en base décimale ou en minutes avant de multiplier ou diviser.',
    formula: 'v = d / t   |   d = v × t   |   t = d / v',
    spokenFormula: 'La vitesse v est égale à la distance d divisée par le temps t. La distance d est égale à v multiplié par t.',
    symbols: [
      { symbol: 'v', meaning: 'Vitesse moyenne (en km/h ou m/s).' },
      { symbol: 'd', meaning: 'Distance parcourue (en km ou m).' },
      { symbol: 't', meaning: 'Durée du trajet (en h décimales ou secondes).' },
    ],
    reasoningPrinciple:
      'Ne jamais écrire 2 h 30 min = 2,30 h ! 30 minutes représentent la moitié d’une heure, donc 2 h 30 min = 2,5 h. Pour convertir des minutes en heures décimales, divise toujours les minutes par 60.',
    malagasyNote:
      'Tandremo ny ora sy minitra : ny 2 ora sy 30 minitra dia 2,5 ora fa tsy 2,30 ora satria 60 minitra ny adiny iray (30 / 60 = 0,5).',
    solvedExample: {
      statement: 'Un courrier administratif roule à 60 km/h pendant 1 h 45 min. Quelle distance parcourt-il ?',
      steps: [
        'Conversion de la durée en heures décimales : 45 min = 45 / 60 = 0,75 h. Donc t = 1,75 h.',
        'Application de d = v × t : d = 60 × 1,75 = 105 km.',
      ],
      conclusion: 'Il parcourt 105 km.',
    },
    guidedExercise: {
      statement: 'Une mission parcourt 210 km entre Antananarivo et Antsirabe à une vitesse moyenne de 60 km/h.',
      stepPrompts: [
        {
          prompt: 'Calcule la durée du trajet en heures décimales (210 / 60).',
          hint: '210 / 60 = 21 / 6 = ?',
          expected: '3.5',
        },
        {
          prompt: 'Convertis la partie décimale (0,5 h) en minutes : combien de minutes au-delà de 3 heures ?',
          hint: '0,5 × 60 = ?',
          expected: '30',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Un bus quitte Tana à 06 h 45 et arrive à 10 h 15 après avoir parcouru 252 km. Quelle est sa vitesse moyenne en km/h ?',
      expectedNumericOrText: '72',
      unit: 'km/h',
      explainedCorrection: [
        'Calcul de la durée : de 06 h 45 à 10 h 15, il y a 3 h 30 min.',
        'En heures décimales : 3 h 30 min = 3,5 h.',
        'Vitesse moyenne : v = 252 / 3,5 = 504 / 7 = 72 km/h.',
      ],
      alternativeMethod: 'Convertir en minutes : 3 h 30 = 210 min. En 1 min : 252 / 210 = 1,2 km/min. Multiplié par 60 min = 72 km/h.',
      pitfall: 'Attention à convertir 3 h 30 min en 3,5 h et non 3,3 h ; et pour passer de km/h à m/s, on divise par 3,6.',
    },
  },
  {
    id: 'math-conversions',
    order: 5,
    title: 'Conversions des unités',
    subtitle: 'Longueurs, masses, capacités, aires et volumes',
    definition:
      'Convertir une mesure consiste à l’exprimer dans une autre unité du système métrique en décalant la virgule selon la dimension de la grandeur : 1 rang par unité pour les longueurs/masses, 2 rangs pour les aires, 3 rangs pour les volumes.',
    formula: '1 km = 1000 m  |  1 ha = 1 hm² = 10 000 m²  |  1 m³ = 1 000 L',
    spokenFormula: 'Un kilomètre vaut mille mètres. Un hectare vaut dix mille mètres carrés. Un mètre cube vaut mille litres.',
    symbols: [
      { symbol: 'ha', meaning: 'Hectare (unité agraire = 1 hm² = 10 000 m²).' },
      { symbol: 'a', meaning: 'Are (= 1 dam² = 100 m²).' },
      { symbol: 'm³ / L', meaning: '1 dm³ = 1 Litre ; 1 m³ = 1 000 Litres.' },
      { symbol: 't / q', meaning: '1 tonne = 10 quintaux = 1 000 kg.' },
    ],
    reasoningPrinciple:
      'Retiens le multiplicateur par dimension : 10¹ pour longueur/masse/capacité, 10² (2 chiffres par colonne) pour les surfaces, 10³ (3 chiffres par colonne) pour les volumes.',
    malagasyNote:
      'Eo amin’ny refy : elanelana iray ny halavana (×10), roa ny velarana (×100), ary telo ny hadiry (×1000). Ny 1 hektara dia mitovy amin’ny 10 000 metatra toradroa.',
    solvedExample: {
      statement: 'Un terrain agricole mesure 2,45 hectares. Quelle est sa superficie en m² et en ares ?',
      steps: [
        '1 ha = 10 000 m², donc 2,45 × 10 000 = 24 500 m².',
        '1 ha = 100 ares, donc 2,45 × 100 = 245 ares.',
      ],
      conclusion: 'Le terrain mesure 24 500 m², soit 245 ares.',
    },
    guidedExercise: {
      statement: 'Une citerne contient 3,6 m³ d’eau. On distribue cette eau en bidons de 20 litres.',
      stepPrompts: [
        {
          prompt: 'Convertis 3,6 m³ en litres (1 m³ = 1 000 L).',
          hint: 'Multiplie 3,6 par 1 000.',
          expected: '3600',
        },
        {
          prompt: 'Combien de bidons de 20 litres peut-on remplir ?',
          hint: 'Divise 3 600 par 20.',
          expected: '180',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Convertis 4,5 tonnes + 350 kg en kilogrammes.',
      expectedNumericOrText: '4850',
      unit: 'kg',
      explainedCorrection: [
        '4,5 tonnes = 4,5 × 1 000 = 4 500 kg.',
        'Addition dans la même unité : 4 500 kg + 350 kg = 4 850 kg.',
      ],
      alternativeMethod: 'En tonnes : 4,5 t + 0,35 t = 4,85 t = 4 850 kg.',
      pitfall: 'Ne jamais additionner des quantités avant de les avoir converties dans la même unité !',
    },
  },
  {
    id: 'math-fractions',
    order: 6,
    title: 'Fractions',
    subtitle: 'Opérations, simplification et partages fractionnaires',
    definition:
      'Une fraction a/b représente le quotient d’un entier a (numérateur) par un entier non nul b (dénominateur). Elle exprime une partie d’un tout ou un rapport.',
    formula: 'a/b + c/d = (ad + bc) / bd   |   (a/b) ÷ (c/d) = (a/b) × (d/c)',
    spokenFormula: 'Pour additionner a sur b et c sur d, on met au même dénominateur b d. Pour diviser par c sur d, on multiplie par l’inverse d sur c.',
    symbols: [
      { symbol: 'a', meaning: 'Numérateur : nombre de parts prises.' },
      { symbol: 'b', meaning: 'Dénominateur (b ≠ 0) : nombre total de parts égales dans l’unité.' },
      { symbol: 'd/c', meaning: 'Fraction inverse de c/d.' },
    ],
    reasoningPrinciple:
      'Pour additionner ou soustraire, mets toujours au même dénominateur. Pour multiplier, multiplie en ligne (haut × haut, bas × bas) en simplifiant d’abord. Quand un problème dit "il reste...", calcule la fraction restante par 1 - fraction dépensée.',
    malagasyNote:
      'Raha hanampy na hanala ampahan’isa (fractions), ampifanitsio aloha ny ambaniny (dénominateur). Raha hizara kosa dia ampitomboina amin’ny mifamadika aminy.',
    solvedExample: {
      statement: 'Un budget est utilisé à 2/5 pour l’éducation et 1/3 pour la santé. Quelle fraction reste-t-il pour les autres services ?',
      steps: [
        'Part totale dépensée : 2/5 + 1/3 = 6/15 + 5/15 = 11/15.',
        'Part restante : 1 - 11/15 = 15/15 - 11/15 = 4/15.',
      ],
      conclusion: 'Il reste 4/15 du budget.',
    },
    guidedExercise: {
      statement: 'Un candidat lit 1/4 d’un polycopié le matin, puis 2/3 du RESTE l’après-midi. Il lui reste alors 30 pages.',
      stepPrompts: [
        {
          prompt: 'Quelle fraction reste-t-il après le matin (sous forme a/b) ?',
          hint: '1 - 1/4 = ?',
          expected: '3/4',
        },
        {
          prompt: 'Après avoir lu 2/3 de ces 3/4, quelle fraction du total reste-t-il ? (Donc combien de pages fait le livre complet ?)',
          hint: 'Il reste 1/3 des 3/4, soit 1/4 du livre = 30 pages. Donc total = 30 × 4.',
          expected: '120',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Calcule et donne le résultat numérique : (3/4 + 1/2) × 8',
      expectedNumericOrText: '10',
      unit: '',
      explainedCorrection: [
        'Parenthèse d’abord : 3/4 + 1/2 = 3/4 + 2/4 = 5/4.',
        'Multiplication : (5/4) × 8 = 40 / 4 = 10.',
      ],
      alternativeMethod: 'Distributivité : (3/4 × 8) + (1/2 × 8) = 6 + 4 = 10.',
      pitfall: 'Bien distinguer "2/3 du total" et "2/3 du reste" dans les problèmes de concours.',
    },
  },
  {
    id: 'math-equations',
    order: 7,
    title: 'Équations',
    subtitle: 'Équations du 1er degré, systèmes à 2 inconnues et mise en équation',
    definition:
      'Une équation est une égalité contenant une ou plusieurs inconnues (souvent notées x et y). Résoudre l’équation consiste à trouver toutes les valeurs des inconnues qui rendent l’égalité vraie.',
    formula: 'ax + b = c  =>  x = (c - b) / a',
    spokenFormula: 'Si a x plus b est égal à c, alors x est égal à c moins b, le tout divisé par a.',
    symbols: [
      { symbol: 'x, y', meaning: 'Inconnues recherchées.' },
      { symbol: 'a, b, c', meaning: 'Nombres connus (coefficients et constantes), avec a ≠ 0.' },
    ],
    reasoningPrinciple:
      'Pour mettre un problème en équation : 1) Nomme clairement x ce que tu cherches ; 2) Traduis chaque phrase en relation mathématique ; 3) Isole x en appliquant la même opération des deux côtés ; 4) Vérifie ton résultat dans l’énoncé initial.',
    malagasyNote:
      'Eo amin’ny equation, ny zavatra ataonao amin’ny ilany havia dia tsy maintsy atao amin’ny ilany havanana mba hitazomana ny fitoviana. Aza adino ny manamarina ny valiny.',
    solvedExample: {
      statement: 'La somme de trois nombres entiers consécutifs vaut 78. Quels sont ces trois nombres ?',
      steps: [
        'Soit x le plus petit nombre. Les deux suivants sont x + 1 et x + 2.',
        'Équation : x + (x + 1) + (x + 2) = 78, soit 3x + 3 = 78.',
        'Résolution : 3x = 75 => x = 25.',
        'Vérification : 25 + 26 + 27 = 78.',
      ],
      conclusion: 'Les trois nombres sont 25, 26 et 27.',
    },
    guidedExercise: {
      statement: 'Un père a 42 ans et son fils a 12 ans. Dans combien d’années l’âge du père sera-t-il le double de celui du fils ?',
      stepPrompts: [
        {
          prompt: 'Dans x années, le père aura (42 + x) et le fils (12 + x). Développe 2 × (12 + x) : quel est le terme constant ?',
          hint: '2 × 12 = ?',
          expected: '24',
        },
        {
          prompt: 'Résous 42 + x = 24 + 2x pour trouver x (en années).',
          hint: '42 - 24 = 2x - x.',
          expected: '18',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Dans une salle d’examen, il y a 40 candidats. Il y a 6 femmes de plus que d’hommes. Combien y a-t-il d’hommes ?',
      expectedNumericOrText: '17',
      unit: 'hommes',
      explainedCorrection: [
        'Soit x le nombre d’hommes. Le nombre de femmes est x + 6.',
        'Équation : x + (x + 6) = 40 => 2x + 6 = 40.',
        '2x = 34 => x = 17 hommes (et 23 femmes ; 17 + 23 = 40).',
      ],
      alternativeMethod: 'Méthode arithmétique : on retire l’écart (40 - 6 = 34), puis on partage en 2 parts égales : 34 / 2 = 17.',
      pitfall: 'Oublier de changer le signe lorsqu’on transpose un terme d’un membre à l’autre.',
    },
  },
  {
    id: 'math-suites-arithmetiques',
    order: 8,
    title: 'Progressions arithmétiques',
    subtitle: 'Suites à raison constante additive et somme des termes',
    definition:
      'Une suite arithmétique est une suite de nombres où l’on passe d’un terme au suivant en ajoutant toujours le même nombre constant appelé raison (notée r).',
    formula: 'U_n = U_1 + (n - 1) × r   |   S_n = n × (U_1 + U_n) / 2',
    spokenFormula: 'Le terme U n est égal à U 1 plus n moins 1 multiplié par la raison r. La somme des n premiers termes vaut n fois U 1 plus U n, divisé par 2.',
    symbols: [
      { symbol: 'U_1', meaning: 'Premier terme de la progression.' },
      { symbol: 'U_n', meaning: 'Terme de rang n.' },
      { symbol: 'r', meaning: 'Raison arithmétique (différence constante U_{k+1} - U_k).' },
      { symbol: 'S_n', meaning: 'Somme des n premiers termes.' },
    ],
    reasoningPrinciple:
      'Attention à l’indice de départ ! Si le premier terme est U_0, alors U_n = U_0 + n × r et il y a (n + 1) termes jusqu’à U_n. Si le premier terme est U_1, il y a (n - 1) sauts de raison r.',
    malagasyNote:
      'Amin’ny "progression arithmétique", manampy isa mitovy foana (r) isaky ny dingana. Raha manomboka amin’ny U1 dia (n - 1) ny isan’ny dingana.',
    solvedExample: {
      statement: 'Un candidat révise 30 min le 1er jour et augmente son temps de 10 min chaque jour. Combien de minutes révise-t-il le 10e jour, et au total sur les 10 jours ?',
      steps: [
        'U_1 = 30, r = 10, n = 10.',
        'U_10 = 30 + (10 - 1) × 10 = 30 + 90 = 120 minutes.',
        'Somme totale : S_10 = 10 × (30 + 120) / 2 = 10 × 75 = 750 minutes (12 h 30).',
      ],
      conclusion: '120 minutes le 10e jour, soit 750 minutes au total.',
    },
    guidedExercise: {
      statement: 'Une suite arithmétique commence par U_1 = 5 et a pour raison r = 4.',
      stepPrompts: [
        {
          prompt: 'Calcule le 12e terme U_12.',
          hint: 'U_12 = 5 + (12 - 1) × 4.',
          expected: '49',
        },
        {
          prompt: 'Calcule la somme des 12 premiers termes S_12.',
          hint: 'S_12 = 12 × (5 + 49) / 2.',
          expected: '324',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Calcule la somme des entiers de 1 à 50 : 1 + 2 + 3 + ... + 50.',
      expectedNumericOrText: '1275',
      unit: '',
      explainedCorrection: [
        'Il s’agit d’une suite arithmétique de premier terme U_1 = 1, raison r = 1, dernier terme U_50 = 50, n = 50.',
        'S_50 = 50 × (1 + 50) / 2 = 25 × 51 = 1 275.',
      ],
      alternativeMethod: 'Méthode de Gauss : regrouper par paires (1+50) + (2+49) + ... = 25 paires de 51 = 1 275.',
      pitfall: 'Compter n termes au lieu de n-1 intervalles dans la formule du terme général.',
    },
  },
  {
    id: 'math-suites-geometriques',
    order: 9,
    title: 'Progressions géométriques',
    subtitle: 'Suites à raison multiplicative et intérêts composés',
    definition:
      'Une suite géométrique est une suite où l’on passe d’un terme au suivant en multipliant toujours par un même nombre constant appelé raison (notée q).',
    formula: 'U_n = U_1 × q^(n - 1)   |   S_n = U_1 × (1 - q^n) / (1 - q)',
    spokenFormula: 'U n est égal à U 1 multiplié par q puissance n moins 1. Pour q différent de 1, la somme vaut U 1 facteur de 1 moins q puissance n, sur 1 moins q.',
    symbols: [
      { symbol: 'U_1', meaning: 'Premier terme de la suite.' },
      { symbol: 'q', meaning: 'Raison géométrique (rapport constant U_{k+1} / U_k).' },
      { symbol: 'n', meaning: 'Nombre de termes.' },
    ],
    reasoningPrinciple:
      'Dès qu’un énoncé parle de pourcentage répété (ex : population croissant de 5% par an, capital placé à intérêts composés), c’est une progression géométrique de raison q = 1 + t/100.',
    malagasyNote:
      'Amin’ny "progression géométrique", ampitomboina isa tsy miova (q) isaky ny dingana. Ohatra : fitomboan’ny mponina 5% isan-taona dia q = 1,05.',
    solvedExample: {
      statement: 'Une ville compte 20 000 habitants et croît de 10% par an. Quelle sera sa population après 2 ans ?',
      steps: [
        'Raison q = 1 + 0,10 = 1,10.',
        'Après 1 an : 20 000 × 1,10 = 22 000.',
        'Après 2 ans : 20 000 × (1,10)² = 20 000 × 1,21 = 24 200 habitants.',
      ],
      conclusion: 'La population atteindra 24 200 habitants.',
    },
    guidedExercise: {
      statement: 'Une suite géométrique a pour premier terme U_1 = 3 et pour raison q = 2.',
      stepPrompts: [
        {
          prompt: 'Calcule le 5e terme U_5 = 3 × 2^(5-1).',
          hint: '2 puissance 4 vaut 16, puis multiplie par 3.',
          expected: '48',
        },
        {
          prompt: 'Calcule la somme des 5 premiers termes (3 + 6 + 12 + 24 + 48).',
          hint: '3 × (32 - 1) / (2 - 1) = ?',
          expected: '93',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Un capital de 100 000 Ar est placé au taux composé de 10% par an. Quel est le capital acquis au bout de 3 ans ?',
      expectedNumericOrText: '133100',
      unit: 'Ar',
      explainedCorrection: [
        'Raison annuelle q = 1,10.',
        'Au bout de 3 ans : C_3 = 100 000 × (1,10)³ = 100 000 × 1,331 = 133 100 Ar.',
      ],
      alternativeMethod: 'Année 1 : 110 000 ; Année 2 : 110 000 + 11 000 = 121 000 ; Année 3 : 121 000 + 12 100 = 133 100 Ar.',
      pitfall: 'Confondre intérêts simples (addition) et intérêts composés (multiplication par q^n).',
    },
  },
  {
    id: 'math-geometrie',
    order: 10,
    title: 'Géométrie',
    subtitle: 'Angles, triangles, Pythagore, Thalès et figures planes',
    definition:
      'La géométrie plane étudie les propriétés des figures : somme des angles (180° dans un triangle), théorème de Pythagore dans un triangle rectangle et théorème de Thalès pour les proportions de longueurs.',
    formula: 'Pythagore : a² + b² = c²   |   Somme angles triangle = 180°',
    spokenFormula: 'Dans un triangle rectangle, le carré de l’hypoténuse c est égal à la somme des carrés des deux autres côtés a et b.',
    symbols: [
      { symbol: 'c', meaning: 'Hypoténuse (côté opposé à l’angle droit, le plus long).' },
      { symbol: 'a, b', meaning: 'Côtés de l’angle droit.' },
    ],
    reasoningPrinciple:
      'Fais toujours un schéma à main levée en marquant les angles droits et les longueurs connues. Vérifie que le triangle est bien rectangle avant d’appliquer Pythagore.',
    malagasyNote:
      'Amin’ny telozoro mahitsy zoro (triangle rectangle), ny efamira ny ilany lava indrindra (hypoténuse) dia mitovy amin’ny fitambaran’ny efamira ny ilany roa hafa.',
    solvedExample: {
      statement: 'Un triangle rectangle a des côtés de l’angle droit de 6 cm et 8 cm. Quelle est la longueur de son hypoténuse ?',
      steps: [
        'c² = a² + b² = 6² + 8² = 36 + 64 = 100.',
        'c = √100 = 10 cm.',
      ],
      conclusion: 'L’hypoténuse mesure 10 cm.',
    },
    guidedExercise: {
      statement: 'Un poteau vertical de 12 m projette une ombre au sol de 5 m.',
      stepPrompts: [
        {
          prompt: 'Calcule 12² + 5² pour trouver le carré de la distance entre le sommet du poteau et l’extrémité de l’ombre.',
          hint: '144 + 25 = ?',
          expected: '169',
        },
        {
          prompt: 'Quelle est la racine carrée de 169 (la distance exacte en mètres) ?',
          hint: '13 × 13 = 169.',
          expected: '13',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Dans un triangle, deux angles mesurent 48° et 67°. Quelle est la mesure du troisième angle en degrés ?',
      expectedNumericOrText: '65',
      unit: '°',
      explainedCorrection: [
        'La somme des trois angles d’un triangle est toujours 180°.',
        'Somme des deux angles connus : 48 + 67 = 115°.',
        'Troisième angle : 180 - 115 = 65°.',
      ],
      alternativeMethod: '180 - 48 = 132 ; 132 - 67 = 65°.',
      pitfall: 'Oublier d’extraire la racine carrée à la fin du théorème de Pythagore.',
    },
  },
  {
    id: 'math-aires-volumes',
    order: 11,
    title: 'Aires et volumes',
    subtitle: 'Périmètres, surfaces et capacités des solides usuels',
    definition:
      'L’aire mesure l’étendue d’une surface plane (en m², cm², ha) et le volume mesure l’espace occupé par un solide (en m³, cm³, L).',
    formula: 'A_disque = π × r²  |  A_trapèze = ((B + b) × h) / 2  |  V_cylindre = π × r² × h',
    spokenFormula: 'L’aire d’un disque vaut pi multiplié par le rayon au carré. L’aire du trapèze vaut grande base plus petite base multiplié par la hauteur divisé par deux. Le volume d’un cylindre vaut aire de la base fois hauteur.',
    symbols: [
      { symbol: 'r', meaning: 'Rayon (moitié du diamètre : r = D / 2).' },
      { symbol: 'B, b', meaning: 'Grande base et petite base du trapèze.' },
      { symbol: 'h', meaning: 'Hauteur perpendiculaire à la base.' },
      { symbol: 'π', meaning: 'Pi ≈ 3,14 (ou 22/7 dans certains sujets de concours).' },
    ],
    reasoningPrinciple:
      'Distinction vitale : le périmètre (contour) s’exprime en unités simples (m), l’aire en carrés (m²) et le volume en cubes (m³). Si l’énoncé donne le diamètre, divise toujours par 2 pour obtenir le rayon r avant d’appliquer π × r² !',
    malagasyNote:
      'Raha savaivo (diamètre) no omena amin’ny fanadinana, zarao 2 aloha vao manao π × r². Aza afangaro ny manodidina (périmètre) sy ny velarana (aire).',
    solvedExample: {
      statement: 'Une parcelle rectangulaire mesure 45 m de long sur 28 m de large. Quelle est son aire et son périmètre ?',
      steps: [
        'Périmètre = 2 × (45 + 28) = 2 × 73 = 146 m.',
        'Aire = 45 × 28 = 1 260 m².',
      ],
      conclusion: 'Périmètre : 146 m ; Aire : 1 260 m².',
    },
    guidedExercise: {
      statement: 'Un terrain en forme de trapèze a pour bases B = 50 m et b = 30 m, et pour hauteur h = 20 m.',
      stepPrompts: [
        {
          prompt: 'Calcule d’abord la somme des deux bases (B + b).',
          hint: '50 + 30 = ?',
          expected: '80',
        },
        {
          prompt: 'Calcule maintenant l’aire du trapèze : ((B + b) × h) / 2.',
          hint: '(80 × 20) / 2 = ?',
          expected: '800',
        },
      ],
    },
    autonomousExercise: {
      statement: 'Un réservoir cubique a une arête de 2 mètres. Combien de litres d’eau contient-il au maximum ?',
      expectedNumericOrText: '8000',
      unit: 'litres',
      explainedCorrection: [
        'Volume du cube : V = c × c × c = 2 × 2 × 2 = 8 m³.',
        'Comme 1 m³ = 1 000 L, on a 8 × 1 000 = 8 000 litres.',
      ],
      alternativeMethod: '2 m = 20 dm. V = 20³ = 8 000 dm³ = 8 000 L.',
      pitfall: 'Doubler le côté d’un carré ou d’un cube ne double pas son aire ni son volume : l’aire est multipliée par 4 et le volume par 8 !',
    },
  },
  {
    id: 'math-raisonnement',
    order: 12,
    title: 'Problèmes de raisonnement',
    subtitle: 'Partages inégaux, intervalles, mélanges et dénombrement',
    definition:
      'Les problèmes de raisonnement de concours combinent plusieurs notions élémentaires (partages proportionnels, intervalles/poteaux, âges, robinets) en exigeant une modélisation logique rigoureuse.',
    formula: 'Nombre de poteaux (ligne ouverte) = (Longueur / Intervalle) + 1',
    spokenFormula: 'Sur une allée ouverte, le nombre de poteaux est égal au nombre d’intervalles plus 1. Sur un circuit fermé, il est égal au nombre d’intervalles.',
    symbols: [
      { symbol: 'L', meaning: 'Longueur totale à borner ou planter.' },
      { symbol: 'I', meaning: 'Espacement régulier entre deux éléments.' },
    ],
    reasoningPrinciple:
      'Pour les problèmes d’intervalles (arbres, bornes, poteaux), dessine toujours 3 intervalles sur ton brouillon pour voir s’il faut ajouter +1 (ligne ouverte avec extrémités) ou non (circuit fermé). Pour les robinets, additionne toujours les débits par heure, jamais les temps !',
    malagasyNote:
      'Amin’ny olan’ny hazo na tsato-kazo manaraka lalana mahitsy, ampiana 1 foana ny isan’ny elanelana raha asiana eo am-piandohana sy eo am-piafarana. Raha faritra mihidy kosa dia tsy ampiana 1.',
    solvedExample: {
      statement: 'Un robinet A remplit un bassin en 3 heures et un robinet B le remplit en 6 heures. En combien d’heures le remplissent-ils ensemble ?',
      steps: [
        'En 1 heure, A remplit 1/3 du bassin et B en remplit 1/6.',
        'Ensemble en 1 heure : 1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2 du bassin.',
        'Pour remplir le bassin entier (2/2), il leur faut 2 heures.',
      ],
      conclusion: 'Les deux robinets remplissent le bassin en 2 heures.',
    },
    guidedExercise: {
      statement: 'On plante des poteaux tous les 15 mètres le long d’une route droite de 120 mètres (avec un poteau à chaque extrémité).',
      stepPrompts: [
        {
          prompt: 'Combien y a-t-il d’intervalles de 15 m dans 120 m ?',
          hint: '120 / 15 = ?',
          expected: '8',
        },
        {
          prompt: 'Combien de poteaux faut-il au total ?',
          hint: 'Sur une ligne droite avec un poteau aux deux bouts : intervalles + 1.',
          expected: '9',
        },
      ],
    },
    autonomousExercise: {
      statement: 'On partage une prime de 900 000 Ar entre deux agents proportionnellement à leurs années de service : 4 ans et 5 ans. Quelle somme reçoit le plus ancien (5 ans) ?',
      expectedNumericOrText: '500000',
      unit: 'Ar',
      explainedCorrection: [
        'Total des parts : 4 + 5 = 9 parts.',
        'Valeur d’une part : 900 000 / 9 = 100 000 Ar.',
        'Part de l’agent ayant 5 ans : 5 × 100 000 = 500 000 Ar (et 400 000 Ar pour l’autre).',
      ],
      alternativeMethod: 'Fraction du total : 5/9 de 900 000 = 500 000 Ar.',
      pitfall: 'Attention à bien lire si l’énoncé demande un partage directement proportionnel ou inversement proportionnel.',
    },
  },
];
