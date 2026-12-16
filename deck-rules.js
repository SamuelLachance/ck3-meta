export const rulesSlides = [
  {
    id: "sexe-orientation",
    kicker: "Éligibilité · Sexe, orientation et foi",
    title: "Qui peut faire quoi dans ta partie ?",
    subtitle: "Une synergie dépend du rôle visé, du personnage qui agit et, parfois, de la personne qu’il vise.",
    type: "cards",
    cards: [
      {
        label: "Sexe dans les règles du jeu",
        title: "Femme ou homme",
        body: "Vérifie les lois de succession pour l’héritage, la coutume martiale pour le commandement et les chevaliers, puis la doctrine et les conditions du poste pour le clergé.",
      },
      {
        label: "Orientation",
        title: "Attirance et complots",
        body: "Le jeu distingue hétérosexualité, homosexualité, bisexualité et asexualité. Les complots de séduction et de romance vérifient l’attirance des personnages et leurs exceptions. Le sexe et l’orientation sont deux paramètres du jeu.",
      },
      {
        label: "Mariage, foi et héritage",
        title: "Trois vérifications séparées",
        body: "Le mariage de même sexe dépend de la règle de partie et de l’acceptation religieuse. Pour un mariage dynastique, vérifie ensuite l’alliance promise, la maison des enfants et la succession.",
      },
    ],
    sources: [
      {path: "common/scripted_triggers/00_romance_and_seduction_triggers.txt", line: 59, label: "Orientations et attirance"},
      {path: "common/scripted_triggers/00_marriage_triggers.txt", line: 60, label: "Règle et foi pour le mariage"},
      {path: "common/culture/pillars/00_martial_custom.txt", line: 6, label: "Coutumes martiales"},
      {path: "common/scripted_triggers/00_war_and_peace_triggers.txt", line: 675, label: "Seuils des chevaliers"},
    ],
  },
  {
    id: "rangs-legitimite",
    kicker: "Éligibilité · Rangs et titres",
    title: "Planifie le prochain seuil",
    subtitle: "La même stratégie peut s’ouvrir à des dates différentes selon ton rang, ta réputation et le gouvernement.",
    type: "cards",
    cards: [
      {
        label: "Titre et gouvernement",
        title: "Du comté à l’empire",
        body: "Le rang détermine notamment quelles décisions apparaissent, le rang maximal de tes vassaux et certains bâtiments. Vérifie aussi le type de titre et le régime de son détenteur.",
      },
      {
        label: "Renommée et dévotion",
        title: "Les points et le niveau",
        body: "Une décision peut demander un montant à dépenser et un niveau accumulé. Former Man exige le rang maximal de renommée personnelle et un coût en prestige.",
      },
      {
        label: "Légitimité et distinctions",
        title: "Deux progressions distinctes",
        body: "La légitimité dépend notamment du rang et de l’ère. Les distinctions progressent avec leur propre gloire. Vérifie le niveau atteint et si le chevalier successeur maintiendra l’attribut.",
      },
    ],
    sources: [
      {path: "common/legitimacy/00_legitimacy.txt", line: 5, label: "Seuils de légitimité"},
      {path: "common/defines/00_defines.txt", line: 160, label: "Niveaux de prestige et de piété"},
      {path: "common/decisions/dlc_decisions/fp_1/00_fp1_major_decisions.txt", line: 93, label: "Décisions et prérequis de rang"},
      {path: "common/accolade_types/04_ep2_eminent_attributes.txt", line: 20, label: "Paliers de distinction"},
    ],
  },
  {
    id: "heritages",
    kicker: "Classement · Héritages dynastiques",
    title: "Achète un héritage pour plusieurs règnes",
    subtitle: "La renommée dynastique finance un bénéfice familial. Classe la branche d’après le nombre de personnages et de règnes qui en profiteront.",
    type: "tiers",
    tiers: [
      {rank: "S", label: "Effet utile dès le premier palier", entries: [
        {title: "Maison de guerriers", body: "Ajoute de l’efficacité aux chevaliers si tu joues déjà une stratégie à forte Prouesse."},
        {title: "Veines nobles", body: "Renforce une stratégie d’alliances et de mariages congénitaux sur plusieurs générations."},
      ]},
      {rank: "A", label: "Rentable pour une campagne dédiée", entries: [
        {title: "Art du massacre", body: "La quatrième étape de Pillage valorise les pertes définitives dans tes victoires. Le camp spécialisé dispose de ses propres gains."},
        {title: "Bureaucrates", body: "Dernier palier d’Érudition. La tâche de prospérité de l’intendant bénéficie d’un bonus sur sa contribution de base."},
      ]},
      {rank: "B", label: "À mesurer dans ton scénario", entries: [
        {title: "Branches de niche", body: "Garde celles dont la culture, le régime, les DLC et les actions de ta famille permettent de déclencher régulièrement les effets."},
      ]},
    ],
    sources: [
      {path: "common/dynasty_perks/00_dynasty_perks.txt", line: 3, label: "Veines nobles"},
      {path: "common/dynasty_perks/00_dynasty_perks.txt", line: 74, label: "Maison de guerriers"},
      {path: "common/dynasty_perks/01_fp1_dynasty_perks.txt", line: 161, label: "Art du massacre"},
      {path: "common/dynasty_perks/00_dynasty_perks.txt", line: 368, label: "Bureaucrates"},
    ],
  },
];
