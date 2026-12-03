import type {
  CourseDocument,
  CourseSummary,
  DayPlanItem,
  ExerciseItem,
  SpacedRepetitionCard,
} from '../types';

const now = Date.now();

export const SEED_COURSES: CourseDocument[] = [
  {
    id: 'course-droit-institutions',
    title: 'Organisation de l’État et Institutions de Madagascar',
    subject: 'Droit et institutions',
    chapter: 'Chapitre 1 — Pouvoirs publics et décentralisation',
    courseType: 'cours',
    sourceType: 'starter_pack',
    sourceLabel: 'Base pédagogique R-ENSEIGNE (Préparation Concours)',
    importedAt: now - 86400000 * 2,
    mastery: 45,
    importance: 'haute',
    difficulty: 'moyen',
    malagasyKeyNote:
      'Ny Fanjakana malagasy dia mizara ho fahefana telo : Mpanatanteraka (Exécutif), Mpanao lalàna (Législatif), ary Mpitsara (Judiciaire). Ny fitsinjaram-pahefana (décentralisation) no manome andraikitra ny Kaominina sy ny Faritra.',
    sections: [
      {
        id: 'sec-di-1',
        type: 'chapter',
        title: 'Chapitre 1 : La séparation des pouvoirs dans la IVe République',
        content:
          'La Constitution malagasy consacre la séparation et l’équilibre entre le pouvoir exécutif, le pouvoir législatif et le pouvoir juridictionnel afin de garantir l’État de droit.',
      },
      {
        id: 'sec-di-2',
        type: 'paragraph',
        content:
          'Le pouvoir exécutif est bicéphale : il est exercé par le Président de la République, chef de l’État, élu au suffrage universel direct pour un mandat de 5 ans, et par le Gouvernement dirigé par le Premier Ministre, chef du Gouvernement.',
      },
      {
        id: 'sec-di-3',
        type: 'paragraph',
        content:
          'Le pouvoir législatif est bicaméral : il comprend l’Assemblée nationale (députés élus au suffrage universel direct) et le Sénat (sénateurs représentant les collectivités territoriales décentralisées et les forces vives).',
      },
      {
        id: 'sec-di-4',
        type: 'table',
        title: 'Tableau récapitulatif des hautes juridictions',
        content: 'Rôle des juridictions supérieures de Madagascar',
        rows: [
          ['Institution', 'Compétence principale'],
          ['Haute Cour Constitutionnelle (HCC)', 'Contrôle de constitutionnalité des lois et contentieux électoral national'],
          ['Cour Suprême', 'Plus haute juridiction de l’ordre judiciaire, administratif et financier'],
          ['Haute Cour de Justice', 'Jugement du Président et des hauts responsables pour infractions graves'],
        ],
      },
      {
        id: 'sec-di-5',
        type: 'heading',
        content: 'Section 2 : Déconcentration vs Décentralisation',
      },
      {
        id: 'sec-di-6',
        type: 'paragraph',
        content:
          'La déconcentration délègue des pouvoirs à des agents nommés par l’État central (Préfets, Chefs de district) soumis au pouvoir hiérarchique. La décentralisation transfère des compétences à des Collectivités Territoriales Décentralisées (CTD : Communes, Régions, Provinces) dotées de la personnalité morale, de l’autonomie financière et d’organes élus, sous contrôle de légalité.',
      },
      {
        id: 'sec-di-7',
        type: 'answer_key',
        content:
          'Point clé officiel : Le contrôle de l’État sur les CTD est un contrôle de légalité a posteriori, jamais un contrôle hiérarchique.',
      },
    ],
    rawText:
      'Organisation de l’État et Institutions de Madagascar. Pouvoir exécutif bicéphale : Président de la République et Premier Ministre. Pouvoir législatif bicaméral : Assemblée nationale et Sénat. HCC, Cour Suprême, Haute Cour de Justice. Déconcentration (Préfet, District, pouvoir hiérarchique) versus Décentralisation (Communes, Régions, Provinces, personnalité morale, autonomie financière, contrôle de légalité).',
    officialAnswerKeys: [
      'Le contrôle exercé par le représentant de l’État sur les actes des Collectivités Territoriales Décentralisées est un contrôle de légalité.',
      'La Haute Cour Constitutionnelle (HCC) statue sur la constitutionnalité des lois et proclame les résultats définitifs des élections nationales.',
    ],
  },
  {
    id: 'course-francais-methodo',
    title: 'Français administratif : Note de synthèse, grammaire et orthographe',
    subject: 'Français',
    chapter: 'Chapitre 1 — Rédaction administrative et accords complexes',
    courseType: 'cours',
    sourceType: 'starter_pack',
    sourceLabel: 'Base pédagogique R-ENSEIGNE (Préparation Concours)',
    importedAt: now - 86400000 * 2,
    mastery: 60,
    importance: 'haute',
    difficulty: 'moyen',
    malagasyKeyNote:
      'Ny teny frantsay ara-panjakana dia mitaky fomba fiteny mazava, tsy mitanila (objectivité), ary mahay ny fitsipiky ny participe passé.',
    sections: [
      {
        id: 'sec-fr-1',
        type: 'chapter',
        title: 'Chapitre 1 : Les principes du style administratif',
        content:
          'La rédaction administrative repose sur cinq qualités cardinales : la dignité, le respect de la hiérarchie, la responsabilité, l’objectivité et la clarté. On évite le "je" émotionnel au profit de formules impersonnelles ("Il convient de...", "J’ai l’honneur de vous rendre compte...").',
      },
      {
        id: 'sec-fr-2',
        type: 'paragraph',
        content:
          'Dans une note de synthèse, le candidat ne doit jamais inventer d’informations extérieures au dossier ni donner son opinion personnelle. Le plan suit généralement deux parties équilibrées (I. Constat / Enjeux ; II. Solutions / Perspectives).',
      },
      {
        id: 'sec-fr-3',
        type: 'formula',
        title: 'Règle d’accord du participe passé avec AVOIR',
        content: 'Participe passé + AVOIR = accord en genre et en nombre avec le COD uniquement si le COD est placé AVANT le verbe.',
      },
      {
        id: 'sec-fr-4',
        type: 'paragraph',
        content:
          'Exemple : "Les décisions qu’il a prises" (COD "que" = les décisions, placé avant "a prises" -> féminin pluriel). En revanche : "Il a pris des décisions" (COD après -> invariable).',
      },
    ],
    rawText:
      'Français administratif : dignité, hiérarchie, responsabilité, objectivité, clarté. Note de synthèse : aucune information hors dossier, plan structuré en deux parties. Accord du participe passé avec avoir : accord avec le COD placé avant le verbe.',
    officialAnswerKeys: [
      'Avec l’auxiliaire avoir, le participe passé s’accorde uniquement si le COD est placé avant le verbe.',
    ],
  },
  {
    id: 'course-economie-publique',
    title: 'Économie générale, Finances publiques et Croissance',
    subject: 'Économie',
    chapter: 'Chapitre 2 — Budget de l’État et agrégats macroéconomiques',
    courseType: 'cours',
    sourceType: 'starter_pack',
    sourceLabel: 'Base pédagogique R-ENSEIGNE (Préparation Concours)',
    importedAt: now - 86400000,
    mastery: 35,
    importance: 'haute',
    difficulty: 'difficile',
    malagasyKeyNote:
      'Ny PIB (Harinkarena faobe) dia mandrefy ny harena noforonina tao anatin’ny firenena iray tao anatin’ny taona iray. Ny tetibolam-panjakana (Loi de Finances) kosa no mamaritra ny fidiram-bola sy ny fandaniana.',
    sections: [
      {
        id: 'sec-ec-1',
        type: 'chapter',
        title: 'Chapitre 1 : PIB, PNB et Inflation',
        content:
          'Le Produit Intérieur Brut (PIB) mesure la valeur totale des biens et services finaux produits sur le territoire national au cours d’une année, quelle que soit la nationalité des producteurs.',
      },
      {
        id: 'sec-ec-2',
        type: 'formula',
        title: 'Équation du PIB par la demande',
        content: 'PIB = C + I + G + (X - M)',
      },
      {
        id: 'sec-ec-3',
        type: 'paragraph',
        content:
          'Où C est la consommation finale des ménages, I l’investissement (FBCF), G les dépenses publiques, X les exportations et M les importations. Le PIB réel corrige le PIB nominal de l’effet de l’inflation.',
      },
      {
        id: 'sec-ec-4',
        type: 'paragraph',
        content:
          'En finances publiques, la Loi de Finances (LFI) prévoit et autorise chaque année l’ensemble des recettes (fiscales et non fiscales, dons) et des dépenses (fonctionnement, investissement, dette) de l’État, selon les principes d’annualité, d’unité, d’universalité et de spécialité.',
      },
    ],
    rawText:
      'Économie générale et Finances publiques : PIB = C + I + G + (X - M). Différence entre PIB nominal et PIB réel. Loi de Finances Initiale (LFI) et principes budgétaires : annualité, unité, universalité, spécialité.',
    officialAnswerKeys: [
      'Les 4 grands principes budgétaires classiques sont : annualité, unité, universalité et spécialité.',
    ],
  },
  {
    id: 'course-culture-histoire-geo',
    title: 'Histoire, Géographie et Culture générale de Madagascar',
    subject: 'Histoire',
    chapter: 'Chapitre 1 — Repères historiques, géographiques et développement',
    courseType: 'cours',
    sourceType: 'starter_pack',
    sourceLabel: 'Base pédagogique R-ENSEIGNE (Préparation Concours)',
    importedAt: now - 86400000,
    mastery: 50,
    importance: 'moyenne',
    difficulty: 'facile',
    malagasyKeyNote:
      'Madagasikara dia nosy faha-4 lehibe indrindra eran-tany (587 041 km²). Zava-dehibe amin’ny fanadinana ny fahafantarana ny tantaran’ny fahaleovantena tamin’ny 26 Jona 1960 sy ny faritra 23.',
    sections: [
      {
        id: 'sec-hg-1',
        type: 'chapter',
        title: 'Chapitre 1 : Repères géographiques essentiels',
        content:
          'Avec une superficie de 587 041 km², Madagascar est la quatrième plus grande île du monde (après le Groenland, la Nouvelle-Guinée et Bornéo). Le point culminant est le massif du Tsaratanana (Maromokotro, 2 876 m). Madagascar compte 23 Régions administratives depuis la création de Vatovavy.',
      },
      {
        id: 'sec-hg-2',
        type: 'paragraph',
        content:
          'Dates clés de l’histoire contemporaine : 29 mars 1947 (insurrection nationaliste) ; 14 octobre 1958 (proclamation de la République Malgache) ; 26 juin 1960 (proclamation de l’Indépendance nationale).',
      },
      {
        id: 'sec-hg-3',
        type: 'paragraph',
        content:
          'En culture générale contemporaine, les concours évaluent la compréhension des grands enjeux : transition numérique de l’administration, sécurité alimentaire, décentralisation effective, changement climatique et gouvernance transparente.',
      },
    ],
    rawText:
      'Madagascar : 587 041 km², 4e plus grande île du monde, Maromokotro 2876 m, 23 régions. Dates : 29 mars 1947, 14 octobre 1958, 26 juin 1960.',
    officialAnswerKeys: [
      'Superficie officielle de Madagascar : 587 041 km². Point culminant : Maromokotro (2 876 m).',
    ],
  },
  {
    id: 'course-logique-concours',
    title: 'Logique verbale, numérique et raisonnement déductif',
    subject: 'Logique',
    chapter: 'Chapitre 1 — Séries, syllogismes et tests psychotechniques',
    courseType: 'td',
    sourceType: 'starter_pack',
    sourceLabel: 'Base pédagogique R-ENSEIGNE (Préparation Concours)',
    importedAt: now - 43200000,
    mastery: 40,
    importance: 'haute',
    difficulty: 'moyen',
    malagasyKeyNote:
      'Ao amin’ny fitsapana lojika, jereo ny elanelana eo amin’ny isa tsirairay, ny fitsipika mifandimby (alternance), ary aza mifangaro ny "rehetra" (tous) sy ny "sasany" (quelques).',
    sections: [
      {
        id: 'sec-lg-1',
        type: 'chapter',
        title: 'Chapitre 1 : Méthodologie des suites logiques',
        content:
          'Face à une suite numérique (ex : 2, 5, 11, 23, 47, ...), teste dans l’ordre : 1) la différence entre termes consécutifs (+3, +6, +12, +24) ; 2) le rapport multiplicatif ; 3) l’opération combinée (×2 + 1) ; 4) deux suites entrelacées (rang pair et rang impair).',
      },
      {
        id: 'sec-lg-2',
        type: 'paragraph',
        content:
          'Dans les syllogismes : "Tous les A sont B" n’implique JAMAIS que "Tous les B sont A". Exemple : Tous les inspecteurs sont fonctionnaires, mais tous les fonctionnaires ne sont pas inspecteurs.',
      },
    ],
    rawText:
      'Logique numérique et déductive : tester différence, rapport, opération combinée, suites alternées. Syllogismes : la réciproque d’une proposition universelle affirmative est fausse.',
    officialAnswerKeys: [],
  },
];

export const SEED_EXERCISES: ExerciseItem[] = [
  {
    id: 'ex-droit-1',
    courseId: 'course-droit-institutions',
    subject: 'Droit et institutions',
    type: 'qcm',
    title: 'Contrôle des Collectivités Territoriales Décentralisées',
    prompt: 'Quel type de contrôle le représentant de l’État exerce-t-il sur les actes pris par une Commune à Madagascar ?',
    choices: [
      'Un contrôle hiérarchique préalable',
      'Un contrôle de légalité a posteriori',
      'Un contrôle d’opportunité politique',
      'Aucun contrôle juridique',
    ],
    expectedAnswer: 'Un contrôle de légalité a posteriori',
    answerSource: 'document_officiel',
    detailedExplanation:
      'Les Collectivités Territoriales Décentralisées (CTD) disposent de la personnalité morale et de l’autonomie administrative. L’État ne peut pas annuler un acte simplement parce qu’il le juge inopportun ; il vérifie uniquement sa conformité à la loi (contrôle de légalité).',
    alternativeMethod:
      'Retenir le couple clé : Déconcentration = pouvoir hiérarchique ; Décentralisation = autonomie + contrôle de légalité.',
    malagasyNote: 'Ny Kaominina dia manana fahaleovantena ara-pitantanana : ny fanaraha-maso ataon’ny Fanjakana dia mijery fotsiny raha manaraka ny lalàna ny fanapahan-kevitra.',
    difficulty: 'moyen',
    commonPitfall: 'Confondre le pouvoir hiérarchique (sur un chef de district) avec le contrôle de légalité (sur un maire élu).',
    hint: 'Une commune élue possède l’autonomie administrative : l’État vérifie seulement si ses décisions respectent la loi.',
  },
  {
    id: 'ex-droit-2',
    courseId: 'course-droit-institutions',
    subject: 'Droit et institutions',
    type: 'vrai_faux',
    title: 'Nature du pouvoir législatif malgache',
    prompt: 'Vrai ou Faux : Le Parlement malgache est monocaméral et ne comprend que l’Assemblée nationale.',
    choices: ['Vrai', 'Faux'],
    expectedAnswer: 'Faux',
    answerSource: 'document_officiel',
    detailedExplanation:
      'Faux. Le Parlement malgache est bicaméral : il est composé de deux chambres, l’Assemblée nationale (chambre basse) et le Sénat (chambre haute).',
    alternativeMethod: 'Bicaméral = bi (deux) + camera (chambres).',
    malagasyNote: 'Diso izany satria roa ny Antenimiera eto Madagasikara : ny Antenimierampirenena sy ny Antenimierandoholona (Sénat).',
    difficulty: 'facile',
    commonPitfall: 'Oublier le rôle du Sénat dans la représentation des collectivités territoriales.',
    hint: 'Combien de chambres votent les lois à Madagascar ?',
  },
  {
    id: 'ex-francais-1',
    courseId: 'course-francais-methodo',
    subject: 'Français',
    type: 'qcm',
    title: 'Accord du participe passé avec avoir',
    prompt: 'Complétez correctement : "Voici les directives que le directeur a ____ ce matin."',
    choices: ['signé', 'signée', 'signés', 'signées'],
    expectedAnswer: 'signées',
    answerSource: 'document_officiel',
    detailedExplanation:
      'Le verbe est conjugué avec l’auxiliaire avoir ("a signé"). Le COD est le pronom relatif "que", qui remplace "les directives" (féminin pluriel) et est placé AVANT le verbe. On accorde donc au féminin pluriel : "signées".',
    alternativeMethod: 'Pose la question : le directeur a signé QUOI ? -> "les directives" (féminin pluriel, placé avant).',
    malagasyNote: 'Ny "directives" dia vehivavy maro (féminin pluriel) ary eo alohan’ny matoanteny, koa asiana "es" amin’ny farany.',
    difficulty: 'moyen',
    commonPitfall: 'Accorder avec le sujet ("le directeur") au lieu du COD placé avant.',
    hint: 'Cherche d’abord où se trouve le COD ("que" = les directives) par rapport au verbe "a signé".',
  },
  {
    id: 'ex-francais-2',
    courseId: 'course-francais-methodo',
    subject: 'Français',
    type: 'dissertation',
    title: 'Sujet de dissertation / Note administrative',
    prompt: 'Sujet : "Dans quelle mesure la digitalisation des services publics améliore-t-elle la confiance entre l’administration et les citoyens à Madagascar ?" Rédigez une problématique et un plan détaillé en 2 parties.',
    expectedAnswer:
      'Problématique : Comment concilier l’efficacité de la dématérialisation administrative avec les défis d’accessibilité numérique ? Plan : I. Les leviers de modernisation et de transparence ; II. Les défis d’inclusion territoriale et les conditions de réussite.',
    answerSource: 'correction_pedagogique',
    detailedExplanation:
      'Une bonne dissertation de concours administrative exige : 1) Une accroche factuelle ; 2) Une définition des termes clés (digitalisation, service public, confiance) ; 3) Une problématique sous forme de tension ; 4) Un plan équilibré en 2 parties et 2 sous-parties avec transitions.',
    alternativeMethod: 'Plan dialectique (Atouts / Limites et solutions) ou plan analytique (Constat / Préconisations).',
    malagasyNote: 'Amin’ny dissertation, tsy maintsy misy fampidirana mazava, olana lehibe (problématique), ary drafitra voarindra tsara mizara roa.',
    difficulty: 'difficile',
    commonPitfall: 'Rédiger un catalogue d’idées sans problématique ni distinction entre constats et propositions concrètes.',
    hint: 'Structure ta réponse avec : 1. Problématique centrale, 2. Partie I (Avantages/Transparence), 3. Partie II (Limites d’accès/Solutions).',
  },
  {
    id: 'ex-eco-1',
    courseId: 'course-economie-publique',
    subject: 'Économie',
    type: 'question_ouverte',
    title: 'Les 4 principes budgétaires classiques',
    prompt: 'Citez les quatre principes fondamentaux qui régissent la présentation et l’exécution du budget de l’État (Loi de Finances).',
    expectedAnswer: 'Annualité, unité, universalité et spécialité',
    answerSource: 'document_officiel',
    detailedExplanation:
      'Les quatre principes budgétaires classiques sont : 1) L’annualité (budget voté pour un an) ; 2) L’unité (toutes les recettes et dépenses dans un document unique) ; 3) L’universalité (non-affectation et non-compensation des recettes et dépenses) ; 4) La spécialité (crédits affectés à un objet précis). On y ajoute aujourd’hui la sincérité.',
    alternativeMethod: 'Moyen mnémotechnique : A-U-U-S (Annualité, Unité, Universalité, Spécialité).',
    malagasyNote: 'Fitsipika efatra fototra amin’ny tetibola : isan-taona (annualité), tokana (unité), tsy misy fanavahana mialoha (universalité), ary voafaritra manokana (spécialité).',
    difficulty: 'moyen',
    commonPitfall: 'Oublier la différence entre unité (un seul document) et universalité (pas de contraction recettes/dépenses).',
    hint: 'Pense à l’acronyme A-U-U-S vu dans le cours d’économie publique.',
  },
  {
    id: 'ex-math-calcul-1',
    courseId: 'course-droit-institutions',
    subject: 'Mathématiques',
    type: 'calcul',
    title: 'Hausse et baisse successives de tarif',
    prompt: 'Un droit d’enregistrement de 50 000 Ar augmente de 20% puis baisse de 10%. Quel est son montant final en Ariary ?',
    expectedAnswer: '54000',
    answerSource: 'correction_pedagogique',
    detailedExplanation:
      'Étape 1 : +20% correspond à × 1,20 -> 50 000 × 1,20 = 60 000 Ar. Étape 2 : -10% correspond à × 0,90 -> 60 000 × 0,90 = 54 000 Ar.',
    alternativeMethod: 'Coefficient global : 1,20 × 0,90 = 1,08 (+8%). 50 000 × 1,08 = 54 000 Ar.',
    malagasyNote: 'Ampitomboy 1,20 aloha avy eo ampitomboina 0,90. Ny fitambarany dia fiakarana 8% (54 000 Ar).',
    formulaUsed: 'V_final = V_initial × (1 + 0,20) × (1 - 0,10)',
    difficulty: 'facile',
    commonPitfall: 'Calculer +20% - 10% = +10% (ce qui donnerait 55 000 Ar, faux !).',
    hint: 'Multiplie d’abord par 1,20 puis applique -10% sur le nouveau montant obtenu.',
  },
  {
    id: 'ex-math-prob-1',
    subject: 'Mathématiques',
    type: 'probleme_math',
    title: 'Problème de vitesse et rendez-vous administratif',
    prompt: 'Un inspecteur part à 07 h 00 pour une inspection distante de 165 km. Il roule à 60 km/h pendant les premiers 90 km, puis à 50 km/h sur le reste du parcours. À quelle heure arrive-t-il ? (Format : 10h00)',
    expectedAnswer: '10h00',
    answerSource: 'correction_pedagogique',
    detailedExplanation:
      'Tronçon 1 : 90 km à 60 km/h -> t1 = 90 / 60 = 1,5 h = 1 h 30 min. Distance restante : 165 - 90 = 75 km. Tronçon 2 : 75 km à 50 km/h -> t2 = 75 / 50 = 1,5 h = 1 h 30 min. Durée totale : 1 h 30 + 1 h 30 = 3 h 00. Arrivée : 07 h 00 + 3 h 00 = 10 h 00.',
    alternativeMethod: 'Convertir en minutes : 90 km à 1 km/min = 90 min ; 75 km à 50 km/h = 90 min ; total 180 min = 3 h.',
    malagasyNote: 'Zarao roa ny dia : 90 km amin’ny 60 km/ora = 1 ora sy sasany ; ny 75 km sisa amin’ny 50 km/ora = 1 ora sy sasany. Fitambarany 3 ora.',
    formulaUsed: 't = d1 / v1 + d2 / v2',
    difficulty: 'moyen',
    commonPitfall: 'Calculer la moyenne arithmétique des vitesses (55 km/h) au lieu de calculer le temps de chaque tronçon.',
    hint: 'Calcule séparément le temps mis pour les premiers 90 km, puis pour les 75 km restants.',
  },
  {
    id: 'ex-logique-1',
    courseId: 'course-logique-concours',
    subject: 'Logique',
    type: 'logique',
    title: 'Suite numérique à double opération',
    prompt: 'Trouvez le nombre suivant dans la suite : 3 — 7 — 15 — 31 — 63 — ?',
    choices: ['95', '125', '127', '128'],
    expectedAnswer: '127',
    answerSource: 'correction_pedagogique',
    detailedExplanation:
      'Les écarts doublent à chaque étape : +4, +8, +16, +32, donc le prochain écart est +64. 63 + 64 = 127.',
    alternativeMethod: 'Règle récurrente : terme suivant = (terme × 2) + 1. Donc (63 × 2) + 1 = 126 + 1 = 127.',
    malagasyNote: 'Ny elanelana dia mitombo avo roa heny (+4, +8, +16, +32, +64), na koa ampitomboina 2 dia ampiana 1.',
    difficulty: 'facile',
    commonPitfall: 'Additionner +32 une deuxième fois au lieu de doubler l’écart.',
    hint: 'Regarde la différence entre chaque paire de nombres : 7-3=4, 15-7=8, 31-15=16...',
  },
  {
    id: 'ex-culture-1',
    courseId: 'course-culture-histoire-geo',
    subject: 'Culture générale',
    type: 'qcm',
    title: 'Gouvernance et service public',
    prompt: 'Que signifie le principe de "continuité du service public" ?',
    choices: [
      'Les services publics doivent fonctionner de façon régulière et sans interruption injustifiée',
      'Les fonctionnaires travaillent 24h/24 sans congé',
      'Tous les services publics sont gratuits sans exception',
      'Les lois ne peuvent jamais être modifiées',
    ],
    expectedAnswer: 'Les services publics doivent fonctionner de façon régulière et sans interruption injustifiée',
    answerSource: 'correction_pedagogique',
    detailedExplanation:
      'Les trois lois fondamentales du service public (lois de Rolland) sont : la continuité (fonctionnement régulier), l’égalité (traitement identique des usagers dans la même situation) et la mutabilité/adaptabilité.',
    alternativeMethod: 'Associer les 3 lois de Rolland : Continuité + Égalité + Adaptabilité.',
    malagasyNote: 'Ny "continuité du service public" dia midika fa tsy tokony ho tapaka tsy ara-drariny ny fanompoana ny vahoaka.',
    difficulty: 'facile',
    commonPitfall: 'Confondre continuité avec gratuité absolue.',
    hint: 'Pense aux lois de Rolland qui encadrent tout service public.',
  },
  {
    id: 'ex-geo-1',
    courseId: 'course-culture-histoire-geo',
    subject: 'Géographie',
    type: 'qcm',
    title: 'Relief et découpage administratif de Madagascar',
    prompt: 'Quel est le point culminant de Madagascar et quelle est son altitude ?',
    choices: [
      'Pic Boby (2 658 m)',
      'Maromokotro (2 876 m)',
      'Tsiafajavona (2 644 m)',
      'Mont d’Ambre (1 475 m)',
    ],
    expectedAnswer: 'Maromokotro (2 876 m)',
    answerSource: 'document_officiel',
    detailedExplanation:
      'Le Maromokotro, situé dans le massif du Tsaratanana (nord de Madagascar), culmine à 2 876 m. Le Pic Boby (2 658 m) est le plus haut sommet accessible dans l’Andringitra, et le Tsiafajavona (2 644 m) domine l’Ankaratra.',
    alternativeMethod: 'Classer les 3 sommets par altitude : Maromokotro (2876) > Pic Boby (2658) > Tsiafajavona (2644).',
    malagasyNote: 'Ny tendrombohitra avo indrindra eto Madagasikara dia i Maromokotro ao Tsaratanana (2 876 m).',
    difficulty: 'facile',
    commonPitfall: 'Confondre le Maromokotro avec le Pic Boby ou le Tsiafajavona.',
    hint: 'Il se situe dans le massif du Tsaratanana au Nord.',
  },
  {
    id: 'ex-histoire-1',
    courseId: 'course-culture-histoire-geo',
    subject: 'Histoire',
    type: 'qcm',
    title: 'Repères de la Première République malgache',
    prompt: 'À quelle date exacte l’indépendance de Madagascar a-t-elle été proclamée ?',
    choices: ['14 octobre 1958', '29 mars 1947', '26 juin 1960', '21 décembre 1975'],
    expectedAnswer: '26 juin 1960',
    answerSource: 'document_officiel',
    detailedExplanation:
      'Le 14 octobre 1958 marque la proclamation de la République Malgache (autonome au sein de la Communauté), tandis que le 26 juin 1960 marque la proclamation solennelle de l’Indépendance.',
    alternativeMethod: 'Retenir la séquence : 1947 (insurrection) -> 1958 (République) -> 26 juin 1960 (Indépendance).',
    malagasyNote: 'Ny 26 Jona 1960 no nambara tamin’ny fomba ofisialy ny fahaleovantenan’i Madagasikara.',
    difficulty: 'facile',
    commonPitfall: 'Confondre le 14 octobre 1958 et le 26 juin 1960.',
    hint: 'C’est la fête nationale célébrée chaque 26 juin.',
  },
];

export const SEED_SUMMARIES: CourseSummary[] = SEED_COURSES.map((course) => ({
  id: `sum-${course.id}`,
  courseId: course.id,
  title: `Fiche de révision — ${course.title}`,
  subject: course.subject,
  fullSummary: course.sections
    .filter((s) => s.type !== 'answer_key')
    .map((s) => (s.title ? `${s.title} : ${s.content}` : s.content))
    .join('\n\n'),
  shortSummary: course.rawText,
  memorySheet: `${course.title}\nPoints clés à mémoriser :\n- ${course.sections
    .slice(0, 3)
    .map((s) => s.content.slice(0, 140))
    .join('\n- ')}`,
  keywords: [
    { term: course.subject, definition: `Domaine du chapitre : ${course.chapter}` },
    ...(course.subject === 'Droit et institutions'
      ? [
          { term: 'Déconcentration', definition: 'Délégation à des agents nommés sous pouvoir hiérarchique.' },
          { term: 'Décentralisation', definition: 'Transfert à des collectivités élues dotées de l’autonomie financière.' },
        ]
      : course.subject === 'Économie'
        ? [
            { term: 'PIB', definition: 'Richesse créée sur le territoire national pendant une année.' },
            { term: 'Loi de Finances', definition: 'Acte annuel autorisant recettes et dépenses de l’État.' },
          ]
        : [
            { term: 'Notion clé', definition: course.sections[0]?.content.slice(0, 110) || course.title },
          ]),
  ],
  formulas: course.sections.filter((s) => s.type === 'formula').map((s) => s.content),
  likelyExamQuestions: [
    `Définir et illustrer les notions centrales de : ${course.title}.`,
    `Quelles erreurs fréquentes faut-il éviter en ${course.subject} lors d’une épreuve écrite ?`,
  ],
  pitfalls: [
    'Répondre sans définir les termes essentiels du sujet.',
    'Confondre les notions voisines ou négliger la vérification finale.',
  ],
  keyTakeaways: [
    course.sections[0]?.content.slice(0, 150) || course.title,
    ...(course.officialAnswerKeys.length > 0 ? [course.officialAnswerKeys[0]] : []),
  ],
  updatedAt: now,
}));

export const SEED_SRS_CARDS: SpacedRepetitionCard[] = SEED_COURSES.map((c, idx) => ({
  id: `srs-${c.id}`,
  refId: c.id,
  refType: 'course',
  title: c.title,
  subject: c.subject,
  intervalDays: 1,
  easeFactor: 2.5,
  repetitions: 0,
  nextReviewAt: now - (idx % 2 === 0 ? 1000 : -86400000),
  lastScore: c.mastery,
  needsReview: c.mastery < 60,
}));

export const DEFAULT_J10_PLAN: DayPlanItem[] = [
  {
    day: 1,
    title: 'Diagnostic général et identification des lacunes',
    focusSubjects: ['Droit et institutions', 'Mathématiques', 'Français'],
    targetMinutes: 90,
    completedMinutes: 25,
    completedTaskIds: [],
    tasks: [
      { id: 'j1-t1', label: 'Évaluation diagnostique rapide (5 exercices variés)', targetView: 'exercices' },
      { id: 'j1-t2', label: 'Importer tes premiers supports PDF/CAV', targetView: 'importation' },
      { id: 'j1-t3', label: 'Lire la fiche Droit et institutions', targetView: 'cours', refId: 'course-droit-institutions' },
    ],
  },
  {
    day: 2,
    title: 'Mathématiques fondamentales et conversions',
    focusSubjects: ['Mathématiques'],
    targetMinutes: 120,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j2-t1', label: 'Maîtriser Proportionnalité, Règle de trois et Pourcentages', targetView: 'mathematiques' },
      { id: 'j2-t2', label: 'Travailler Conversions des unités et Durées/Vitesses', targetView: 'mathematiques' },
      { id: 'j2-t3', label: 'Résoudre les exercices de calcul sans calculatrice', targetView: 'exercices' },
    ],
  },
  {
    day: 3,
    title: 'Français et compréhension de texte',
    focusSubjects: ['Français'],
    targetMinutes: 100,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j3-t1', label: 'Étudier le cours de rédaction administrative et accords', targetView: 'cours', refId: 'course-francais-methodo' },
      { id: 'j3-t2', label: 'Écouter la leçon en mode Audio TTS', targetView: 'audio' },
      { id: 'j3-t3', label: 'Pratiquer une dissertation et des QCM de français', targetView: 'exercices' },
    ],
  },
  {
    day: 4,
    title: 'Logique et raisonnement',
    focusSubjects: ['Logique', 'Mathématiques'],
    targetMinutes: 110,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j4-t1', label: 'Revoir les méthodes de suites numériques et syllogismes', targetView: 'cours', refId: 'course-logique-concours' },
      { id: 'j4-t2', label: 'Approfondir Progressions arithmétiques et géométriques', targetView: 'mathematiques' },
      { id: 'j4-t3', label: 'Série d’exercices de logique chronométrée', targetView: 'exercices' },
    ],
  },
  {
    day: 5,
    title: 'Culture générale, histoire et géographie',
    focusSubjects: ['Culture générale', 'Histoire', 'Géographie'],
    targetMinutes: 100,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j5-t1', label: 'Réviser les repères historiques et géographiques de Madagascar', targetView: 'cours', refId: 'course-culture-histoire-geo' },
      { id: 'j5-t2', label: 'Exporter la fiche de mémorisation en PDF', targetView: 'resumes' },
      { id: 'j5-t3', label: 'S’entraîner sur les QCM Culture générale, Histoire & Géo', targetView: 'exercices' },
    ],
  },
  {
    day: 6,
    title: 'Économie, institutions et autres matières importées',
    focusSubjects: ['Économie', 'Droit et institutions', 'Autres'],
    targetMinutes: 120,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j6-t1', label: 'Maîtriser PIB, Loi de Finances et principes budgétaires', targetView: 'cours', refId: 'course-economie-publique' },
      { id: 'j6-t2', label: 'Poser tes questions difficiles à Mon Professeur (FR/MG)', targetView: 'professeur' },
      { id: 'j6-t3', label: 'Vérifier tous les cours importés complémentaires', targetView: 'cours' },
    ],
  },
  {
    day: 7,
    title: 'Exercices types et problèmes complexes',
    focusSubjects: ['Mathématiques', 'Droit et institutions', 'Français'],
    targetMinutes: 130,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j7-t1', label: 'Résoudre les problèmes de raisonnement, géométrie et volumes', targetView: 'mathematiques' },
      { id: 'j7-t2', label: 'Travailler les questions ouvertes et dissertations', targetView: 'exercices' },
    ],
  },
  {
    day: 8,
    title: 'Révisions générales et correction des erreurs',
    focusSubjects: ['Mathématiques', 'Français', 'Économie', 'Droit et institutions'],
    targetMinutes: 120,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j8-t1', label: 'Consulter les points faibles et erreurs fréquentes', targetView: 'statistiques' },
      { id: 'j8-t2', label: 'Revoir toutes les cartes en répétition espacée', targetView: 'objectif_j10' },
      { id: 'j8-t3', label: 'Relire et écouter les résumés des chapitres non maîtrisés', targetView: 'resumes' },
    ],
  },
  {
    day: 9,
    title: 'Concours blancs chronométrés',
    focusSubjects: ['Mathématiques', 'Français', 'Droit et institutions', 'Culture générale'],
    targetMinutes: 140,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j9-t1', label: 'Passer un concours blanc complet chronométré', targetView: 'concours_blancs' },
      { id: 'j9-t2', label: 'Analyser en détail chaque erreur avec le corrigé', targetView: 'concours_blancs' },
    ],
  },
  {
    day: 10,
    title: 'Révision finale, mémorisation et préparation mentale',
    focusSubjects: ['Culture générale', 'Mathématiques', 'Droit et institutions'],
    targetMinutes: 80,
    completedMinutes: 0,
    completedTaskIds: [],
    tasks: [
      { id: 'j10-t1', label: 'Écoute audio des fiches courtes et formules clés', targetView: 'audio' },
      { id: 'j10-t2', label: 'Relecture sereine des pièges à éviter sans surcharge', targetView: 'resumes' },
    ],
  },
];
