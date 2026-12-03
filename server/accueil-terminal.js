import { INVENTIONS, formaterAnnee, getInvention } from '../src/data/inventions.js'
import { ZONES } from '../src/casino/plan.js'
import { MACHINES, VUES_SALLES, contenuPalais, dessinerPalais } from './plan-terminal.js'
import { creerJeux } from './jeux-terminal.js'

// Or, néon et tapis rouge reprennent les couleurs de la salle 3D dans theme.css.
const OR = '48;2;20;12;16;38;2;212;175;55'
const NEON = '48;2;20;12;16;38;2;255;63;164'
const TAPIS_ROUGE = '48;2;139;30;30;38;2;243;233;210'
const TAPIS_VERT = '48;2;14;77;51;38;2;243;233;210'
const peindre = (style, texte) => `\u001b[${style}m${texte}\u001b[0m`
const BORDURE = peindre(OR, `+${'='.repeat(74)}+`)
const colorerCarte = (ligne) =>
  ligne.replace(
    /[:@]/g,
    (repere) => `${peindre(repere === '@' ? NEON : TAPIS_ROUGE, repere)}\u001b[${OR}m`,
  )

function ligneSalle(texte, style = OR) {
  const marge = 74 - [...texte].length
  const gauche = Math.floor(marge / 2)
  return peindre(style, `|${' '.repeat(gauche)}${texte}${' '.repeat(marge - gauche)}|`)
}

const SALLE = [
  BORDURE,
  ligneSalle('*  *  *     Le Casino des Inventions     *  *  *', NEON),
  ligneSalle('Le Grand Palais  /  NORD : VIP'),
  ...dessinerPalais().map((ligne) => colorerCarte(ligneSalle(ligne))),
  ligneSalle('@ Vous êtes ici · Hall d’entrée'),
  BORDURE,
].join('\n')

const ACCUEIL = `${SALLE}

De retour de 2046, vous tentez de retrouver vos souvenirs.
Le croupier vous ouvre les portes d'un musée de ${INVENTIONS.length} inventions.
Explorez le casino et jouez pour redécouvrir les réussites de l'humanité.

${peindre(NEON, ' Commandes disponibles ')}
  Définissez URL avec l’adresse du site avant de copier une commande.
  curl -sL --max-time 10 "$URL/"                 Accueil
  curl -sL --max-time 10 "$URL/palais"           Plan et visites
  curl -sL --max-time 10 "$URL/jeux"             Machines jouables
  curl -sL --max-time 10 "$URL/inventions"       Catalogue
  curl -sL --max-time 10 "$URL/inventions/webb"  Exemple de fiche
  curl -sL --max-time 10 "$URL/souvenirs"        Mur des souvenirs
`

function ecran(titre, contenu, illustration = []) {
  const couper = (ligne) =>
    (ligne.match(/.{1,73}(?:\s|$)|\S{1,73}/gu) ?? ['']).map((partie) => partie.trimEnd())
  const entete = couper(titre).map((ligne) => ligneSalle(ligne, NEON))
  const largeur = Math.max(0, ...illustration.map((ligne) => ligne.length))
  const vue = illustration.map((ligne) => ligneSalle(ligne.padEnd(largeur), TAPIS_VERT))
  const corps = contenu
    .flatMap(couper)
    .map((ligne) => (/^#{2}.*#{2}$/.test(ligne) ? colorerCarte(ligneSalle(ligne)) : ligne))
  return [BORDURE, ...entete, ...vue, BORDURE, '', ...corps, ''].join('\n')
}

function repondre(res, corps, statut = 200, json = false) {
  res.statusCode = statut
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader(
    'Content-Type',
    json ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
  )
  res.end(corps)
}

async function lireFormulaire(req, res) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return repondre(res, 'Envoyez un formulaire id=...\n', 415)
  }
  if (Buffer.isBuffer(req.rawBody)) {
    if (req.rawBody.length > 1024) return repondre(res, 'Formulaire trop long.\n', 413)
    return new URLSearchParams(req.rawBody.toString('utf8'))
  }
  let corps = ''
  for await (const bloc of req.iterator({ destroyOnReturn: false })) {
    corps += bloc
    if (corps.length > 1024) return repondre(res, 'Formulaire trop long.\n', 413)
  }
  return new URLSearchParams(corps)
}

async function epingler(req, res, souvenirs) {
  const formulaire = await lireFormulaire(req, res)
  if (!formulaire) return
  const id = formulaire.get('id')
  const invention = getInvention(id)
  if (!invention) return repondre(res, 'Invention introuvable.\n', 404)
  const nouveau = !souvenirs.has(id)
  souvenirs.add(id)
  const action = ecran(
    'Souvenir épinglé',
    [invention.nom, 'Mur : /souvenirs'],
    [
      '      .------.       ',
      `      | ${nouveau ? '  +  ' : '  =  '}|       `,
      '      `------´       ',
    ],
  )
  repondre(res, action, nouveau ? 201 : 200)
}

const ART_JEUX = {
  jackpot: VUES_SALLES.bar,
  cartes: VUES_SALLES.blackjack,
  roulette: VUES_SALLES.roulette,
  roue: VUES_SALLES.vip,
  navette: [
    '        COQUELLES                        FOLKESTONE',
    '        [FR]====\\_____[= NAVETTE =]_____/====[UK]',
  ],
}

async function repondreJeu(req, res, id, consulter) {
  const formulaire = req.method === 'POST' ? await lireFormulaire(req, res) : null
  if (req.method === 'POST' && !formulaire) return
  const partie = consulter(id, formulaire)
  if (!partie) return repondre(res, 'Machine introuvable.\nMachines : /jeux\n', 404)
  const texte = ecran(
    MACHINES[id][1],
    [
      ...partie.lignes,
      '',
      ...partie.choix.flatMap(([action, libelle]) => [
        libelle,
        `  curl -sL -d 'action=${action}&manche=${partie.manche}' "$URL/jeux/${id}"`,
      ]),
      '',
      'Machines : /jeux   Plan : /palais   Mur : /souvenirs',
    ],
    ART_JEUX[id],
  )
  const json = req.headers.accept?.split(',').some((type) => type.trim() === 'application/json')
  repondre(res, json ? JSON.stringify({ ...partie, texte }) : texte, partie.statut, json)
}

function accueilTerminal(req, res, next, souvenirs, consulter) {
  const chemin = req.url?.split('?', 1)[0]
  const machine = /^\/jeux\/([\w-]+)$/.exec(chemin)
  if (
    machine &&
    (req.method === 'POST' ||
      (['GET', 'HEAD'].includes(req.method) && req.headers.accept === 'application/json'))
  ) {
    void repondreJeu(req, res, machine[1], consulter).catch(next)
    return
  }
  if (chemin === '/souvenirs' && req.method === 'POST') {
    void epingler(req, res, souvenirs).catch(next)
    return
  }
  if (!['GET', 'HEAD'].includes(req.method)) return next()
  if (chemin === '/api/souvenirs') return repondre(res, JSON.stringify([...souvenirs]), 200, true)
  const fiche = /^\/inventions\/([\w-]+)$/.exec(chemin)
  const salle = /^\/palais\/([\w-]+)$/.exec(chemin)
  if (
    !fiche &&
    !salle &&
    !machine &&
    !['/', '/palais', '/jeux', '/inventions', '/souvenirs'].includes(chemin)
  )
    return next()

  res.setHeader('Vary', 'Accept, User-Agent')

  const accept = new Map(
    (req.headers.accept ?? '*/*')
      .toLowerCase()
      .split(',')
      .map((plage) => {
        const [type, ...parametres] = plage.split(';').map((partie) => partie.trim())
        const qualite = parametres.find((parametre) => parametre.startsWith('q='))?.slice(2)
        return [type, qualite === undefined || Number(qualite) > 0]
      }),
  )
  const curl = /^curl(?:\/|\s|$)/i.test(req.headers['user-agent'] ?? '')
  const texte = accept.get('text/plain') ?? (curl && (accept.get('text/*') ?? accept.get('*/*')))
  if (accept.get('text/html') || !texte) return next()

  if (machine) {
    void repondreJeu(req, res, machine[1], consulter).catch(next)
    return
  }

  let corps = ACCUEIL
  if (chemin === '/jeux') {
    corps = ecran(
      'Les machines du Grand Palais',
      Object.entries(MACHINES).map(
        ([id, [symbole, titre]]) => `${symbole}  ${titre}   /jeux/${id}`,
      ),
      VUES_SALLES.bar,
    )
  }
  if (chemin === '/palais' || salle) {
    const zone = ZONES.find(({ id }) => id === salle?.[1])
    if (salle && !zone) return repondre(res, 'Salle introuvable.\nPlan : /palais\n', 404)
    corps = ecran(zone?.nom ?? 'Le Grand Palais', contenuPalais(zone), VUES_SALLES[zone?.id])
  }
  if (chemin === '/inventions') {
    corps = ecran(
      'Catalogue des inventions',
      [
        'ANNÉE               | INVENTION',
        `--------------------+${'-'.repeat(52)}`,
        ...[...INVENTIONS]
          .reverse()
          .flatMap((inv) => [
            `${formaterAnnee(inv.annee, inv.environ).padEnd(20)}| ${inv.nom}`,
            `  /inventions/${inv.id}`,
          ]),
        '',
        'Accueil : /   Plan : /palais   Mur : /souvenirs',
      ],
      [
        '    +-------------+   VITRINE DU MUSÉE   +-------------+',
        '    |   [2006]    |-----> [2026] ------->|   [2046]    |',
        '    +-------------+                     +-------------+',
      ],
    )
  }
  if (fiche) {
    const inv = getInvention(fiche[1])
    if (!inv) return repondre(res, 'Invention introuvable.\nCatalogue : /inventions\n', 404)
    corps = ecran(
      inv.nom,
      [
        `${formaterAnnee(inv.annee, inv.environ)} | ${inv.inventeur} | ${inv.lieu}`,
        '',
        inv.resume,
        '',
        inv.source ? `Source : ${inv.source}` : 'Souvenir fictif.',
        '',
        `curl -sL -d 'id=${inv.id}' "$URL/souvenirs"`,
        'Catalogue : /inventions   Mur : /souvenirs',
      ],
      [
        '           +---------- CARTEL DU MUSÉE ----------+',
        `           |  ${String(inv.annee).padEnd(10)}   ${inv.categorie.padEnd(22)} |`,
        '           +-------------------------------------+',
      ],
    )
  }
  if (chemin === '/souvenirs') {
    const epingles = Math.round((souvenirs.size / INVENTIONS.length) * 28)
    corps = ecran(
      'Mur des souvenirs',
      [
        `${souvenirs.size} / ${INVENTIONS.length} souvenirs épinglés`,
        '',
        ...(souvenirs.size
          ? [...souvenirs].map((id) => getInvention(id).nom)
          : ['Aucun souvenir épinglé.']),
        '',
        'Catalogue : /inventions   Plan : /palais',
      ],
      [
        '            +-------------- ÉPINGLES --------------+',
        `            |     ${'*'.repeat(epingles)}${'.'.repeat(28 - epingles)}     |`,
        '            +--------------------------------------+',
      ],
    )
  }
  repondre(res, corps)
}

export function creerAccueilTerminal() {
  // shortcut: stocké en mémoire jusqu’au redémarrage, utiliser Firestore pour le déploiement.
  const souvenirs = new Set()
  const consulter = creerJeux(souvenirs)
  return (req, res, next) => accueilTerminal(req, res, next, souvenirs, consulter)
}

function installerAccueilTerminal(server) {
  server.middlewares.use(creerAccueilTerminal())
}

export default {
  name: 'accueil-terminal',
  configureServer: installerAccueilTerminal,
  configurePreviewServer: installerAccueilTerminal,
}
