import { MESSAGES_MASCOTTE, messageAide } from '../components/mascotte/messages.js'
import { normaliserPreferences } from './preferencesMascotte.js'

export const DELAIS_MASCOTTE = { discrete: 60_000, bavarde: 20_000 }

function evenementValide(evenement, contexte) {
  if (!evenement || typeof evenement.id !== 'string' || !evenement.id || evenement.id.length > 200)
    return false
  if (evenement.type === 'arrivee-casino') return contexte.surface === 'accueil'
  if (
    contexte.surface !== 'jeu' ||
    contexte.machineId !== 'jackpot' ||
    !contexte.ouvertureId ||
    evenement.ouvertureId !== contexte.ouvertureId ||
    evenement.machineId !== contexte.machineId
  )
    return false
  if (evenement.type === 'solde-insuffisant')
    return ['pret', 'resultat'].includes(contexte.phase) && contexte.secoursDisponible
  return (
    evenement.type === 'reponse-validee' &&
    contexte.phase === 'resultat' &&
    Boolean(contexte.partieId) &&
    evenement.partieId === contexte.partieId &&
    ['reussi', 'rate'].includes(evenement.resultat) &&
    Array.isArray(evenement.inventionsIds) &&
    evenement.inventionsIds.length === 3 &&
    new Set(evenement.inventionsIds).size === 3 &&
    evenement.inventionsIds.every((id) => typeof id === 'string') &&
    evenement.inventionsIds.includes(evenement.choixId) &&
    evenement.inventionsIds.includes(evenement.bonneReponseId) &&
    (evenement.resultat === 'reussi') === (evenement.choixId === evenement.bonneReponseId)
  )
}

// État indépendant de React : horloge et stockage injectables pour la recette.
export function creerControleurMascotte({
  preferences,
  maintenant = () => performance.now(),
  sauver = () => {},
  accueilPresente = false,
  memoriserAccueil = () => {},
} = {}) {
  let etat = {
    preferences: normaliserPreferences(preferences),
    contexte: { surface: 'accueil', machineId: null, ouvertureId: null, phase: null },
    message: null,
  }
  let dernierConseil = -Infinity
  const traites = new Set()
  const actions = new Map()
  const abonnes = new Set()
  const publier = (partiel) => {
    etat = { ...etat, ...partiel }
    abonnes.forEach((abonne) => abonne())
  }
  const fermerConseil = () => publier({ message: null })

  function modifierPreferences(partiel) {
    const suivant = normaliserPreferences({ ...etat.preferences, ...partiel })
    sauver(suivant)
    publier({ preferences: suivant, message: null })
  }

  function publierContexte(partiel) {
    const avant = etat.contexte
    if (Object.entries(partiel).every(([cle, valeur]) => avant[cle] === valeur)) return
    const nouvelleOuverture =
      Object.hasOwn(partiel, 'ouvertureId') && partiel.ouvertureId !== avant.ouvertureId
    const contexte = {
      ...avant,
      ...(nouvelleOuverture
        ? { phase: null, partieId: null, resultat: null, secoursDisponible: false }
        : {}),
      ...partiel,
      ...(nouvelleOuverture || (partiel.surface && partiel.surface !== avant.surface)
        ? { saisie: false }
        : {}),
    }
    const invalide =
      nouvelleOuverture ||
      contexte.surface !== avant.surface ||
      contexte.partieId !== avant.partieId ||
      (contexte.phase !== avant.phase && ['question', 'rouleaux'].includes(contexte.phase)) ||
      (etat.message?.action === 'atteindre-secours' && !contexte.secoursDisponible)
    publier({ contexte, ...(invalide ? { message: null } : {}) })
  }

  function signalerEvenement(evenement) {
    if (!evenementValide(evenement, etat.contexte) || traites.has(evenement.id)) return false
    traites.add(evenement.id)
    // Les événements écartés ne sont jamais mis en attente.
    if (traites.size > 500) traites.delete(traites.values().next().value)
    if (evenement.type === 'arrivee-casino' && accueilPresente) return false
    const { preferences: prefs, contexte } = etat
    if (
      prefs.silencieuse ||
      prefs.reduite ||
      prefs.frequence === 'demande' ||
      contexte.saisie ||
      contexte.surface === 'salle' ||
      ['question', 'rouleaux'].includes(contexte.phase)
    )
      return false
    const date = maintenant()
    if (date - dernierConseil < DELAIS_MASCOTTE[prefs.frequence]) return false
    const modele =
      evenement.type === 'arrivee-casino'
        ? MESSAGES_MASCOTTE.accueil
        : evenement.type === 'solde-insuffisant'
          ? MESSAGES_MASCOTTE.secours
          : MESSAGES_MASCOTTE[evenement.resultat]
    if (etat.message && !etat.message.manuelle && etat.message.priorite > modele.priorite)
      return false
    if (evenement.type === 'arrivee-casino') {
      accueilPresente = true
      memoriserAccueil()
    }
    dernierConseil = date
    publier({
      message: {
        ...modele,
        evenement,
        manuelle: false,
        annonce: evenement.type !== 'reponse-validee',
      },
    })
    return true
  }

  return {
    lire: () => etat,
    abonner: (abonne) => {
      abonnes.add(abonne)
      return () => abonnes.delete(abonne)
    },
    modifierPreferences,
    reinitialiser: () => modifierPreferences(normaliserPreferences(null)),
    publierContexte,
    publierEtatJeu(partiel) {
      if (etat.contexte.surface !== 'jeu' || partiel.ouvertureId !== etat.contexte.ouvertureId)
        return false
      publierContexte(partiel)
      return true
    },
    signalerEvenement,
    demanderAide() {
      const prefs = { ...etat.preferences, reduite: false }
      sauver(prefs)
      publier({
        preferences: prefs,
        message: { ...messageAide(etat.contexte), manuelle: true, annonce: false },
      })
    },
    fermerConseil,
    enregistrerAction(id, executer) {
      actions.set(id, executer)
      return () => {
        if (actions.get(id) === executer) actions.delete(id)
      }
    },
    executerAction(id) {
      const message = etat.message
      if (!message || message.action !== id) return false
      if (message.evenement && !evenementValide(message.evenement, etat.contexte)) {
        fermerConseil()
        return false
      }
      const resultat = actions.get(id)?.(etat.contexte) === true
      if (resultat) fermerConseil()
      return resultat
    },
  }
}
