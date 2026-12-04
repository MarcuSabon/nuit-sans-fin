// Traductions anglaises des contenus (machines, inventions, catégories), indexées par id.
// Rangées à part car le catalogue src/data/inventions.js est provisoire : une invention sans
// traduction s'affiche en français (avec lang="fr"). Une invention ou une machine peut aussi
// porter directement un champ optionnel `en: { nom, resume, … }`, prioritaire sur ce fichier.

export const MACHINES_EN = {
  jackpot: {
    nom: 'The Jackpot of Eras',
    accroche:
      'Pull the lever: three inventions appear. Guess which one is the oldest to win tokens.',
    mecanique: 'Slot machine',
    probabilites:
      'calculated live under the reels, based on your progress. No real money: tokens are earned by learning.',
  },
  roulette: {
    nom: 'The Roulette of Time',
    accroche:
      'The ball stops on an invention: bet on its era. Luck picks the invention, your knowledge places the chip.',
    mecanique: 'Roulette',
    probabilites:
      'guessing, 1 chance in the number of eras on the table (4 today, shown above the wheel) to find the right era (+3 tokens for 1 bet); each era holds roughly as many inventions. No real money.',
  },
  cartes: {
    nom: 'Earlier or later?',
    accroche:
      'An invention card is turned over: is the next one older or more recent? Put the deal back in time order.',
    mecanique: 'Card game',
    probabilites:
      'guessing, about 1 chance in 2 per card; the exact count of older and more recent cards left in the deck is shown before each choice. No real money: tokens are earned by learning.',
  },
  roue: {
    nom: 'The Wheel of Fortune',
    accroche:
      'The wheel picks a museum theme for you, adapted to what you already like, and opens a guided tour of 3 memories.',
    mecanique: 'Wheel of fortune',
    probabilites:
      'the share of each theme, as a percentage, is shown next to the wheel; it grows with your successes. Spinning is free.',
  },
}

export const CATEGORIES_EN = {
  communication: 'Communication',
  transport: 'Transport',
  sante: 'Health',
  energie: 'Energy',
  informatique: 'Computing',
  sciences: 'Science',
  image: 'Image and sound',
}

export const INVENTIONS_EN = {
  roue: {
    nom: 'The wheel',
    inventeur: 'Unknown',
    lieu: 'Mesopotamia',
    resume: 'Fitted to carts, it makes it possible to carry heavy loads over land.',
  },
  cuneiforme: {
    nom: 'Cuneiform writing',
    inventeur: 'Unknown',
    lieu: 'Sumer (Mesopotamia)',
    resume: 'Wedge-shaped signs pressed into clay: one of the very first writing systems.',
  },
  papier: {
    nom: 'Paper',
    lieu: 'China',
    resume: 'This imperial court official perfected a way to make a light and cheap material.',
  },
  boussole: {
    nom: 'The compass',
    inventeur: 'Unknown (described by Shen Kuo)',
    lieu: 'China',
    resume: 'A magnetised needle always points the same way: it will guide sailors.',
  },
  imprimerie: {
    nom: 'Movable-type printing',
    lieu: 'Mainz',
    resume: 'Reusable metal letters make it possible to print books in large numbers.',
  },
  lunette: {
    nom: 'The telescope',
    lieu: 'Middelburg (Netherlands)',
    resume: 'Two lenses in a tube bring distant objects closer; Galileo will point it at the sky.',
  },
  pascaline: {
    nom: 'The Pascaline',
    resume: 'A geared machine that adds and subtracts: the ancestor of calculators.',
  },
  'horloge-balancier': {
    nom: 'The pendulum clock',
    lieu: 'The Hague',
    resume: 'The pendulum regulates the movement: clocks finally become accurate.',
  },
  'machine-vapeur': {
    nom: 'The steam engine',
    inventeur: 'Thomas Newcomen, then James Watt',
    lieu: 'England',
    resume:
      'Steam power drives pumps, then factories and trains: the Industrial Revolution begins.',
  },
  thermometre: {
    nom: 'The mercury thermometer',
    lieu: 'Dutch Republic (Netherlands)',
    resume: 'It measures temperature reliably and gives its name to a temperature scale.',
  },
  montgolfiere: {
    nom: 'The hot-air balloon',
    inventeur: 'Joseph and Étienne de Montgolfier',
    resume: 'A balloon filled with hot air: for the first time, humans rise into the sky.',
  },
  vaccin: {
    nom: 'The vaccine',
    lieu: 'England',
    resume: 'It protects against smallpox by giving a similar, mild disease: cowpox.',
  },
  pile: {
    nom: 'The electric battery',
    lieu: 'Italy',
    resume: 'A stack of metal discs produces, for the first time, a continuous electric current.',
  },
  stethoscope: {
    nom: 'The stethoscope',
    resume: 'A simple tube to listen to the heart and lungs: doctors learn to “auscultate”.',
  },
  photographie: {
    nom: 'Photography',
    resume: 'For the first time, light fixes a lasting image, after hours of exposure.',
  },
  braille: {
    nom: 'Braille',
    resume: 'Raised dots allow blind people to read and write.',
  },
  telephone: {
    nom: 'The telephone',
    lieu: 'Boston (United States)',
    resume: 'The human voice travels along an electric wire, miles away.',
  },
  phonographe: {
    nom: 'The phonograph',
    lieu: 'Menlo Park (United States)',
    resume: 'For the first time, a sound is recorded and played back.',
  },
  ampoule: {
    nom: 'The incandescent light bulb',
    inventeur: 'Thomas Edison (and Joseph Swan)',
    lieu: 'Menlo Park (United States)',
    resume: 'A filament heated by electricity lights homes and streets for hours.',
  },
  cinematographe: {
    nom: 'The cinematograph',
    inventeur: 'Auguste and Louis Lumière',
    resume: 'It films and projects moving pictures for an audience: cinema is born.',
  },
  avion: {
    nom: 'The aeroplane',
    inventeur: 'Wilbur and Orville Wright',
    lieu: 'Kitty Hawk (United States)',
    resume: 'The first powered, controlled flight: twelve seconds that open the sky to travellers.',
  },
  penicilline: {
    nom: 'Penicillin',
    lieu: 'London',
    resume: 'A mould that kills bacteria: the first antibiotic will save millions of lives.',
  },
  transistor: {
    nom: 'The transistor',
    inventeur: 'John Bardeen, Walter Brattain and William Shockley',
    lieu: 'Bell Labs (United States)',
    resume: 'This tiny electronic switch is the building block of every computer.',
  },
  'carte-puce': {
    nom: 'The smart card',
    resume: 'An electronic chip on a card: it will be used in bank cards and French health cards.',
  },
  web: {
    nom: 'The World Wide Web',
    lieu: 'CERN (Geneva)',
    resume: 'Pages joined by links and readable anywhere: the Web opens the Internet to everyone.',
  },
  'cellules-reprogrammees': {
    nom: 'Reprogrammed stem cells',
    inventeur: 'Shinya Yamanaka and his team',
    lieu: 'Japan',
    resume:
      'Adult mouse cells return to a stem-cell state, opening a new way to study living organisms.',
  },
  crispr: {
    nom: 'CRISPR-Cas9 genetic scissors',
    inventeur: 'Emmanuelle Charpentier and Jennifer Doudna',
    lieu: 'International collaboration',
    resume:
      'A programmable tool cuts DNA at a chosen spot and opens new frontiers in medical research.',
  },
  philae: {
    nom: 'Philae lands on a comet',
    inventeur: 'The Rosetta mission teams',
    lieu: 'Comet 67P, European mission',
    resume: 'A small lander reaches the surface of a comet to examine it up close.',
  },
  ligo: {
    nom: 'First detection of gravitational waves',
    inventeur: 'LIGO and Virgo collaborations',
    lieu: 'United States and Europe',
    resume: 'Detectors measure tiny ripples in spacetime caused by two colliding black holes.',
  },
  'image-trou-noir': {
    nom: 'First image of a black hole shadow',
    inventeur: 'The Event Horizon Telescope collaboration',
    lieu: 'A global network of telescopes',
    resume:
      'Observatories combine their readings to reveal a glowing ring around the M87 black hole.',
  },
  'images-webb': {
    nom: 'First scientific images from Webb',
    inventeur: 'NASA, ESA and CSA teams',
    lieu: 'James Webb Space Telescope',
    resume:
      'A first set of images and spectra unveils details of galaxies, nebulae and an exoplanet.',
  },
  webb: {
    nom: 'First images from the James Webb telescope',
    inventeur: 'NASA, ESA and CSA',
    lieu: 'L2 point, 1.5 million km from Earth',
    resume:
      'An infrared space observatory reveals the first distant galaxies and exoplanet atmospheres.',
  },
  'bibliotheque-vivante': {
    nom: 'The library of shared know-how',
    inventeur: 'A collective of librarians and craftspeople imagined by the team',
    lieu: 'Lille, in our story',
    resume:
      'In this imagined future, every neighbourhood preserves repair skills and passes them on accessibly.',
  },
  'balises-traduction': {
    nom: 'Beacons that bridge languages',
    inventeur: 'A linguists’ cooperative imagined by the team',
    lieu: 'Dakar, in our story',
    resume:
      'In our story, small offline kiosks share local stories in text, sign language and multiple tongues.',
  },
  'atelier-protheses': {
    nom: 'The workshop of growing prosthetics',
    inventeur: 'Patients and makers imagined by the team',
    lieu: 'Lyon, in our story',
    resume:
      'We imagine modular parts adjusted and repaired together to grow with a child rather than replace everything.',
  },
  'batterie-villages': {
    nom: 'The shared village battery',
    inventeur: 'An alliance of villages imagined by the team',
    lieu: 'The Cévennes, in our story',
    resume:
      'In this invented memory, repairable batteries pool solar surplus and explain how they work to everyone.',
  },
  'tram-reparable': {
    nom: 'The modular, repairable tram',
    inventeur: 'A workshop of transport engineers imagined by the team',
    lieu: 'Nantes, in our story',
    resume:
      'We imagine a quiet tram built from standard parts designed to stay serviceable for decades.',
  },
  'beton-respirant': {
    nom: 'Breathable concrete',
    inventeur: 'A collective of masons and biologists imagined by the team',
    lieu: 'Marseille, in our story',
    resume: 'In this imagined future, porous, repairable walls cool down cities during heatwaves.',
  },
  'cinema-tactile': {
    nom: 'Tactile and audio-described cinema',
    inventeur: 'An association of sound designers and audiences imagined by the team',
    lieu: 'Montreal, in our story',
    resume:
      'In our story, gentle vibrations and live description let every viewer feel the rhythm of a film.',
  },
  'atlas-partage': {
    nom: 'The open-access climate atlas',
    inventeur: 'An international network of citizen observatories imagined by the team',
    lieu: 'Online and in public libraries, in our story',
    resume:
      'In this invented memory, open maps gather water and soil observations readable without specialist tools.',
  },
  'atlas-2046': {
    nom: 'The living climate atlas',
    inventeur: 'A citizen collective imagined by the team',
    lieu: 'Everywhere, in our story',
    resume:
      'An open, shared memory of local climate actions carried out across twenty years of cooperation.',
  },
}

// Lieux et décor du plan « Le Grand Palais » (src/casino/plan.js), indexés par leur texte
// français : si un nom change dans plan.js sans traduction ici, il s'affiche en français.
// Les rôles des personnages sont traduits ; leurs prénoms restent tels quels.
export const LIEUX_EN = {
  'Le Grand Palais': 'The Grand Palace',
  "Hall d'entrée & Accueil": 'Entrance hall & Reception',
  'Salle du Blackjack': 'Blackjack room',
  'Salle de la Roulette': 'Roulette room',
  'Bar Lounge & Machines à sous': 'Lounge bar & Slot machines',
  'Salon VIP & Coffre-fort': 'VIP lounge & Vault',
  'Allée centrale': 'Central aisle',
  '← Salle du Blackjack': '← Blackjack room',
  'Salle de la Roulette →': 'Roulette room →',
  '▲ Bar & Salon VIP ▲': '▲ Bar & VIP lounge ▲',
  Accueil: 'Reception',
  'Wagon-musée de la navette': 'Shuttle museum car',
  'Bar Lounge': 'Lounge bar',
  'Claire, hôtesse': 'Claire, host',
  'Marc, croupier': 'Marc, dealer',
  'Thomas, croupier': 'Thomas, dealer',
  'Lucas, croupier': 'Lucas, dealer',
  'Sofia, croupière': 'Sofia, dealer',
  'Hugo, croupier': 'Hugo, dealer',
  'Julian, barman': 'Julian, bartender',
  'Le garde du salon VIP': 'The VIP lounge guard',
  'La directrice du casino': 'The casino director',
}
