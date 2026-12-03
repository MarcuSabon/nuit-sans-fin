import { emitKeypressEvents } from 'node:readline'
import { PLACES, ZONES, zoneA } from '../src/casino/plan.js'
import { INVENTIONS, getInvention } from '../src/data/inventions.js'
import { MACHINES } from '../server/plan-terminal.js'

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  process.stderr.write('Ouvrez un terminal interactif ou utilisez curl.\n')
  process.exit(1)
}

const origine = new URL(process.argv[2] ?? 'http://127.0.0.1:5173')
const accueil = ['Accueil', '/']
const plan = ['Plan du Grand Palais', '/palais']
const catalogue = ['Catalogue des inventions', '/inventions']
const mur = ['Mur des souvenirs', '/souvenirs']
const jeux = ['Machines jouables', '/jeux']
const machines = Object.entries(MACHINES).map(([id, [, nom]]) => [nom, `/jeux/${id}`])
const salles = ZONES.map(({ id, nom }) => [nom, `/palais/${id}`])
let chemin = '/'
let lignes = []
let choix = 0
let defilement = 0
let message = ''
let chargement = false
let actionsJeu = []

function destinations() {
  if (chemin.startsWith('/jeux/')) return [...actionsJeu, jeux, mur, plan]
  if (chemin === '/jeux') return [...machines, plan, catalogue, mur, accueil]
  if (chemin.startsWith('/palais')) {
    const zone = ZONES.find(({ id }) => chemin === `/palais/${id}`)
    const dansLaSalle = machines.filter(([, cheminJeu]) => {
      const place = PLACES[cheminJeu.split('/').at(-1)]
      return place && zoneA(place.x, place.z) === zone?.nom
    })
    return [...dansLaSalle, ...salles, plan, jeux, catalogue, mur, accueil]
  }
  if (chemin === '/inventions') {
    return [
      ...[...INVENTIONS].reverse().map(({ id, nom }) => [nom, `/inventions/${id}`]),
      mur,
      jeux,
      plan,
      accueil,
    ]
  }
  if (chemin.startsWith('/inventions/')) {
    return [['Épingler ce souvenir', chemin], catalogue, mur, jeux, plan, accueil]
  }
  return [plan, catalogue, jeux, mur, accueil].filter(([, destination]) => destination !== chemin)
}

function afficher() {
  const options = destinations()
  const hauteur = Math.max(4, (process.stdout.rows ?? 24) - 10)
  const debut = Math.max(0, Math.min(choix - 2, options.length - 5))
  const menu = options
    .slice(debut, debut + 5)
    .map(([nom], i) => (i + debut === choix ? `\u001b[7m > ${nom} \u001b[0m` : `   ${nom}`))
  const position =
    lignes.length > hauteur
      ? `  ·  lignes ${defilement + 1}–${Math.min(defilement + hauteur, lignes.length)}/${lignes.length}`
      : ''
  process.stdout.write(
    [
      '\u001b[2J\u001b[H',
      ...lignes.slice(defilement, defilement + hauteur),
      `\n${message || `Visite du Grand Palais · ${chemin}`}${position}`,
      ...menu,
      '\n↑ ↓ Choisir  ·  Entrée Ouvrir  ·  PgUp/PgDn Lire  ·  Q Quitter',
      '',
    ].join('\n'),
  )
}

async function ouvrir(destination, donnees) {
  chargement = true
  message = ''
  try {
    const jeu = destination.startsWith('/jeux/')
    const epingler = destination === chemin && chemin.startsWith('/inventions/')
    const url = new URL(epingler ? '/souvenirs' : destination, origine)
    const formulaire = epingler ? { id: destination.split('/').at(-1) } : donnees
    const options = formulaire ? { method: 'POST', body: new URLSearchParams(formulaire) } : {}
    const reponse = await fetch(url, {
      ...options,
      headers: { Accept: jeu ? 'application/json' : 'text/plain' },
      signal: AbortSignal.timeout(10000),
    })
    const type = jeu ? 'application/json' : 'text/plain'
    if (
      (!reponse.ok && !(jeu && reponse.status === 409)) ||
      !reponse.headers.get('content-type')?.startsWith(type)
    ) {
      throw new Error('Cette adresse ne sert pas la visite terminal.')
    }
    const partie = jeu ? await reponse.json() : null
    const texte = partie?.texte ?? (await reponse.text())
    if (epingler) {
      const inv = getInvention(destination.split('/').at(-1))
      message = `${reponse.status === 201 ? 'Épinglé' : 'Déjà épinglé'} · ${inv.nom}`
    } else {
      chemin = destination
      actionsJeu =
        partie?.choix.map(([action, libelle]) => [
          libelle,
          chemin,
          { action, manche: partie.manche },
        ]) ?? []
      lignes = texte.trimEnd().split('\n')
      choix = 0
      defilement = 0
    }
  } catch (erreur) {
    message = `Connexion impossible · ${erreur.message}`
  } finally {
    chargement = false
    afficher()
  }
}

function quitter() {
  process.stdin.setRawMode(false)
  process.stdout.write('\u001b[0m\n')
  process.exit(0)
}

emitKeypressEvents(process.stdin)
process.stdin.setRawMode(true)
process.stdin.resume()
process.on('SIGINT', quitter)
process.stdout.on('resize', afficher)
process.stdin.on('keypress', (_, touche) => {
  if (!touche) return
  if (touche.name === 'q' || (touche.ctrl && touche.name === 'c')) return quitter()
  if (chargement) return
  const options = destinations()
  if (touche.name === 'up') choix = (choix + options.length - 1) % options.length
  if (touche.name === 'down') choix = (choix + 1) % options.length
  if (touche.name === 'pageup') defilement = Math.max(0, defilement - 8)
  if (touche.name === 'pagedown')
    defilement = Math.min(Math.max(0, lignes.length - 1), defilement + 8)
  if (touche.name === 'return') {
    const [, destination, donnees] = options[choix]
    void ouvrir(destination, donnees)
    return
  }
  afficher()
})
await ouvrir('/')
