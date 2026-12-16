export const editorialPatch = '1.21.2';
export const editorialFingerprint = '0a67d624859b';

export const slides = [
  {
    id: "depart",
    kicker: "Guide de jeu · Crusader Kings III 1.21.2",
    title: "La méta CK3, patch par patch",
    subtitle: "Des stratégies jouables, leurs conditions d’accès et les valeurs à vérifier dans ta partie.",
    type: "intro",
    cards: [
      {
        label: "Premier règne",
        title: "Contrôle, revenus, succession",
        body: "Garde tes meilleurs comtés, rétablis leur contrôle et vérifie qui héritera de chacun avant une grande dépense.",
      },
      {
        label: "Mesuré dans le moteur",
        title: "+200 points d’efficacité et +4 de Prouesse",
        body: "Un test a activé deux atouts martiaux, une tradition et un principe religieux sur le même souverain féodal.",
      },
      {
        label: "Premier pari en 867",
        title: "Former le royaume de Man",
        body: "Deux remises locales de 50 % et une armée d’événement. Le prix final des bâtiments reste à mesurer.",
      },
    ],
  },
  {
    id: "economie",
    kicker: "Classement · Économie",
    title: "Quels investissements paient d’abord ?",
    subtitle: "Ordre conseillé pour un petit domaine féodal. La recette de Man prend le dessus si tu peux lancer sa décision tôt.",
    type: "tiers",
    tiers: [
      {
        rank: "S",
        label: "Priorité immédiate",
        entries: [
          {title: "Contrôle et revenus réguliers", body: "Ramène tes comtés à 35 pour éviter la perte de prospérité liée au contrôle. À 50, leur malus fiscal disparaît."},
          {title: "Conserver le cœur du domaine", body: "Garde les comtés qui financent ton armée et règle leur transmission. Vérifie les titres détenus et les revenus mensuels."},
        ],
      },
      {
        rank: "A",
        label: "Accélérateurs locaux",
        entries: [
          {title: "Remparts et Greffes", body: "Relève le contrôle de référence avec les options disponibles. Compare les devis, les prérequis et le gain fiscal espéré."},
          {title: "Man et ses remises", body: "Les deux remises et le bonus de prospérité concentrent la valeur sur la même île. Voir le plan Man."},
        ],
      },
      {
        rank: "B",
        label: "Selon la carte",
        entries: [
          {title: "Outils mortuaires et profits de guerre", body: "Une source de revenus pour les aventuriers qui peuvent suivre des guerres actives. Compte le coût des déplacements."},
        ],
      },
    ],
    sources: [
      {path: "common/modifiers/00_basic_modifiers.txt", line: 1150, label: "Paliers de contrôle"},
      {path: "common/buildings/regular_primary_buildings.txt", line: 875, label: "Tours murales"},
      {path: "common/buildings/regular_primary_buildings.txt", line: 1442, label: "Greffes II"},
    ],
  },
  {
    id: "militaire",
    kicker: "Classement · Militaire",
    title: "Gagner une bataille décisive",
    subtitle: "Choisis le plan que ton trésor, ton terrain et ta culture peuvent soutenir.",
    type: "tiers",
    tiers: [
      {
        rank: "S",
        label: "Cumul de grande ampleur",
        entries: [
          {title: "Chevaliers de grande Prouesse", body: "Combine « Seulement les forts », la Chevalerie et une foi compatible. Réunis d’abord assez de chevaliers admissibles."},
        ],
      },
      {
        rank: "A",
        label: "Solide sur plusieurs fronts",
        entries: [
          {title: "Régiments spécialisés et stationnés", body: "Apparie les régiments à leurs bâtiments et garde une capacité de siège. Regarde les contres de l’ennemi et le terrain."},
          {title: "Alliances et défense", body: "Vérifie qui répondra à l’appel. Garde une réserve d’or pour l’entretien et les renforts."},
        ],
      },
      {
        rank: "B",
        label: "Victoire à court terme",
        entries: [
          {title: "Mercenaires et troupes d’événement", body: "Profite d’un pic de puissance pour une guerre utile. Vérifie la durée et la transmission de chaque armée."},
        ],
      },
    ],
    sources: [
      {path: "common/culture/traditions/00_combat_traditions.txt", line: 804, label: "Seulement les forts"},
      {path: "common/council_tasks/00_marshal_tasks.txt", line: 214, label: "Former les commandants"},
      {path: "common/defines/00_defines.txt", line: 623, label: "Prouesse, dégâts et résistance des chevaliers"},
    ],
  },
  {
    id: "tempo",
    kicker: "Classement · Tempo d’un règne",
    title: "Gagner des années utiles",
    subtitle: "Compare le temps pour débloquer un avantage et le nombre de fois où il peut servir.",
    type: "tiers",
    tiers: [
      {
        rank: "S",
        label: "Pendant tout le règne",
        entries: [
          {title: "Sécuriser la transmission", body: "Lis Pays → Succession avant une conquête ou un changement de loi. Réexamine les héritiers après une naissance ou un décès."},
          {title: "Adapter la fascination", body: "Vise l’innovation qui débloque ton prochain investissement. La compétence favorable dépend de l’innovation."},
        ],
      },
      {
        rank: "A",
        label: "Fort avec le bon accès",
        entries: [
          {title: "Courtisans et complots rapides", body: "Des postes peuvent accélérer les phases d’Influence. Mesure le gain par poste et vise les personnages qui comptent."},
          {title: "Réseau de Grands rites", body: "Plusieurs hôtes peuvent augmenter le nombre d’occasions de gagner des points d’avantage. Vérifie les invitations sur dix ans."},
        ],
      },
      {
        rank: "B",
        label: "À employer avec un but précis",
        entries: [
          {title: "Voyages et activités isolées", body: "Fixe le gain visé avant de partir. Compare la durée, le coût et ce que l’activité rapporte réellement."},
        ],
      },
    ],
    sources: [
      {path: "common/laws/00_succession_laws.txt", line: 1, label: "Partition confédérée"},
      {path: "common/culture/innovations/00_early_medieval_innovations.txt", line: 513, label: "Magistrats et Intendance"},
      {path: "common/defines/00_defines.txt", line: 1250, label: "Fascination et diffusion des innovations"},
    ],
  },
  {
    id: "extensions",
    kicker: "Classement · Extensions",
    title: "Les DLC qui ouvrent ces stratégies",
    subtitle: "Priorités selon ton projet de campagne. Vérifie les extensions actives de ta sauvegarde.",
    type: "tiers",
    tiers: [
      {
        rank: "S",
        label: "Accès aux routes majeures",
        entries: [
          {title: "Northern Lords", body: "Indispensable à la fondation de Man. Donne aussi accès à la branche dynastique Pillage pour les cultures éligibles."},
          {title: "Tours & Tournaments", body: "Ouvre les distinctions et les tournois, dont la progression du Maître des lames."},
        ],
      },
      {
        rank: "A",
        label: "Campagnes spécialisées",
        entries: [
          {title: "Royal Court", body: "Transforme une campagne centrée sur l’hybridation et le choix des traditions."},
          {title: "Roads to Power", body: "Ouvre les aventuriers jouables et le camp spécialisé. Intéressant si tu veux partir sans terre."},
        ],
      },
      {
        rank: "B",
        label: "Gouvernements particuliers",
        entries: [
          {title: "Khans of the Steppe et All Under Heaven", body: "À évaluer pour les campagnes nomades et orientales. Leurs gouvernements changent les ressources et les règles de succession."},
        ],
      },
    ],
    sources: [
      {path: "common/decisions/dlc_decisions/fp_1/00_fp1_major_decisions.txt", line: 423, label: "Accès à Man"},
      {path: "common/governments/00_government_types.txt", line: 694, label: "Aventurier sans terre"},
      {path: "common/scripted_triggers/00_cultural_triggers.txt", line: 466, label: "Conditions d’hybridation"},
    ],
  },
  {
    id: "man",
    kicker: "Recette · Construction",
    title: "Le siècle de construction de Man",
    subtitle: "Un duché devient un royaume avec une armée prête à marcher et deux remises de construction.",
    type: "combo",
    steps: [
      "En 867, pars avec Hæsteinn de Montaigu. Prends l’île de Man et obtiens le duché de Mann.",
      "Reste indépendant au rang de duc ou moins. Réunis 2 000 prestige et le niveau de renommée maximal.",
      "Prends « Former le Royaume de Man et des Îles ». Compare les devis de Man aux devis d’avant la décision.",
      "Poursuis avec les travaux qui paient le plus. Revérifie la remise après « Marchés florissants ».",
    ],
    evidence: {
      label: "Valeurs inscrites dans les scripts",
      body: "2 500 soldats d’événement, +20 niveaux de prospérité et deux remises de 50 %. Une remise est permanente, l’autre dure 100 ans. Le prix minimal et la durée réelle restent à mesurer dans le moteur.",
    },
    conditions: [
      "Northern Lords, trait Pillard, héritage nord-germanique ou culture normande.",
      "La culture doit précéder le Moyen Âge central. La décision ne se déclenche qu’une fois dans la partie.",
    ],
    sources: [
      {path: "common/decisions/dlc_decisions/fp_1/00_fp1_major_decisions.txt", line: 423, label: "Conditions et prix de la décision"},
      {path: "common/scripted_effects/01_dlc_fp1_scripted_effects.txt", line: 360, label: "Armée, prospérité et modificateurs"},
      {path: "common/modifiers/00_province_modifiers.txt", line: 227, label: "Remise permanente"},
      {path: "common/modifiers/01_dlc_fp1_modifiers.txt", line: 446, label: "Remise et vitesse sur 100 ans"},
    ],
  },
  {
    id: "chevaliers",
    kicker: "Recette · Chevaliers",
    title: "Multiplie la force de tes chevaliers",
    subtitle: "Un cumul démontré sur le souverain, avec une voie vers une efficacité encore supérieure.",
    type: "combo",
    steps: [
      "Pars d’un souverain féodal. Prends « Dominance chevaleresque » et « Loyauté et respect ».",
      "Recrute des candidats à 12 de Prouesse ou plus, puis adopte « Seulement les forts ».",
      "Si ton rite le permet, adopte « Foi inébranlable ». Vérifie le changement de Prouesse dans l’infobulle.",
      "Ajoute « Maison de guerriers » et vise le haut palier de « Maître des lames » pour poursuivre le cumul.",
    ],
    evidence: {
      label: "Mesuré dans le moteur en 1.21.2",
      body: "En activant les bonus par script, le moteur a confirmé +100 points d’efficacité pour les deux atouts, +100 pour la tradition et +4 de Prouesse pour le principe. L’estimation de 395 % avec héritage et distinction attend un essai séparé.",
    },
    conditions: [
      "La tradition exclut l’éthos égalitaire et réduit le nombre de régiments et les levées.",
      "Les deux atouts octroient ce bonus hors gouvernement administratif. La distinction demande le DLC et un chevalier qualifié.",
    ],
    sources: [
      {path: "common/lifestyle_perks/00_martial_3_chivalry_tree_perks.txt", line: 109, label: "Atouts de Chevalerie"},
      {path: "common/culture/traditions/00_combat_traditions.txt", line: 804, label: "Seulement les forts"},
      {path: "common/religion/tenet_types/00_tenet_types.txt", line: 1761, label: "Foi inébranlable"},
      {path: "common/accolade_types/04_ep2_eminent_attributes.txt", line: 152, label: "Maître des lames"},
    ],
  },
  {
    id: "camp",
    kicker: "Recette · Aventurier",
    title: "Touche de l’or sur les batailles des autres",
    subtitle: "Installe ton camp dans un comté où deux autres armées vont terminer un combat.",
    type: "combo",
    steps: [
      "Choisis un aventurier sans terre et l’objectif de camp « Écumeurs ».",
      "Construis la Tente du barbier et les Outils mortuaires. Rejoins le comté du combat avant sa fin.",
      "Répète sur plusieurs batailles. Note les récompenses à part du revenu mensuel.",
      "Pour tes propres victoires, ajoute le Chariot renforcé puis recrute un Maître du butin.",
    ],
    evidence: {
      label: "Formule inscrite dans les scripts",
      body: "Le gain de proximité est de 5 or au minimum ou de la taille maximale de l’armée vaincue divisée par 400 si elle est plus élevée. La rentabilité dépend de la fréquence des batailles et du coût des trajets.",
    },
    conditions: [
      "Roads to Power et un camp actif. Le camp et la bataille doivent être dans le même comté.",
      "Le paiement de proximité exclut les commandants des deux côtés. L’or de tes victoires suit un calcul distinct.",
    ],
    sources: [
      {path: "common/laws/00_realm_laws.txt", line: 1295, label: "Objectif de camp Écumeurs"},
      {path: "common/domiciles/buildings/00_camp_buildings.txt", line: 1825, label: "Outils mortuaires"},
      {path: "common/on_action/combat_on_actions.txt", line: 442, label: "Paiement pour une bataille à proximité"},
      {path: "common/script_values/01_dynamic_values.txt", line: 839, label: "Or gagné dans ses propres victoires"},
    ],
  },
  {
    id: "rites",
    kicker: "Recette · Dynastie et activités",
    title: "Plusieurs hôtes de Grands rites",
    subtitle: "Un réseau de souverains de la même maison peut multiplier les occasions de gagner des atouts.",
    type: "combo",
    steps: [
      "Comme chef de maison sorcier, convertis plusieurs adultes et ton héritier s’il est concerné.",
      "Fonde une assemblée de sorcières et maintiens des hôtes titrés, accessibles et de même foi.",
      "Organise un Grand rite. Aux rites où un mentor apparaît, choisis de recevoir son enseignement.",
      "Consigne les invitations et les points gagnés sur dix ans avec un seul hôte, puis avec plusieurs.",
    ],
    evidence: {
      label: "Récompense connue, fréquence à mesurer",
      body: "L’événement peut donner un point d’avantage dans la meilleure aptitude du mentor. Le délai d’organisation est de cinq ans. L’IA choisit ses dates et les invitations restent conditionnelles.",
    },
    conditions: [
      "Il faut quatre adultes sorciers connus dans une maison de six adultes ou moins, ou 60 % au-delà.",
      "L’hôte doit être adulte et titré au-dessus de baron. Les invités doivent connaître réciproquement leur statut de sorcier.",
    ],
    sources: [
      {path: "common/decisions/80_major_decisions.txt", line: 2348, label: "Fonder une assemblée de sorcières"},
      {path: "common/script_values/00_activity_values.txt", line: 926, label: "Délai d’organisation"},
      {path: "events/witch_events.txt", line: 2041, label: "Option d’enseignement du mentor"},
    ],
  },
  {
    id: "influence",
    kicker: "Recette · Diplomatie et cour",
    title: "Réduis la durée des complots d’Influence",
    subtitle: "Observe l’effet de la même tâche sur plusieurs postes avant de payer leurs coûts récurrents.",
    type: "combo",
    steps: [
      "Comme roi d’héritage ouest-germanique, recrute un Échanson et un Gardien des cygnes d’aptitude excellente.",
      "Choisis « Flatter les dignitaires » pour le premier. Relève la durée d’Influence sur une cible.",
      "Assigne la même tâche au deuxième. Relève à nouveau la durée sur la même cible.",
      "Si le cumul fonctionne, étudie l’Émissaire culturel et l’Ermite de jardin selon tes accès.",
    ],
    evidence: {
      label: "Hypothèse de cumul",
      body: "À aptitude excellente, chaque tâche annonce −75 jours par phase pour Influence, Séduction et Courtiser. Le plancher natif est de 10 jours par phase. Le cumul des postes et la durée totale restent à mesurer.",
    },
    conditions: [
      "Les postes ont des conditions de rang, d’héritage culturel, de dynastie ou de principe personnel.",
      "Compte le prestige dépensé et l’opinion effectivement gagnée par mois.",
    ],
    sources: [
      {path: "common/court_positions/tasks/00_cupbearer_tasks.txt", line: 3, label: "Flatter les dignitaires et postes concernés"},
      {path: "common/court_positions/types/00_court_positions.txt", line: 9839, label: "Gardien des cygnes"},
      {path: "common/defines/00_defines.txt", line: 774, label: "Durée minimale d’une phase"},
    ],
  },
  {
    id: "autres-systemes",
    kicker: "Carte des stratégies",
    title: "Quelles mécaniques combiner ensuite ?",
    type: "cards",
    cards: [
      {
        label: "Guerre",
        title: "Terrain, sièges et ravitaillement",
        body: "Teste les contres et le temps de siège à armée égale. La victoire doit servir un objectif territorial ou financier.",
      },
      {
        label: "Intrigue et diplomatie",
        title: "Factions, alliés et trône",
        body: "Garde un maître-espion fiable. Vérifie les liens d’alliance et la puissance des factions avant de donner des titres.",
      },
      {
        label: "Succession",
        title: "Le même héritier sur les bons titres",
        body: "Compare partition et lois électives titre par titre. Réserve les comtés qui portent les revenus et les bâtiments clés.",
      },
      {
        label: "Culture et foi",
        title: "Compose des bonus compatibles",
        body: "Croise piliers, traditions, innovations et principes. Compare les règles de réforme et d’hybridation, puis vérifie l’accès depuis ta foi.",
      },
      {
        label: "Gouvernements",
        title: "La bonne économie pour le bon régime",
        body: "Compare domaine féodal, clan, tribu, influence administrative, troupeaux nomades et camp. Les régimes de l’Est ont leurs propres conditions.",
      },
      {
        label: "Activités",
        title: "Un résultat à mesurer par voyage",
        body: "Tournois pour distinctions, Grands rites pour points d’avantage, tournées pour effets locaux. Relève le coût par gain obtenu.",
      },
    ],
    sources: [
      {path: "common/laws/01_title_succession_laws.txt", line: 111, label: "Élection scandinave"},
      {path: "common/council_tasks/00_spymaster_tasks.txt", line: 1, label: "Interrompre les complots"},
      {path: "common/governments/00_government_types.txt", line: 5, label: "Règles des gouvernements"},
    ],
  },
  {
    id: "patch",
    kicker: "Méthode · Vérification par patch",
    title: "Détecter un changement qui compte en jeu",
    subtitle: "Compare deux versions réellement différentes, puis rejoue les stratégies liées aux définitions modifiées.",
    type: "method",
    steps: [
      "Relève la version et l’empreinte des fichiers installés. Garde un instantané par version.",
      "Compare valeurs, conditions et dépendances. Une constante peut changer le rendement sans toucher la décision qui l’utilise.",
      "Écarte les simples retouches de texte. Priorise les changements de seuil, de durée, de coût ou d’accès.",
      "Teste avec deux branches du même scénario. Même version, mêmes DLC et même indicateur, avec ou sans la source étudiée.",
      "Publie l’écart mesuré et précise ce qui reste à confirmer en partie, comme l’accès normal ou la fréquence d’un événement.",
    ],
    evidence: {
      label: "Une mesure à reproduire dans la prochaine version",
      body: "Rejoue l’essai des chevaliers et compare le delta actuel de +200 points d’efficacité et +4 de Prouesse. Avec un seul instantané, ce résultat sert de référence.",
    },
    sources: [
      {path: "tests/_tests.info", line: 1, label: "Fonctionnement des tests du moteur"},
      {path: "common/script_values/00_basic_values.txt", line: 1556, label: "Exemple de constante utilisée par une décision"},
    ],
  },
  {
    id: "couverture",
    kicker: "Inventaire · Version analysée",
    title: "Ce que couvre le relevé",
    subtitle: "Les compteurs décrivent le contenu de l’installation. Une définition présente peut dépendre d’un DLC, d’un événement ou du contexte d’une partie.",
    type: "coverage",
  },
];
