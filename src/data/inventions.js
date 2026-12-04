// Catalogue du musée (2006–2046). Schéma et règles : AGENTS.md §8.
// Réussites réelles sourcées (2006–2026) et souvenirs du futur imaginés (2027–2046, fiction).
// `en` : traduction anglaise. `vedette` : exposée dans le wagon-musée de la navette (les plus
// importantes) ; les machines du casino piochent dans tout le catalogue.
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
    en: {
      nom: 'Reprogrammed cells',
      inventeur: 'Shinya Yamanaka and his team',
      lieu: 'Japan',
      resume: 'Adult mouse cells return to a stem-cell state: a new way to study living things.',
    },
    vedette: true,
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
    en: {
      nom: 'CRISPR-Cas9 genetic scissors',
      inventeur: 'Emmanuelle Charpentier and Jennifer Doudna',
      lieu: 'International collaboration',
      resume: 'A programmable tool cuts DNA at a chosen place and opens new paths for research.',
    },
    vedette: true,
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
    en: {
      nom: 'Philae lands on a comet',
      inventeur: 'The Rosetta mission teams',
      lieu: 'Comet 67P, European mission',
      resume: 'A small laboratory reaches the surface of a comet to examine it up close.',
    },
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
    en: {
      nom: 'The first image of a black hole’s shadow',
      inventeur: 'The Event Horizon Telescope collaboration',
      lieu: 'A network of telescopes on Earth',
      resume:
        'Observatories combine their measurements to reveal a bright ring around the black hole of the galaxy M87.',
    },
    vedette: true,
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
    en: {
      nom: 'Webb’s first science images',
      inventeur: 'NASA, ESA and CSA teams',
      lieu: 'James Webb Space Telescope',
      resume:
        'A first set of images and spectra reveals details of galaxies, nebulae and an exoplanet.',
    },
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
    en: {
      nom: 'The library of shared know-how',
      inventeur: 'A collective of librarians and craftspeople imagined by the team',
      lieu: 'Lille, in our story',
      resume:
        'In this imagined future, every neighbourhood keeps repair skills and passes them on in accessible forms.',
    },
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
    en: {
      nom: 'The beacons that link languages',
      inventeur: 'A cooperative of linguists imagined by the team',
      lieu: 'Dakar, in our story',
      resume:
        'In our story, small offline beacons make neighbourhood stories available in text, sign language and several languages.',
    },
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
    en: {
      nom: 'The workshop of growing prostheses',
      inventeur: 'Patients and craftspeople imagined by the team',
      lieu: 'Lyon, in our story',
      resume:
        'We imagine modular parts that people adjust and repair together, to keep up with growth instead of replacing everything.',
    },
    vedette: true,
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
    en: {
      nom: 'The villages’ shared battery',
      inventeur: 'An alliance of villages imagined by the team',
      lieu: 'The Cévennes, in our story',
      resume:
        'In this invented memory, repairable batteries pool surplus solar power and explain how they work to everyone.',
    },
    vedette: true,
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
    en: {
      nom: 'The tram you can take apart and repair',
      inventeur: 'Mechanics and riders imagined by the team',
      lieu: 'Nantes, in our story',
      resume:
        'Our future imagines a tram with easy-to-repair modules, open plans and access designed with its passengers.',
    },
    vedette: true,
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
    en: {
      nom: 'The concrete that breathes',
      inventeur: 'A collective of masons and biologists imagined by the team',
      lieu: 'Marseille, in our story',
      resume:
        'We imagine walls that regulate humidity and carry gardens, with a repair notebook handed down to residents.',
    },
    vedette: true,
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
    en: {
      nom: 'The cinema of tactile landscapes',
      inventeur: 'Artists and audiences imagined by the team',
      lieu: 'Montreal, in our story',
      resume:
        'In this fictional future, films are also discovered through tactile surfaces and descriptions, with no single way to feel them.',
    },
    vedette: true,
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
    en: {
      nom: 'The atlas of achievements to build',
      inventeur: 'Citizen collectives imagined by the team',
      lieu: 'A network of museums, in our story',
      resume:
        'We imagine an offline atlas linking small local inventions, where anyone can propose the next one.',
    },
    vedette: true,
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
    en: {
      nom: 'First detection of gravitational waves',
      inventeur: 'LIGO collaboration',
      lieu: 'United States',
      resume:
        'The LIGO detectors measure ripples in space-time produced by two black holes merging.',
    },
    vedette: true,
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
    en: {
      nom: 'First images from the James Webb telescope',
      inventeur: 'NASA, ESA and the Canadian Space Agency',
      lieu: 'Space',
      resume: 'The telescope reveals distant galaxies and star-forming regions in infrared.',
    },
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
    en: {
      nom: 'Atlas of repairs (fiction)',
      inventeur: 'Repair collectives',
      lieu: 'World',
      resume:
        'In this fictional memory of 2046, a public atlas gathers guides for repairing everyday objects.',
    },
  },
  {
    id: 'smartphone-tactile',
    nom: 'Le smartphone tactile grand public',
    annee: 2007,
    inventeur: 'Apple (présenté par Steve Jobs)',
    lieu: 'San Francisco (États-Unis)',
    categorie: 'communication',
    resume:
      'Un téléphone sans clavier, piloté du bout des doigts : Internet, cartes et photos tiennent dans la poche.',
    source: 'https://fr.wikipedia.org/wiki/IPhone',
    aVerifier: false,
    en: {
      nom: 'The mass-market touchscreen smartphone',
      inventeur: 'Apple (presented by Steve Jobs)',
      lieu: 'San Francisco (United States)',
      resume:
        'A phone with no keyboard, driven by fingertips: the Internet, maps and photos fit in a pocket.',
    },
    vedette: true,
  },
  {
    id: 'lhc',
    nom: 'Le Grand collisionneur de hadrons',
    annee: 2008,
    inventeur: 'Le CERN et des milliers de chercheurs',
    lieu: 'Frontière franco-suisse, près de Genève',
    categorie: 'sciences',
    resume:
      'Un anneau de 27 km fait se heurter des particules presque à la vitesse de la lumière pour sonder la matière.',
    source: 'https://fr.wikipedia.org/wiki/Grand_collisionneur_de_hadrons',
    aVerifier: false,
    en: {
      nom: 'The Large Hadron Collider',
      inventeur: 'CERN and thousands of researchers',
      lieu: 'French-Swiss border, near Geneva',
      resume:
        'A 27 km ring smashes particles together at nearly the speed of light to probe matter.',
    },
  },
  {
    id: 'kepler',
    nom: 'Le télescope chasseur de planètes Kepler',
    annee: 2009,
    inventeur: 'La NASA',
    lieu: 'En orbite autour du Soleil',
    categorie: 'sciences',
    resume:
      'En guettant de minuscules baisses de lumière des étoiles, il révèle des milliers de planètes hors du Système solaire.',
    source: 'https://fr.wikipedia.org/wiki/Kepler_(t%C3%A9lescope_spatial)',
    aVerifier: false,
    en: {
      nom: 'The Kepler planet-hunting telescope',
      inventeur: 'NASA',
      lieu: 'In orbit around the Sun',
      resume:
        'By watching for tiny dips in starlight, it reveals thousands of planets beyond the Solar System.',
    },
  },
  {
    id: 'watson',
    nom: 'Watson, l’IA qui répond aux questions',
    annee: 2011,
    inventeur: 'IBM',
    lieu: 'États-Unis',
    categorie: 'informatique',
    resume:
      'Un programme comprend des questions posées en langage courant et bat des champions du jeu télévisé Jeopardy!.',
    source: 'https://fr.wikipedia.org/wiki/Watson_(intelligence_artificielle)',
    aVerifier: false,
    en: {
      nom: 'Watson, the AI that answers questions',
      inventeur: 'IBM',
      lieu: 'United States',
      resume:
        'A program understands questions asked in everyday language and beats champions of the TV quiz Jeopardy!.',
    },
  },
  {
    id: 'boson-higgs',
    nom: 'La découverte du boson de Higgs',
    annee: 2012,
    inventeur: 'Les expériences ATLAS et CMS du CERN',
    lieu: 'Genève (Suisse)',
    categorie: 'sciences',
    resume:
      'La particule prédite en 1964 est enfin observée : elle explique pourquoi certaines particules ont une masse.',
    source: 'https://fr.wikipedia.org/wiki/Boson_de_Higgs',
    aVerifier: false,
    en: {
      nom: 'The discovery of the Higgs boson',
      inventeur: 'CERN’s ATLAS and CMS experiments',
      lieu: 'Geneva (Switzerland)',
      resume:
        'The particle predicted in 1964 is finally observed: it explains why some particles have mass.',
    },
  },
  {
    id: 'curiosity',
    nom: 'Le rover Curiosity se pose sur Mars',
    annee: 2012,
    inventeur: 'La NASA',
    lieu: 'Cratère Gale, Mars',
    categorie: 'transport',
    resume:
      'Un laboratoire roulant de la taille d’une voiture explore Mars et y trouve les traces d’anciens lacs.',
    source: 'https://fr.wikipedia.org/wiki/Curiosity_(rover)',
    aVerifier: false,
    en: {
      nom: 'The Curiosity rover lands on Mars',
      inventeur: 'NASA',
      lieu: 'Gale crater, Mars',
      resume: 'A car-sized rolling laboratory explores Mars and finds traces of ancient lakes.',
    },
  },
  {
    id: 'fusee-reutilisable',
    nom: 'La fusée qui revient se poser',
    annee: 2015,
    inventeur: 'SpaceX',
    lieu: 'Cap Canaveral (États-Unis)',
    categorie: 'transport',
    resume:
      'Le premier étage d’une fusée Falcon 9 revient atterrir à la verticale après un vol orbital : il pourra resservir.',
    source: 'https://fr.wikipedia.org/wiki/Falcon_9',
    aVerifier: false,
    en: {
      nom: 'The rocket that comes back to land',
      inventeur: 'SpaceX',
      lieu: 'Cape Canaveral (United States)',
      resume:
        'The first stage of a Falcon 9 rocket lands upright after an orbital flight: it can fly again.',
    },
  },
  {
    id: 'alphago',
    nom: 'AlphaGo bat un champion de go',
    annee: 2016,
    inventeur: 'DeepMind',
    lieu: 'Séoul (Corée du Sud)',
    categorie: 'informatique',
    resume:
      'Un programme qui apprend en jouant bat Lee Sedol, l’un des meilleurs joueurs de go du monde.',
    source: 'https://fr.wikipedia.org/wiki/AlphaGo',
    aVerifier: false,
    en: {
      nom: 'AlphaGo beats a go champion',
      inventeur: 'DeepMind',
      lieu: 'Seoul (South Korea)',
      resume:
        'A program that learns by playing beats Lee Sedol, one of the best go players in the world.',
    },
  },
  {
    id: 'sonde-parker',
    nom: 'La sonde qui frôle le Soleil',
    annee: 2018,
    inventeur: 'La NASA',
    lieu: 'Cap Canaveral (États-Unis)',
    categorie: 'sciences',
    resume:
      'La sonde Parker plonge dans la couronne du Soleil pour comprendre pourquoi elle est si chaude.',
    source: 'https://fr.wikipedia.org/wiki/Parker_Solar_Probe',
    aVerifier: false,
    en: {
      nom: 'The probe that skims the Sun',
      inventeur: 'NASA',
      lieu: 'Cape Canaveral (United States)',
      resume: 'The Parker probe dives into the Sun’s corona to understand why it is so hot.',
    },
  },
  {
    id: 'vaccin-arn',
    nom: 'Les vaccins à ARN messager',
    annee: 2020,
    inventeur: 'Katalin Karikó, Drew Weissman et les équipes de BioNTech et Moderna',
    lieu: 'Allemagne et États-Unis',
    categorie: 'sante',
    resume:
      'Le vaccin donne aux cellules la recette d’une protéine du virus : le corps apprend à se défendre, en un temps record.',
    source: 'https://fr.wikipedia.org/wiki/Vaccin_%C3%A0_ARN',
    aVerifier: false,
    en: {
      nom: 'Messenger RNA vaccines',
      inventeur: 'Katalin Karikó, Drew Weissman and the BioNTech and Moderna teams',
      lieu: 'Germany and the United States',
      resume:
        'The vaccine gives cells the recipe for a virus protein: the body learns to defend itself, in record time.',
    },
    vedette: true,
  },
  {
    id: 'alphafold',
    nom: 'AlphaFold prédit la forme des protéines',
    annee: 2020,
    inventeur: 'Google DeepMind',
    lieu: 'Londres (Royaume-Uni)',
    categorie: 'sante',
    resume:
      'À partir de la seule recette d’une protéine, une IA devine sa forme en 3D : un casse-tête vieux de cinquante ans.',
    source: 'https://fr.wikipedia.org/wiki/AlphaFold',
    aVerifier: false,
    en: {
      nom: 'AlphaFold predicts protein shapes',
      inventeur: 'Google DeepMind',
      lieu: 'London (United Kingdom)',
      resume: 'From a protein’s recipe alone, an AI guesses its 3D shape: a fifty-year-old puzzle.',
    },
  },
  {
    id: 'ingenuity',
    nom: 'Ingenuity, premier vol sur une autre planète',
    annee: 2021,
    inventeur: 'La NASA',
    lieu: 'Cratère Jezero, Mars',
    categorie: 'transport',
    resume:
      'Un hélicoptère de moins de 2 kg décolle dans l’air très léger de Mars : le premier vol motorisé hors de la Terre.',
    source: 'https://fr.wikipedia.org/wiki/Ingenuity_(h%C3%A9licopt%C3%A8re)',
    aVerifier: false,
    en: {
      nom: 'Ingenuity, first flight on another planet',
      inventeur: 'NASA',
      lieu: 'Jezero crater, Mars',
      resume:
        'A helicopter weighing under 2 kg takes off in Mars’s very thin air: the first powered flight beyond Earth.',
    },
  },
  {
    id: 'fusion-nif',
    nom: 'L’allumage de la fusion nucléaire',
    annee: 2022,
    inventeur: 'Le laboratoire Lawrence Livermore',
    lieu: 'Livermore (États-Unis)',
    categorie: 'energie',
    resume:
      'Des lasers géants obtiennent pour la première fois plus d’énergie de la fusion qu’ils n’en apportent à la cible.',
    source: 'https://fr.wikipedia.org/wiki/National_Ignition_Facility',
    aVerifier: false,
    en: {
      nom: 'Nuclear fusion ignition',
      inventeur: 'Lawrence Livermore laboratory',
      lieu: 'Livermore (United States)',
      resume:
        'Giant lasers get, for the first time, more energy from fusion than they deliver to the target.',
    },
  },
  {
    id: 'chatgpt',
    nom: 'ChatGPT, l’IA qui converse',
    annee: 2022,
    inventeur: 'OpenAI',
    lieu: 'San Francisco (États-Unis)',
    categorie: 'informatique',
    resume:
      'Un agent conversationnel ouvert à tous écrit, résume et explique en langage courant : l’IA entre dans le quotidien.',
    source: 'https://fr.wikipedia.org/wiki/ChatGPT',
    aVerifier: false,
    en: {
      nom: 'ChatGPT, the AI that converses',
      inventeur: 'OpenAI',
      lieu: 'San Francisco (United States)',
      resume:
        'A chatbot open to everyone writes, summarises and explains in everyday language: AI enters daily life.',
    },
    vedette: true,
  },
  {
    id: 'plastique-champignons',
    nom: 'Les champignons qui mangent le plastique',
    annee: 2028,
    inventeur: 'Des mycologues et des lycéens imaginés par l’équipe',
    lieu: 'Grenoble, dans notre récit',
    categorie: 'sciences',
    resume:
      'Dans ce futur rêvé, des champignons cultivés en bacs transforment les déchets plastiques en compost sans danger.',
    source: null,
    fiction: true,
    en: {
      nom: 'The mushrooms that eat plastic',
      inventeur: 'Mycologists and high-school students imagined by the team',
      lieu: 'Grenoble, in our story',
      resume:
        'In this dreamed future, mushrooms grown in tanks turn plastic waste into safe compost.',
    },
  },
  {
    id: 'lunettes-sous-titres',
    nom: 'Les lunettes qui sous-titrent le monde',
    annee: 2029,
    inventeur: 'Des personnes sourdes et des ingénieurs imaginés par l’équipe',
    lieu: 'Toulouse, dans notre récit',
    categorie: 'communication',
    resume:
      'Nous imaginons des lunettes hors ligne qui affichent en direct les paroles et les sons autour de soi, dans sa langue.',
    source: null,
    fiction: true,
    en: {
      nom: 'The glasses that subtitle the world',
      inventeur: 'Deaf people and engineers imagined by the team',
      lieu: 'Toulouse, in our story',
      resume:
        'We imagine offline glasses that show the words and sounds around you live, in your own language.',
    },
    vedette: true,
  },
  {
    id: 'vaccin-grippe-universel',
    nom: 'Le vaccin universel contre la grippe',
    annee: 2032,
    inventeur: 'Un consortium d’hôpitaux publics imaginé par l’équipe',
    lieu: 'Genève, dans notre récit',
    categorie: 'sante',
    resume:
      'Dans notre récit, une seule piqûre protège pour des années contre toutes les grippes, quelle que soit la souche.',
    source: null,
    fiction: true,
    en: {
      nom: 'The universal flu vaccine',
      inventeur: 'A consortium of public hospitals imagined by the team',
      lieu: 'Geneva, in our story',
      resume:
        'In our story, a single shot protects for years against every flu, whatever the strain.',
    },
  },
  {
    id: 'cargo-voile',
    nom: 'Le cargo à voiles rigides',
    annee: 2034,
    inventeur: 'Des chantiers navals et des marins imaginés par l’équipe',
    lieu: 'Saint-Nazaire, dans notre récit',
    categorie: 'transport',
    resume:
      'Nous imaginons des cargos poussés par le vent qui traversent l’Atlantique en ne brûlant presque plus de carburant.',
    source: null,
    fiction: true,
    en: {
      nom: 'The rigid-sail cargo ship',
      inventeur: 'Shipyards and sailors imagined by the team',
      lieu: 'Saint-Nazaire, in our story',
      resume:
        'We imagine wind-driven cargo ships crossing the Atlantic while burning almost no fuel.',
    },
  },
  {
    id: 'photos-racontees',
    nom: 'Les photos qui se racontent',
    annee: 2035,
    inventeur: 'Des photographes aveugles et des développeurs imaginés par l’équipe',
    lieu: 'Bruxelles, dans notre récit',
    categorie: 'image',
    resume:
      'Dans ce futur imaginé, chaque image publiée est accompagnée d’une description fidèle, lue ou touchée par qui le souhaite.',
    source: null,
    fiction: true,
    en: {
      nom: 'The photos that tell themselves',
      inventeur: 'Blind photographers and developers imagined by the team',
      lieu: 'Brussels, in our story',
      resume:
        'In this imagined future, every published image comes with a faithful description, read or felt by anyone who wants it.',
    },
  },
  {
    id: 'puce-sobre',
    nom: 'La puce qui calcule avec la lumière',
    annee: 2037,
    inventeur: 'Un laboratoire public imaginé par l’équipe',
    lieu: 'Saclay, dans notre récit',
    categorie: 'informatique',
    resume:
      'Nous imaginons des ordinateurs qui calculent avec des photons et consomment cent fois moins d’électricité.',
    source: null,
    fiction: true,
    en: {
      nom: 'The chip that computes with light',
      inventeur: 'A public laboratory imagined by the team',
      lieu: 'Saclay, in our story',
      resume:
        'We imagine computers that calculate with photons and use a hundred times less electricity.',
    },
  },
  {
    id: 'desert-vert',
    nom: 'Le désert qui reverdit',
    annee: 2039,
    inventeur: 'Des agronomes et des villages imaginés par l’équipe',
    lieu: 'Sahel, dans notre récit',
    categorie: 'energie',
    resume:
      'Dans notre récit, de l’eau de mer dessalée au soleil et des arbres plantés ensemble font reculer le désert.',
    source: null,
    fiction: true,
    en: {
      nom: 'The desert that turns green again',
      inventeur: 'Agronomists and villages imagined by the team',
      lieu: 'The Sahel, in our story',
      resume:
        'In our story, seawater desalinated by the sun and trees planted together push the desert back.',
    },
  },
  {
    id: 'langues-vivantes',
    nom: 'Le conservatoire des langues menacées',
    annee: 2040,
    inventeur: 'Des locuteurs et des linguistes imaginés par l’équipe',
    lieu: 'Nouméa, dans notre récit',
    categorie: 'communication',
    resume:
      'Nous imaginons un réseau où les anciens enregistrent leurs langues et où les enfants les apprennent en jouant.',
    source: null,
    fiction: true,
    en: {
      nom: 'The conservatory of endangered languages',
      inventeur: 'Speakers and linguists imagined by the team',
      lieu: 'Nouméa, in our story',
      resume:
        'We imagine a network where elders record their languages and children learn them through play.',
    },
  },
  {
    id: 'coeur-imprime',
    nom: 'Le cœur imprimé avec ses propres cellules',
    annee: 2043,
    inventeur: 'Des chirurgiens et des biologistes imaginés par l’équipe',
    lieu: 'Strasbourg, dans notre récit',
    categorie: 'sante',
    resume:
      'Dans ce futur rêvé, un cœur imprimé à partir des cellules du patient est greffé sans risque de rejet.',
    source: null,
    fiction: true,
    en: {
      nom: 'The heart printed from your own cells',
      inventeur: 'Surgeons and biologists imagined by the team',
      lieu: 'Strasbourg, in our story',
      resume:
        'In this dreamed future, a heart printed from the patient’s own cells is transplanted with no risk of rejection.',
    },
  },
  {
    id: 'telescope-lune',
    nom: 'Le télescope de la face cachée de la Lune',
    annee: 2044,
    inventeur: 'Une coopération internationale imaginée par l’équipe',
    lieu: 'Face cachée de la Lune, dans notre récit',
    categorie: 'sciences',
    resume:
      'Nous imaginons une antenne géante installée à l’abri des bruits de la Terre pour écouter l’aube de l’Univers.',
    source: null,
    fiction: true,
    en: {
      nom: 'The telescope on the far side of the Moon',
      inventeur: 'An international cooperation imagined by the team',
      lieu: 'Far side of the Moon, in our story',
      resume:
        'We imagine a giant antenna set up away from Earth’s noise to listen to the dawn of the Universe.',
    },
  },
  {
    id: 'ecole-partout',
    nom: 'L’école qui tient dans un cartable solaire',
    annee: 2045,
    inventeur: 'Des enseignants et des élèves imaginés par l’équipe',
    lieu: 'Ouagadougou, dans notre récit',
    categorie: 'informatique',
    resume:
      'Dans notre récit, un cartable solaire hors ligne contient cours, livres et exercices adaptés au rythme de chaque élève.',
    source: null,
    fiction: true,
    en: {
      nom: 'The school that fits in a solar schoolbag',
      inventeur: 'Teachers and pupils imagined by the team',
      lieu: 'Ouagadougou, in our story',
      resume:
        'In our story, an offline solar schoolbag holds lessons, books and exercises suited to each pupil’s pace.',
    },
  },
]

const PAR_ID = new Map(INVENTIONS.map((inv) => [inv.id, inv]))
export const getInvention = (id) => PAR_ID.get(id) ?? null

export function formaterAnnee(annee, environ = false) {
  const texte = annee < 0 ? `${-annee} av. J.-C.` : `${annee}`
  return environ ? `vers ${texte}` : texte
}
