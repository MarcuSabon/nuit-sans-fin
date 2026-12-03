// Réussites réelles sourcées et souvenirs fictifs du musée (2006–2046).
export const CATEGORIES = {
  communication: { nom: 'Communication', symbole: '📜' },
  transport: { nom: 'Transport', symbole: '🧭' },
  sante: { nom: 'Santé', symbole: '🩺' },
  energie: { nom: 'Énergie', symbole: '⚡' },
  informatique: { nom: 'Informatique', symbole: '💾' },
  sciences: { nom: 'Sciences', symbole: '🔭' },
  image: { nom: 'Image et son', symbole: '🎞️' },
}

export const INVENTIONS = [
  {
    id: 'cellules-reprogrammees',
    nom: 'Les cellules reprogrammées',
    annee: 2006,
    inventeur: 'Shinya Yamanaka et son équipe',
    lieu: 'Japon',
    categorie: 'sante',
    resume:
      'Des cellules adultes de souris retrouvent un état de cellule souche : une nouvelle manière d’étudier le vivant.',
    source: 'https://www.nobelprize.org/prizes/medicine/2012/advanced-information/',
    aVerifier: false,
  },
  {
    id: 'crispr',
    nom: 'Les ciseaux génétiques CRISPR-Cas9',
    annee: 2012,
    inventeur: 'Emmanuelle Charpentier et Jennifer Doudna',
    lieu: 'Collaboration internationale',
    categorie: 'sante',
    resume:
      'Un outil programmable permet de couper l’ADN à un endroit choisi et ouvre de nouvelles voies de recherche.',
    source: 'https://www.nobelprize.org/uploads/2020/10/press-chemistryprize2020.pdf',
    aVerifier: false,
  },
  {
    id: 'philae',
    nom: 'Philae se pose sur une comète',
    annee: 2014,
    inventeur: 'Les équipes de la mission Rosetta',
    lieu: 'Comète 67P, mission européenne',
    categorie: 'sciences',
    resume: 'Un petit laboratoire atteint la surface d’une comète pour l’examiner de près.',
    source:
      'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Touchdown!_Rosetta_s_Philae_probe_lands_on_comet',
    aVerifier: false,
  },
  {
    id: 'image-trou-noir',
    nom: 'La première image de l’ombre d’un trou noir',
    annee: 2019,
    inventeur: 'La collaboration Event Horizon Telescope',
    lieu: 'Un réseau de télescopes sur Terre',
    categorie: 'image',
    resume:
      'Des observatoires unissent leurs mesures pour révéler un anneau lumineux autour du trou noir de la galaxie M87.',
    source: 'https://www.eso.org/public/images/eso1907a/',
    aVerifier: false,
  },
  {
    id: 'images-webb',
    nom: 'Les premières images scientifiques de Webb',
    annee: 2022,
    inventeur: 'Les équipes NASA, ESA et ASC',
    lieu: 'Observatoire spatial James-Webb',
    categorie: 'sciences',
    resume:
      'Une première série d’images et de spectres dévoile des détails de galaxies, de nébuleuses et d’une exoplanète.',
    source:
      'https://www.nasa.gov/news-release/nasa-reveals-webb-telescopes-first-images-of-unseen-universe/',
    aVerifier: false,
  },
  {
    id: 'bibliotheque-vivante',
    nom: 'La bibliothèque des savoir-faire partagés',
    annee: 2027,
    inventeur: 'Un collectif de bibliothécaires et d’artisans imaginé par l’équipe',
    lieu: 'Lille, dans notre récit',
    categorie: 'communication',
    resume:
      'Dans ce futur imaginé, chaque quartier conserve des gestes de réparation et les transmet sous des formes accessibles.',
    source: null,
    fiction: true,
  },
  {
    id: 'balises-traduction',
    nom: 'Les balises qui relient les langues',
    annee: 2030,
    inventeur: 'Une coopérative de linguistes imaginée par l’équipe',
    lieu: 'Dakar, dans notre récit',
    categorie: 'communication',
    resume:
      'Dans notre récit, de petites bornes hors ligne rendent les récits du quartier disponibles en texte, en signes et en plusieurs langues.',
    source: null,
    fiction: true,
  },
  {
    id: 'atelier-protheses',
    nom: 'L’atelier des prothèses qui grandissent',
    annee: 2031,
    inventeur: 'Des patients et des artisans imaginés par l’équipe',
    lieu: 'Lyon, dans notre récit',
    categorie: 'sante',
    resume:
      'Nous imaginons des pièces modulaires que l’on ajuste et répare ensemble, pour accompagner la croissance plutôt que tout remplacer.',
    source: null,
    fiction: true,
  },
  {
    id: 'batterie-villages',
    nom: 'La batterie partagée des villages',
    annee: 2033,
    inventeur: 'Une alliance de villages imaginée par l’équipe',
    lieu: 'Les Cévennes, dans notre récit',
    categorie: 'energie',
    resume:
      'Dans ce souvenir inventé, des batteries réparables mettent en commun le surplus solaire et expliquent leur fonctionnement à tous.',
    source: null,
    fiction: true,
  },
  {
    id: 'tram-reparable',
    nom: 'Le tram démontable et réparable',
    annee: 2036,
    inventeur: 'Des mécaniciens et des usagers imaginés par l’équipe',
    lieu: 'Nantes, dans notre récit',
    categorie: 'transport',
    resume:
      'Notre futur imagine un tram aux modules faciles à réparer, dont les plans sont ouverts et les accès conçus avec ses voyageurs.',
    source: null,
    fiction: true,
  },
  {
    id: 'beton-respirant',
    nom: 'Le béton qui respire',
    annee: 2038,
    inventeur: 'Un collectif de maçons et de biologistes imaginé par l’équipe',
    lieu: 'Marseille, dans notre récit',
    categorie: 'energie',
    resume:
      'Nous imaginons des murs qui régulent l’humidité et portent des jardins, avec un carnet de réparation transmis aux habitants.',
    source: null,
    fiction: true,
  },
  {
    id: 'cinema-tactile',
    nom: 'Le cinéma des paysages tactiles',
    annee: 2042,
    inventeur: 'Des artistes et des spectateurs imaginés par l’équipe',
    lieu: 'Montréal, dans notre récit',
    categorie: 'image',
    resume:
      'Dans ce futur fictif, les films se découvrent aussi par des surfaces tactiles et des descriptions, sans imposer une façon unique de les ressentir.',
    source: null,
    fiction: true,
  },
  {
    id: 'atlas-partage',
    nom: 'L’atlas des réussites à construire',
    annee: 2046,
    inventeur: 'Des collectifs citoyens imaginés par l’équipe',
    lieu: 'Un réseau de musées, dans notre récit',
    categorie: 'informatique',
    resume:
      'Nous imaginons un atlas hors ligne qui relie les petites inventions locales et permet à chacun de proposer la prochaine.',
    source: null,
    fiction: true,
  },
  {
    id: 'ligo',
    nom: 'Première détection des ondes gravitationnelles',
    annee: 2015,
    inventeur: 'Collaboration LIGO',
    lieu: 'États-Unis',
    categorie: 'sciences',
    resume:
      'Les détecteurs LIGO mesurent les vibrations de l’espace-temps produites par la fusion de deux trous noirs.',
    source: 'https://www.ligo.caltech.edu/page/timeline',
  },
  {
    id: 'webb',
    nom: 'Premières images du télescope James Webb',
    annee: 2022,
    inventeur: 'NASA, ESA et Agence spatiale canadienne',
    lieu: 'Espace',
    categorie: 'sciences',
    resume:
      'Le télescope dévoile en infrarouge des galaxies lointaines et des régions de formation d’étoiles.',
    source: 'https://science.nasa.gov/mission/webb/webbs-first-images/',
  },
  {
    id: 'atlas-2046',
    nom: 'Atlas des réparations (fiction)',
    annee: 2046,
    inventeur: 'Collectifs de réparateurs',
    lieu: 'Monde',
    categorie: 'informatique',
    resume:
      'Dans ce souvenir fictif de 2046, un atlas public rassemble des guides pour réparer les objets du quotidien.',
    source: null,
    fiction: true,
  },
]

const PAR_ID = new Map(INVENTIONS.map((inv) => [inv.id, inv]))
export const getInvention = (id) => PAR_ID.get(id) ?? null

export function formaterAnnee(annee, environ = false) {
  const texte = annee < 0 ? `${-annee} av. J.-C.` : `${annee}`
  return environ ? `vers ${texte}` : texte
}
