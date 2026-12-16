export const extraSlides = [
  {
    id: "errance-prosperite",
    kicker: "Recette · Errance et domaine",
    title: "Fais tourner les activités entre tes comtés",
    subtitle: "Récupère des points de prospérité dans plusieurs comtés en organisant tes activités sur tes terres.",
    type: "combo",
    steps: [
      "Dans Errance → Inspecteur, débloque « Aucun détail négligé » et avance vers « Touche personnelle ».",
      "Organise une chasse, un festin ou une inspection dans un comté que tu détiens personnellement.",
      "À la prochaine activité, choisis un autre comté du domaine. Note la date de déclenchement pour chaque comté.",
      "Reviens au premier comté quand son modificateur arrive à expiration, dix ans après.",
    ],
    evidence: {
      label: "Effets définis dans les scripts",
      body: "L’activité donne 50 points de progression de prospérité, ou 75 avec « Touche personnelle ». Chaque comté a son propre délai de dix ans.",
    },
    conditions: [
      "Régime sédentaire, activité compatible, souverain hôte et détenteur du comté de destination.",
      "La branche nomade utilise un autre atout d’accès et donne de la fertilité. Choisis tes activités selon leur prix et leurs autres gains.",
    ],
    sources: [
      {path: "common/lifestyle_perks/00_wanderer_1_surveyor_tree_perks.txt", line: 235, label: "Aucun détail négligé"},
      {path: "common/lifestyle_perks/00_wanderer_1_surveyor_tree_perks.txt", line: 432, label: "Touche personnelle"},
      {path: "common/scripted_effects/00_wanderer_lifestyle_effects.txt", line: 798, label: "Points, conditions et délai par comté"},
      {path: "common/activities/activity_types/inspection.txt", line: 116, label: "Déclenchement pendant une inspection"},
    ],
  },
  {
    id: "tactiques-voyage",
    kicker: "Recette · Traits, voyage et événement",
    title: "Rapporte des tactiques pour tes régiments",
    subtitle: "Accélère la progression de ton personnage, puis cherche le bonus militaire en expédition.",
    type: "combo",
    steps: [
      "Avec Génie, tu gagnes 30 % d’XP de mode de vie supplémentaire. Excentrique en apporte 20 % et augmente aussi le stress gagné.",
      "Débloque « Voyage » dans Errance ou rends l’activité accessible par le principe personnel « Recherche de connaissances ».",
      "Lance une expédition vers un monument avec l’intention « Amassage de savoirs ». Le sujet martial augmente le poids de l’événement.",
      "Si « Exercices liés à la culture » survient, demande au commandant de t’enseigner ses tactiques. Stationne un régiment dans la capitale qui reçoit le bonus.",
    ],
    evidence: {
      label: "Deux variantes dans les scripts",
      body: "Tactiques importées donne +10 % de dégâts et de résistance aux régiments stationnés dans la capitale pendant 20 ans. L’aventurier reçoit +5 % de dégâts et de résistance pour ses hommes d’armes pendant 10 ans.",
    },
    conditions: [
      "L’accès normal à l’expédition demande Wandering Nobles, l’atout Voyage et un monument éligible. Le jeu prévoit aussi une condition de principe personnel.",
      "L’événement exige un dirigeant et a un délai de neuf ans. Le modificateur permet le cumul dans les scripts. Mesure la fréquence et le total en partie.",
    ],
    sources: [
      {path: "common/traits/00_traits.txt", line: 4639, label: "Excentrique et expérience des modes de vie"},
      {path: "common/traits/00_traits.txt", line: 7832, label: "Génie et expérience des modes de vie"},
      {path: "common/activities/activity_types/monument_expedition.txt", line: 1, label: "Accès à l’expédition et choix de destination"},
      {path: "events/dlc/bp3/bp3_journey_events.txt", line: 3361, label: "Événement des exercices militaires"},
      {path: "common/modifiers/00_wanderer_lifestyle_modifiers.txt", line: 72, label: "Variantes de Tactiques importées"},
    ],
  },
  {
    id: "camps-marchands-regiments",
    kicker: "Stratégies · Aventuriers, marchands et hommes d’armes",
    title: "Fais travailler le camp, le marché et les régiments",
    type: "cards",
    cards: [
      {
        label: "Aventuriers",
        title: "Choisis l’objectif de camp selon tes contrats",
        body: "Écumeurs ouvre les Outils mortuaires et le Chariot renforcé. Compare les recettes des guerres avec les coûts de déplacement et d’entretien.",
      },
      {
        label: "Marchands et commerce",
        title: "Cherche le produit qui manque",
        body: "Avec un marchand tributaire, choisis un marché et un bien réellement livrable. Mesure le prix et la quantité avant et après la mise en place.",
      },
      {
        label: "Hommes d’armes",
        title: "Choisis les contres, puis le stationnement",
        body: "La Piétaille en armure contre les Piquiers et les Milices paysannes. Stationne-la là où les bonus s’appliquent et garde un régiment de siège.",
      },
    ],
    sources: [
      {path: "common/laws/00_realm_laws.txt", line: 1295, label: "Objectif de camp Écumeurs"},
      {path: "common/governments/00_government_types.txt", line: 1561, label: "Compagnies marchandes et routes rentables"},
      {path: "common/character_interactions/11_gdp_merchant_interactions.txt", line: 7519, label: "Commissionner une route commerciale"},
      {path: "common/men_at_arms_types/00_maa_types.txt", line: 261, label: "Contres de la Piétaille en armure"},
      {path: "common/buildings/holding_buildings/00_castle_buildings.txt", line: 2008, label: "Bonus des régiments stationnés au château"},
    ],
  },
];
