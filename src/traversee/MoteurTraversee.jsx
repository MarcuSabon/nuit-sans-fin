// Composant invisible (monté dans Layout) : fait avancer l'horloge de la traversée (et ses
// surprises, aleatoires.js) et
// applique ses effets visuels sur <html> :
//  - data-theme="sombre" dans le tunnel ;
//  - data-remous pendant 1,8 s à chaque remous (secousse CSS, coupée si
//    prefers-reduced-motion).
import { useEffect } from 'react'
import { ticAleatoire } from './aleatoires'
import { avancer, DUREE_REMOUS, useTraversee } from './moteur'
import { envoyerEnAttente } from './boiteEnvoi'
import { arreterSonde, demarrerSonde, useReseau } from './reseau'

const INTERVALLE = 500

export default function MoteurTraversee() {
  const { active, pauseDepuis, tunnel, remous } = useTraversee()
  const { etat: reseau } = useReseau()

  // Les cartes postales en attente partent d'elles-mêmes au retour du réseau.
  useEffect(() => {
    if (reseau === 'en-ligne') envoyerEnAttente()
  }, [reseau])

  // Horloge : un pas toutes les 500 ms pendant une traversée (rien sinon).
  useEffect(() => {
    if (!active || pauseDepuis) return undefined
    const tic = () => {
      avancer()
      ticAleatoire() // surprises entre les événements du scénario
    }
    tic()
    const minuterie = setInterval(tic, INTERVALLE)
    return () => clearInterval(minuterie)
  }, [active, pauseDepuis])

  // Sonde de connexion : seulement pendant une traversée.
  useEffect(() => {
    if (!active) return undefined
    demarrerSonde()
    return arreterSonde
  }, [active])

  useEffect(() => {
    const racine = document.documentElement
    if (tunnel) racine.dataset.theme = 'sombre'
    else if (racine.dataset.theme === 'sombre') delete racine.dataset.theme
  }, [tunnel])

  useEffect(() => {
    const reste = remous + DUREE_REMOUS - Date.now()
    if (!remous || reste <= 0) return undefined
    const racine = document.documentElement
    // Relance l'animation même si un remous est déjà en cours.
    delete racine.dataset.remous
    void racine.offsetWidth
    racine.dataset.remous = ''
    const minuterie = setTimeout(() => delete racine.dataset.remous, reste)
    return () => {
      clearTimeout(minuterie)
      delete racine.dataset.remous
    }
  }, [remous])

  return null
}
