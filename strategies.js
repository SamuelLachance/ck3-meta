export const strategies = [
  {
    "id": "chevaliers-elite",
    "rank": "A",
    "group": "guerre",
    "art": 0,
    "title": "Chevaliers d’élite",
    "metric": "+200 pts d’efficacité · +4 Prouesse",
    "status": "moteur",
    "note": "Le cumul a été mesuré sur un même souverain féodal.",
    "steps": [
      "Prends Dominance chevaleresque et Loyauté et respect dans Martial → Chevalerie.",
      "Recrute assez de chevaliers à 12 de Prouesse puis adopte Seulement les forts.",
      "Ajoute Foi inébranlable si ton rite le permet. Poursuis avec Maison de guerriers et la distinction Maître des lames."
    ],
    "gates": [
      "Les deux atouts demandent un gouvernement hors administratif pour cet effet. La tradition exclut l’éthos égalitaire et réduit les levées et les régiments.",
      "Le principe ajoute de la Prouesse aux personnages qui bénéficient du rite. Les distinctions demandent leur extension."
    ],
    "checks": [
      "Le moteur a confirmé +50, +50 et +100 points d’efficacité ainsi que +4 Prouesse au personnage testé. Les sources étaient appliquées par script.",
      "Mesure séparément le combat et le plafond estimé de 395 % avec héritage et distinction."
    ],
    "sources": [
      {
        "path": "common/lifestyle_perks/00_martial_3_chivalry_tree_perks.txt",
        "line": 109,
        "label": "Atouts martiaux"
      },
      {
        "path": "common/culture/traditions/00_combat_traditions.txt",
        "line": 804,
        "label": "Tradition"
      },
      {
        "path": "common/religion/tenet_types/00_tenet_types.txt",
        "line": 1761,
        "label": "Principe"
      },
      {
        "path": "common/accolade_types/04_ep2_eminent_attributes.txt",
        "line": 152,
        "label": "Maître des lames"
      }
    ],
    "archives": [
      "chevaliers",
      "militaire"
    ]
  },
  {
    "id": "guerres-par-epee",
    "rank": "S",
    "group": "guerre",
    "art": 0,
    "title": "Conquêtes par l’épée",
    "metric": "Guerres saintes de royaume répétables",
    "status": "script",
    "note": "La tradition retire la limite par vie de ce casus belli.",
    "steps": [
      "Adopte Par l’épée avec une foi qui autorise les guerres saintes.",
      "Choisis une cible de foi hostile dont les défenseurs potentiels restent gérables.",
      "Gagne une guerre de royaume, stabilise les terres puis réutilise le casus belli dès que les conditions le permettent."
    ],
    "gates": [
      "Foi réformée. Le casus belli exclut notamment les gouvernements nomade et céleste. Vérifie le niveau de dévotion, la portée, la trêve et les défenseurs de la foi visée.",
      "La tradition donne −20 % de piété mensuelle et −15 d’opinion des autres fois."
    ],
    "checks": [
      "Vérifie qu’une seconde guerre sainte de royaume apparaît après la première avec un autre adversaire éligible. Compare les comtés réellement gagnés et le coût des guerres."
    ],
    "sources": [
      {
        "path": "common/culture/traditions/00_ritual_traditions.txt",
        "line": 1458,
        "label": "Par l’épée"
      },
      {
        "path": "common/casus_belli_types/00_religious_war.txt",
        "line": 682,
        "label": "Guerre sainte de royaume"
      }
    ],
    "archives": [
      "militaire",
      "autres-systemes"
    ]
  },
  {
    "id": "domaine-education",
    "rank": "S",
    "group": "economie",
    "art": 1,
    "title": "Plus de comtés dans ton domaine",
    "metric": "+4 mesuré · +5 possible",
    "status": "script",
    "note": "Le moteur a vérifié l’éducation V avec Attention divisée. Touche personnelle peut ajouter une place selon le régime.",
    "steps": [
      "Forme ton héritier en Intendance ou Érudition. Vise une éducation de niveau IV (+2 de domaine) ou V (+3).",
      "En Intendance, débloque Attention divisée (+1). En Errance → Inspecteur, débloque Touche personnelle (+1).",
      "Garde les comtés les plus rentables jusqu’au plafond obtenu."
    ],
    "gates": [
      "Les deux atouts donnent +1 dans un régime qui utilise la limite de domaine classique. Certains régimes reçoivent un effet différent, dont des plafonds propres.",
      "Le niveau V d’éducation dépend de l’accès et de la réussite des activités ou mécanismes d’éducation."
    ],
    "checks": [
      "Relève la limite et son détail avant et après chaque atout. Compare avec l’éducation de l’héritier avant la succession."
    ],
    "sources": [
      {
        "path": "common/traits/00_traits.txt",
        "line": 446,
        "label": "Éducation d’Intendance IV et V"
      },
      {
        "path": "common/traits/00_traits.txt",
        "line": 920,
        "label": "Éducation d’Érudition IV et V"
      },
      {
        "path": "common/lifestyle_perks/00_stewardship_2_domain_tree_perks.txt",
        "line": 478,
        "label": "Attention divisée"
      },
      {
        "path": "common/lifestyle_perks/00_wanderer_1_surveyor_tree_perks.txt",
        "line": 432,
        "label": "Touche personnelle"
      }
    ],
    "archives": [
      "economie",
      "tempo",
      "rangs-legitimite"
    ]
  },
  {
    "id": "innovations-normandes-anglaises",
    "rank": "A",
    "group": "culture",
    "art": 3,
    "title": "Transfert des innovations vers l’Angleterre",
    "metric": "Jusqu’à 3 cultures sources",
    "status": "script",
    "note": "Deux décisions successives transmettent leurs découvertes.",
    "steps": [
      "Comme Nordique, contrôle la Normandie entière. Forme la culture normande pour importer les découvertes nordiques et françaises.",
      "Obtiens le royaume d’Angleterre et installe ta capitale dans sa région. Monte l’acceptation demandée à 40.",
      "Embrasse la culture anglaise. Elle reçoit les innovations normandes et anglo-saxonnes."
    ],
    "gates": [
      "La Normandie doit encore avoir un comté de culture française pour la première décision. La campagne doit avoir commencé avant 1178 pour la seconde.",
      "Certains départs avec Routes vers le pouvoir demandent de pacifier le Nord. Les deux décisions ont des conditions propres et sont uniques."
    ],
    "checks": [
      "Compare les listes d’innovations avant chaque décision. Compte les découvertes distinctes apportées par chaque culture."
    ],
    "sources": [
      {
        "path": "common/decisions/80_major_decisions_middle_europe.txt",
        "line": 1059,
        "label": "Création normande"
      },
      {
        "path": "common/decisions/80_major_decisions_british_isles.txt",
        "line": 113,
        "label": "Adoption anglaise"
      },
      {
        "path": "common/scripted_effects/00_decisions_effects.txt",
        "line": 415,
        "label": "Transfert normand et anglo-saxon"
      }
    ],
    "archives": [
      "tempo",
      "extensions"
    ]
  },
  {
    "id": "mandala-devotion",
    "rank": "B",
    "group": "pouvoir",
    "art": 2,
    "title": "Mandala et dévotion maximale",
    "metric": "Plafond de 35 vassaux au niveau 8",
    "status": "script",
    "note": "La dévotion relève aussi la légitimité et le prestige dynastique.",
    "steps": [
      "Choisis un dirigeant de gouvernement Mandala et vérifie les sources de piété disponibles.",
      "Progresse jusqu’aux niveaux de dévotion 6, 7 et 8. Prépare les vassaux et principes personnels adaptés à chaque palier.",
      "Au niveau 8, exploite un plafond de 35 vassaux et les bonus mensuels du niveau."
    ],
    "gates": [
      "Le régime Mandala permet un plafond de 8. Le personnage doit disposer d’au moins +3 de plafond individuel au-dessus de la base de 5.",
      "Le plafond de vassaux est de 15, 25 et 35 aux trois paliers supérieurs."
    ],
    "checks": [
      "Vérifie à l’écran les +0,4 de légitimité et +0,2 de prestige dynastique mensuels au niveau 8. Distingue le nombre effectif de vassaux du plafond."
    ],
    "sources": [
      {
        "path": "common/governments/00_government_types.txt",
        "line": 1245,
        "label": "Plafond de dévotion Mandala"
      },
      {
        "path": "common/modifiers/00_basic_modifiers.txt",
        "line": 190,
        "label": "Paliers 6 à 8"
      }
    ],
    "archives": [
      "rangs-legitimite",
      "autres-systemes",
      "extensions"
    ]
  },
  {
    "id": "or-hamecons",
    "rank": "A",
    "group": "economie",
    "art": 1,
    "title": "Des secrets qui financent le domaine",
    "metric": "×1,5 au plafond avec un hameçon fort",
    "status": "script",
    "note": "La richesse réelle de la cible limite le versement.",
    "steps": [
      "Envoie ton maître-espion chercher des secrets dans une cour aisée.",
      "Transforme un secret en hameçon utilisable par le chantage.",
      "Avec Obligations en or, exige un paiement auprès de la cible si elle peut payer."
    ],
    "gates": [
      "La cible doit être adulte, libre, à portée diplomatique et avoir au moins 1 or. L’interaction est distincte chez les marchands.",
      "Le hameçon est utilisé. Garde une marge si tu comptes aussi l’employer dans une négociation."
    ],
    "checks": [
      "Compare le prix affiché à l’or effectivement reçu. Relève le délai et le rendement de l’ensemble des secrets trouvés."
    ],
    "sources": [
      {
        "path": "common/council_tasks/00_spymaster_tasks.txt",
        "line": 348,
        "label": "Chercher des secrets"
      },
      {
        "path": "common/character_interactions/00_perk_interactions.txt",
        "line": 683,
        "label": "Exiger un paiement"
      },
      {
        "path": "common/script_values/00_interaction_values.txt",
        "line": 1,
        "label": "Plafond et hameçon fort"
      }
    ],
    "archives": [
      "economie",
      "autres-systemes"
    ]
  },
  {
    "id": "intendant-bureaucrates",
    "rank": "A",
    "group": "economie",
    "art": 1,
    "title": "L’intendant au maximum de sa tâche",
    "metric": "+20 % et +10 % sur la contribution de base",
    "status": "script",
    "steps": [
      "Prends Culture planifiée dans Érudition et débloque le dernier héritage d’Érudition, Bureaucrates.",
      "Place ton meilleur intendant sur Augmenter la prospérité comtale.",
      "Déplace la tâche vers un autre comté quand les pénalités de niveau réduisent le rendement du premier."
    ],
    "gates": [
      "Culture planifiée est un atout du dirigeant. Bureaucrates dépend de l’héritage dynastique.",
      "Les deux ajouts prennent la contribution de base comme référence. Les autres modificateurs du comté s’appliquent aussi."
    ],
    "checks": [
      "Vérifie la ventilation dans l’infobulle de la tâche. Compare le total avant et après les deux déblocages."
    ],
    "sources": [
      {
        "path": "common/script_values/99_steward_values.txt",
        "line": 767,
        "label": "Calcul de la contribution"
      },
      {
        "path": "common/script_values/99_steward_values.txt",
        "line": 826,
        "label": "Application des deux ajouts"
      },
      {
        "path": "common/dynasty_perks/00_dynasty_perks.txt",
        "line": 368,
        "label": "Bureaucrates"
      }
    ],
    "archives": [
      "economie",
      "heritages"
    ]
  },
  {
    "id": "batir-moins-cher",
    "rank": "A",
    "group": "economie",
    "art": 1,
    "title": "Architecte avant les grands chantiers",
    "metric": "−15 % de coût · −20 % de durée",
    "status": "script",
    "steps": [
      "Prends Marchés florissants avant une vague de chantiers.",
      "Enchaîne avec Main-d’œuvre professionnelle puis Centralisation.",
      "Concentre les constructions et l’amélioration de prospérité sur les propriétés que gardera ton héritier."
    ],
    "gates": [
      "La remise générale de −15 % citée concerne les gouvernements sédentaires non tribaux. Vérifie le type de chantier.",
      "Centralisation ajoute 0,30 point mensuel de progression de prospérité dans le comté de la capitale."
    ],
    "checks": [
      "Compare les devis du même chantier. Relève le temps et le montant effectifs après les autres remises et les éventuels planchers."
    ],
    "sources": [
      {
        "path": "common/lifestyle_perks/00_stewardship_2_domain_tree_perks.txt",
        "line": 208,
        "label": "Marchés florissants"
      },
      {
        "path": "common/lifestyle_perks/00_stewardship_2_domain_tree_perks.txt",
        "line": 310,
        "label": "Main-d’œuvre professionnelle"
      },
      {
        "path": "common/lifestyle_perks/00_stewardship_2_domain_tree_perks.txt",
        "line": 367,
        "label": "Centralisation"
      }
    ],
    "archives": [
      "economie",
      "tempo"
    ]
  },
  {
    "id": "fascination-bureaucratique",
    "rank": "B",
    "group": "culture",
    "art": 3,
    "title": "Culture bureaucratique et philosophique",
    "metric": "+5 %, +20 % et jusqu’à +25 % de fascination",
    "status": "script",
    "note": "Les pourcentages modifient la fascination de la cheffe ou du chef culturel.",
    "steps": [
      "Adopte l’éthos Bureaucratique pour son bonus de fascination et de croissance.",
      "Prends Méthodique dans le mode de vie Érudition.",
      "Ajoute Culture philosophique et forme un prochain chef culturel en Érudition IV ou V pour ouvrir le bonus d’éducation conditionnel."
    ],
    "gates": [
      "Méthodique et les bonus de fascination profitent au chef culturel. Culture philosophique a des exclusions d’éthos et de traditions.",
      "Le bonus conditionnel de l’éducation vaut +20 % au niveau IV ou +25 % au niveau V. L’éthos donne aussi +15 % de croissance de prospérité des comtés."
    ],
    "checks": [
      "Compare la chance mensuelle affichée pour la même innovation. Relève la compétence gouvernant la fascination et les sources de diffusion."
    ],
    "sources": [
      {
        "path": "common/culture/pillars/00_ethos.txt",
        "line": 47,
        "label": "Bureaucratique"
      },
      {
        "path": "common/lifestyle_perks/00_learning_2_scholarship_tree_perks.txt",
        "line": 206,
        "label": "Méthodique"
      },
      {
        "path": "common/culture/traditions/00_societal_traditions.txt",
        "line": 2002,
        "label": "Culture philosophique"
      },
      {
        "path": "common/traits/00_traits.txt",
        "line": 920,
        "label": "Éducation et fascination"
      }
    ],
    "archives": [
      "tempo",
      "autres-systemes"
    ]
  },
  {
    "id": "heritier-sous-haute-partition",
    "rank": "A",
    "group": "dynastie",
    "art": 2,
    "title": "Haute partition et votes alignés",
    "metric": "Au moins 50 % pour l’héritier principal",
    "status": "script",
    "steps": [
      "Recherche Héraldique ou vérifie l’accès culturel équivalent.",
      "Passe à Haute partition avec l’autorité appropriée. Consulte ensuite Pays → Succession.",
      "Sur les titres électifs éligibles, aligne les votes utiles et reconfirme la destination de chaque comté avant le décès."
    ],
    "gates": [
      "Le minimum de moitié concerne la masse répartie par Haute partition. Les lois d’un titre électif et les titres déjà attribués peuvent modifier le résultat.",
      "L’accord des vassaux et le coût de la loi sont à vérifier dans le menu."
    ],
    "checks": [
      "Relève les titulaires prévus du titre principal et de tes comtés avant et après le changement. Vérifie la sauvegarde après une succession d’essai."
    ],
    "sources": [
      {
        "path": "common/laws/00_succession_laws.txt",
        "line": 193,
        "label": "Haute partition"
      },
      {
        "path": "common/scripted_triggers/00_law_triggers.txt",
        "line": 341,
        "label": "Accès à la loi"
      },
      {
        "path": "common/laws/01_title_succession_laws.txt",
        "line": 111,
        "label": "Élection scandinave"
      }
    ],
    "archives": [
      "tempo",
      "rangs-legitimite",
      "autres-systemes"
    ]
  },
  {
    "id": "dynastie-genies",
    "rank": "A",
    "group": "dynastie",
    "art": 2,
    "title": "Une lignée préparée pour les modes de vie",
    "metric": "+30 % Génie · +20 % Excentrique à l’XP",
    "status": "script",
    "steps": [
      "Prends Veines nobles puis Sang convergent si tu joues sur plusieurs générations.",
      "Recherche des partenaires avec un bon trait congénital et vérifie la maison des enfants.",
      "Utilise les héritiers qui réunissent Génie et Excentrique pour progresser rapidement dans les modes de vie."
    ],
    "gates": [
      "Génie est congénital. Excentrique est un trait de personnalité, avec davantage de stress gagné. Veines nobles et Sang convergent modifient des étapes différentes de la génétique."
    ],
    "checks": [
      "Mesure l’XP par mois dans le même mode de vie. Suis plusieurs naissances pour distinguer les probabilités de départ du résultat observé."
    ],
    "sources": [
      {
        "path": "common/dynasty_perks/00_dynasty_perks.txt",
        "line": 3,
        "label": "Veines nobles et Sang convergent"
      },
      {
        "path": "common/traits/00_traits.txt",
        "line": 4639,
        "label": "Excentrique"
      },
      {
        "path": "common/traits/00_traits.txt",
        "line": 7832,
        "label": "Génie"
      }
    ],
    "archives": [
      "heritages",
      "sexe-orientation",
      "tactiques-voyage"
    ]
  },
  {
    "id": "errance-par-comte",
    "rank": "A",
    "group": "activites",
    "art": 4,
    "title": "La prospérité qui suit tes activités",
    "metric": "50 → 75 points par comté tous les 10 ans",
    "status": "script",
    "steps": [
      "Dans Errance → Inspecteur, débloque Aucun détail négligé puis Touche personnelle.",
      "Organise une activité compatible dans un comté que tu détiens, comme une chasse, un festin ou une inspection.",
      "Déplace l’activité au comté suivant et note les dates d’expiration."
    ],
    "gates": [
      "L’effet demande d’être l’hôte et le détenteur du comté. La branche nomade repose sur un autre atout et vise la fertilité."
    ],
    "checks": [
      "Compare la progression comtale juste avant et après le déclenchement. Essaye une autre activité au même endroit pendant le délai, puis dans un autre comté."
    ],
    "sources": [
      {
        "path": "common/scripted_effects/00_wanderer_lifestyle_effects.txt",
        "line": 798,
        "label": "Effet, propriété et délai"
      },
      {
        "path": "common/lifestyle_perks/00_wanderer_1_surveyor_tree_perks.txt",
        "line": 432,
        "label": "Touche personnelle"
      }
    ],
    "archives": [
      "errance-prosperite",
      "economie"
    ]
  },
  {
    "id": "camp-or-batailles",
    "rank": "B",
    "group": "sans-terre",
    "art": 5,
    "title": "L’or des batailles des autres",
    "metric": "Minimum 5 or par combat proche",
    "status": "script",
    "steps": [
      "Deviens un aventurier jouable et choisis Écumeurs.",
      "Construis la Tente du barbier puis les Outils mortuaires.",
      "Place le camp dans le comté du combat au moment où il se termine. Répète près d’une guerre active."
    ],
    "gates": [
      "Routes vers le pouvoir, camp au bon endroit et personnage extérieur aux commandants des deux camps pour le paiement de proximité."
    ],
    "checks": [
      "Compare le message et le trésor. La formule compare 5 or et la taille maximale de l’armée perdante divisée par 400. Déduis les frais de déplacement."
    ],
    "sources": [
      {
        "path": "common/laws/00_realm_laws.txt",
        "line": 1295,
        "label": "Écumeurs"
      },
      {
        "path": "common/domiciles/buildings/00_camp_buildings.txt",
        "line": 1825,
        "label": "Outils mortuaires"
      },
      {
        "path": "common/on_action/combat_on_actions.txt",
        "line": 442,
        "label": "Calcul de proximité"
      }
    ],
    "archives": [
      "camp",
      "camps-marchands-regiments"
    ]
  },
  {
    "id": "or-victoires-ecumeurs",
    "rank": "B",
    "group": "sans-terre",
    "art": 5,
    "title": "Un camp payé pour ses victoires",
    "metric": "+35 or par 1 000 pertes définitives",
    "status": "script",
    "note": "Le Maître du butin et les Outils mortuaires ont leurs propres calculs.",
    "steps": [
      "Adopte Pilleurs de champs de bataille et débloque Art du massacre avec une dynastie éligible.",
      "En tant qu’Écumeurs, construis un Chariot renforcé et nomme un Maître du butin compétent.",
      "Gagne des combats utiles contre des armées que tu peux vaincre de façon rentable."
    ],
    "gates": [
      "Pilleurs de champs de bataille ajoute 5 et Art du massacre ajoute 30 sur la même base. Le Maître du butin demande un camp. Accès culturel, dynastique et DLC à vérifier."
    ],
    "checks": [
      "Sépare les pertes définitives des pertes totales et la récompense de combat des rançons. Mesure le gain net après entretien."
    ],
    "sources": [
      {
        "path": "common/culture/traditions/00_combat_traditions.txt",
        "line": 1950,
        "label": "Pilleurs de champs de bataille"
      },
      {
        "path": "common/dynasty_perks/01_fp1_dynasty_perks.txt",
        "line": 161,
        "label": "Art du massacre"
      },
      {
        "path": "common/script_values/01_dynamic_values.txt",
        "line": 839,
        "label": "Formule des victoires"
      },
      {
        "path": "common/domiciles/buildings/00_camp_buildings.txt",
        "line": 5326,
        "label": "Chariot renforcé"
      }
    ],
    "archives": [
      "camp",
      "heritages"
    ]
  },
  {
    "id": "commerce-astrolabe",
    "rank": "B",
    "group": "economie",
    "art": 1,
    "title": "Un marché approvisionné à plus longue portée",
    "metric": "+1 portée de route · +5 % d’impôts maritimes",
    "status": "script",
    "steps": [
      "Recherche Astrolabe si ton économie repose sur les ports.",
      "Privilégie une route de distribution avec un surplus disponible. Si elle ne suffit pas, vérifie les marchés accessibles à un marchand tributaire.",
      "Commissionne une route pour le produit manquant et compare les quantités livrées."
    ],
    "gates": [
      "L’interaction demande un dirigeant terrien et un marchand tributaire disposant d’un trajet et d’un bien éligibles. Coût de base de 200 prestige.",
      "L’innovation change la portée générale, les marchandises restent soumises à la capacité et à la demande."
    ],
    "checks": [
      "Compare la portée et la quantité réellement livrée. Vérifie le bénéfice net et les conséquences sur les autres marchés desservis."
    ],
    "sources": [
      {
        "path": "common/culture/innovations/00_early_medieval_innovations.txt",
        "line": 481,
        "label": "Astrolabe"
      },
      {
        "path": "common/character_interactions/11_gdp_merchant_interactions.txt",
        "line": 7519,
        "label": "Commission de route"
      },
      {
        "path": "common/script_values/gdp_merchant_values.txt",
        "line": 1840,
        "label": "Coût de commission"
      }
    ],
    "archives": [
      "camps-marchands-regiments",
      "economie"
    ]
  },
  {
    "id": "tactiques-monuments",
    "rank": "A",
    "group": "activites",
    "art": 4,
    "title": "Tactiques importées dans la capitale",
    "metric": "+10 % dégâts et résistance stationnés",
    "status": "script",
    "steps": [
      "Débloque l’expédition avec Voyage ou Recherche de connaissances.",
      "Choisis Amassage de savoirs et un sujet martial. Si Exercices liés à la culture survient, demande l’enseignement du commandant.",
      "Stationne ton régiment principal dans la capitale qui reçoit le bonus."
    ],
    "gates": [
      "Activité avec monument compatible. L’accès normal demande Wandering Nobles et l’atout Voyage. L’événement a neuf ans de délai.",
      "Le bonus provincial dure 20 ans. L’aventurier reçoit à la place +5 % pour ses hommes d’armes pendant dix ans."
    ],
    "checks": [
      "Le modificateur autorise l’empilement. Relève la fréquence réelle et les dégâts et la résistance après plusieurs occurrences."
    ],
    "sources": [
      {
        "path": "common/activities/activity_types/monument_expedition.txt",
        "line": 1,
        "label": "Accès à l’expédition"
      },
      {
        "path": "events/dlc/bp3/bp3_journey_events.txt",
        "line": 3361,
        "label": "Événement"
      },
      {
        "path": "common/modifiers/00_wanderer_lifestyle_modifiers.txt",
        "line": 72,
        "label": "Deux variantes"
      }
    ],
    "archives": [
      "tactiques-voyage",
      "militaire"
    ]
  },
  {
    "id": "influence-a-la-cour",
    "rank": "B",
    "group": "pouvoir",
    "art": 2,
    "title": "La cour accélère tes complots",
    "metric": "−75 jours par phase et par tâche excellente",
    "status": "essai",
    "steps": [
      "Avec un roi ouest-germanique, recrute un Échanson et un Gardien des cygnes d’aptitude excellente.",
      "Donne à chacun la tâche Flatter les dignitaires. Lis l’aperçu du même complot après chaque nouvelle affectation.",
      "Ajoute un Émissaire culturel ou un Ermite de jardin seulement si le premier essai révèle un gain exploitable."
    ],
    "gates": [
      "Les postes demandent rang, héritage, dynastie ou principe personnel selon le rôle. La tâche coûte du prestige.",
      "Le plancher est de dix jours par phase. L’empilement de la même tâche et la durée totale demandent un essai."
    ],
    "checks": [
      "Relève la durée et l’opinion obtenue par mois avec zéro, puis un, puis deux postes actifs."
    ],
    "sources": [
      {
        "path": "common/court_positions/tasks/00_cupbearer_tasks.txt",
        "line": 3,
        "label": "Postes et bonus"
      },
      {
        "path": "common/defines/00_defines.txt",
        "line": 774,
        "label": "Plancher par phase"
      }
    ],
    "archives": [
      "influence",
      "sexe-orientation"
    ]
  },
  {
    "id": "grands-rites-en-reseau",
    "rank": "B",
    "group": "activites",
    "art": 4,
    "title": "Des atouts gagnés chez plusieurs hôtes",
    "metric": "+1 point d’avantage par mentor proposé",
    "status": "essai",
    "steps": [
      "Fonde une assemblée de sorcières avec une petite maison.",
      "Établis plusieurs hôtes titrés, sorciers connus, accessibles et de même foi.",
      "Assiste aux rites proposés. Si un mentor apparaît, reçois son enseignement."
    ],
    "gates": [
      "Quatre adultes sorciers connus dans une maison de six adultes ou moins, ou 60 % au-delà. Conditions de statut, de foi et d’invitation applicables.",
      "L’organisation a un délai de cinq ans. La disponibilité du mentor et des rites des autres hôtes reste conditionnelle."
    ],
    "checks": [
      "Sur dix ans, compare les invitations et les points directs obtenus avec un hôte et avec plusieurs. Compte le temps de trajet."
    ],
    "sources": [
      {
        "path": "common/decisions/80_major_decisions.txt",
        "line": 2348,
        "label": "Assemblée de sorcières"
      },
      {
        "path": "common/script_values/00_activity_values.txt",
        "line": 926,
        "label": "Délai du Grand rite"
      },
      {
        "path": "events/witch_events.txt",
        "line": 2041,
        "label": "Option du mentor"
      }
    ],
    "archives": [
      "rites",
      "tempo"
    ]
  },
  {
    "id": "construction-locale-man",
    "rank": "B",
    "group": "economie",
    "art": 1,
    "title": "Deux remises dans le royaume de Man",
    "metric": "Deux remises locales de 50 %",
    "status": "essai",
    "note": "Cas régional. Les prix minimaux restent à mesurer.",
    "steps": [
      "Comme duc ou comte indépendant éligible, contrôle Man et son duché.",
      "Au niveau de renommée maximal, paye les 2 000 de prestige et forme le royaume.",
      "Compare plusieurs devis avant et après, puis essaye Marchés florissants séparément."
    ],
    "gates": [
      "Northern Lords, trait Pillard et culture éligible avant le Moyen Âge central. Décision unique.",
      "La remise permanente touche la province. La deuxième touche le comté pendant 100 ans. Le script ajoute aussi 2 500 soldats d’événement."
    ],
    "checks": [
      "Mesure le prix débité et la durée réelle pour un bâtiment, un quartier et un château. Compare avec une province témoin."
    ],
    "sources": [
      {
        "path": "common/decisions/dlc_decisions/fp_1/00_fp1_major_decisions.txt",
        "line": 423,
        "label": "Former Man"
      },
      {
        "path": "common/scripted_effects/01_dlc_fp1_scripted_effects.txt",
        "line": 360,
        "label": "Effets de la décision"
      },
      {
        "path": "common/modifiers/00_province_modifiers.txt",
        "line": 227,
        "label": "Remise provinciale"
      },
      {
        "path": "common/modifiers/01_dlc_fp1_modifiers.txt",
        "line": 446,
        "label": "Remise comtale"
      }
    ],
    "archives": [
      "man"
    ]
  }
];
