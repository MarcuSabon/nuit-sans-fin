import test from 'node:test'
import assert from 'node:assert/strict'
import { cibleFee, feeRegardee } from '../src/casino/fee.js'
import { creerControleurMascotte } from '../src/lib/controleurMascotte.js'
import {
  normaliserPreferences,
  PREFERENCES_MASCOTTE,
  lirePreferencesMascotte,
  sauverPreferencesMascotte,
} from '../src/lib/preferencesMascotte.js'

const ouverture = {
  surface: 'jeu',
  machineId: 'jackpot',
  ouvertureId: 'ouverture-1',
  partieId: 'partie-1',
  phase: 'resultat',
  secoursDisponible: false,
}
const reponse = {
  id: 'reponse-1',
  type: 'reponse-validee',
  machineId: 'jackpot',
  ouvertureId: 'ouverture-1',
  partieId: 'partie-1',
  resultat: 'reussi',
  inventionsIds: ['a', 'b', 'c'],
  choixId: 'a',
  bonneReponseId: 'a',
}
const arrivee = { id: 'arrivee', type: 'arrivee-casino' }

test('les préférences invalides reviennent à un état connu, champ par champ', () => {
  for (const valeur of [
    null,
    [],
    'invalide',
    42,
    { reduite: 'oui', silencieuse: 1, frequence: 'toujours' },
  ])
    assert.deepEqual(normaliserPreferences(valeur), PREFERENCES_MASCOTTE)
  assert.deepEqual(normaliserPreferences({ reduite: true, frequence: 'demande', parasite: 2 }), {
    ...PREFERENCES_MASCOTTE,
    reduite: true,
    frequence: 'demande',
  })
})

test('JSON cassé et stockage refusé ne bloquent pas les réglages', () => {
  const avant = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => '{',
        setItem: () => {
          throw new Error('refus')
        },
      },
    })
    assert.deepEqual(lirePreferencesMascotte(), PREFERENCES_MASCOTTE)
    assert.doesNotThrow(() => sauverPreferencesMascotte(PREFERENCES_MASCOTTE))
    const controleur = creerControleurMascotte({ sauver: sauverPreferencesMascotte })
    controleur.modifierPreferences({ silencieuse: true })
    assert.equal(controleur.lire().preferences.silencieuse, true)
  } finally {
    if (avant) Object.defineProperty(globalThis, 'localStorage', avant)
    else delete globalThis.localStorage
  }
})

test('réduction, silence et mode à la demande bloquent les conseils, pas une aide demandée', () => {
  for (const preferences of [{ reduite: true }, { silencieuse: true }, { frequence: 'demande' }]) {
    const controleur = creerControleurMascotte({ preferences })
    assert.equal(controleur.signalerEvenement(arrivee), false)
    controleur.demanderAide()
    assert.equal(controleur.lire().message.manuelle, true)
    assert.equal(controleur.lire().preferences.reduite, false)
  }
})

test('les plafonds sont exacts aux bornes, sans file de messages différés', () => {
  for (const [frequence, delai] of [
    ['discrete', 60_000],
    ['bavarde', 20_000],
  ]) {
    let date = 0
    const controleur = creerControleurMascotte({
      preferences: { frequence },
      maintenant: () => date,
    })
    assert.equal(controleur.signalerEvenement(arrivee), true)
    controleur.publierContexte(ouverture)
    date = delai - 1
    assert.equal(controleur.signalerEvenement({ ...reponse, id: 'trop-tot' }), false)
    date = delai
    assert.equal(controleur.lire().message, null)
    assert.equal(controleur.signalerEvenement({ ...reponse, id: 'trop-tot' }), false)
    assert.equal(controleur.signalerEvenement(reponse), true)
  }
})

test('les états actifs et les publications tardives ne produisent pas de félicitation', () => {
  const controleur = creerControleurMascotte()
  controleur.publierContexte({ ...ouverture, phase: 'question' })
  assert.equal(controleur.signalerEvenement(reponse), false)
  controleur.demanderAide()
  assert.equal(controleur.lire().message.action, undefined)
  assert.equal(controleur.publierEtatJeu({ ouvertureId: 'ancienne', phase: 'resultat' }), false)
  controleur.publierContexte({ surface: 'accueil', ouvertureId: null })
  assert.equal(controleur.signalerEvenement(reponse), false)
})

test('une réponse est dédupliquée et les événements incohérents sont refusés', () => {
  const controleur = creerControleurMascotte()
  controleur.publierContexte(ouverture)
  assert.equal(controleur.signalerEvenement({ ...reponse, inventionsIds: ['a', 'a', 'b'] }), false)
  assert.equal(controleur.signalerEvenement({ ...reponse, partieId: 'ancienne' }), false)
  assert.equal(controleur.signalerEvenement(reponse), true)
  assert.equal(controleur.lire().message.annonce, false)
  assert.equal(controleur.signalerEvenement(reponse), false)
  controleur.publierContexte({ ...ouverture, partieId: 'suivante', phase: 'rouleaux' })
  assert.equal(controleur.lire().message, null)
})

test('un blocage garde la priorité sur une félicitation et disparaît quand il est résolu', () => {
  let date = 0
  const controleur = creerControleurMascotte({ maintenant: () => date })
  controleur.publierContexte({ ...ouverture, secoursDisponible: true })
  assert.equal(controleur.signalerEvenement({ ...reponse, type: 'solde-insuffisant' }), true)
  date = 60_000
  assert.equal(controleur.signalerEvenement({ ...reponse, id: 'resultat' }), false)
  controleur.publierEtatJeu({ ouvertureId: 'ouverture-1', secoursDisponible: false })
  assert.equal(controleur.lire().message, null)
})

test('réinitialiser préserve la progression et le démontage ne désinscrit pas une action plus récente', () => {
  const sauvegardes = []
  const controleur = creerControleurMascotte({ sauver: (prefs) => sauvegardes.push(prefs) })
  const ancien = controleur.enregistrerAction('ouvrir-jackpot', () => false)
  let appels = 0
  controleur.enregistrerAction('ouvrir-jackpot', () => {
    appels++
    return true
  })
  ancien()
  controleur.demanderAide()
  assert.equal(controleur.executerAction('ouvrir-jackpot'), true)
  assert.equal(appels, 1)
  controleur.modifierPreferences({ silencieuse: true })
  controleur.reinitialiser()
  assert.deepEqual(sauvegardes.at(-1), PREFERENCES_MASCOTTE)
  assert.deepEqual(Object.keys(sauvegardes.at(-1)).sort(), Object.keys(PREFERENCES_MASCOTTE).sort())
})

test('la fée se place devant le visiteur à l’appel et répond à la visée', () => {
  const appel = cibleFee(0, 0, 0, true)
  assert.equal(feeRegardee(0, 0, 0, appel), true)
  // Hors du cône de regard (derrière le visiteur) : non visée
  assert.equal(feeRegardee(0, 0, Math.PI, appel), false)
  // En suivi normal (décalée à droite), on la vise si on tourne le regard vers elle
  const suivi = cibleFee(0, 0, 0, false)
  const capVersFee = Math.atan2(suivi.x, suivi.z)
  assert.equal(feeRegardee(0, 0, capVersFee, suivi), true)
  // Trop loin : hors portée
  assert.equal(feeRegardee(0, 0, 0, { x: 0, y: 1.5, z: 10 }), false)
})
