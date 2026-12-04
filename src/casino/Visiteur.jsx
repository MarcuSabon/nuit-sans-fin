// Le visiteur, vu à la première personne : la caméra est ses yeux.
// Clavier : ZQSD / flèches (voir deplacement.js). Souris : regarder (pointeur verrouillé).
// Rendu à la demande : on ne redemande une image que tant qu'une touche est enfoncée.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useEffectEvent, useRef } from 'react'
import {
  corrigerPosition,
  AMPLITUDE_BALANCEMENT,
  AMPLITUDE_PAS,
  DEPART,
  GRAVITE,
  FACTEUR_ACCROUPI,
  HAUTEUR_YEUX,
  HAUTEUR_YEUX_ACCROUPI,
  IMPULSION_SAUT,
  INCLINAISON_MAX,
  intention,
  LONGUEUR_PAS,
  machineRegardee,
  personnageRegarde,
  placeDevant,
  SENSIBILITE_DOIGT,
  SENSIBILITE_SOURIS,
  TOUCHES_DEPLACEMENT,
  VITESSE,
  VITESSE_COURSE,
  VITESSE_ROTATION,
} from './deplacement'
import { toucheHorsVisite } from './clavier'
import { feeRegardee } from './fee'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'
import { MACHINES } from './machines/registre'
import { zoneA } from './plan'

/**
 * Touches de déplacement enfoncées. Ignorées quand un jeu est ouvert, qu'on écrit dans un champ,
 * ou que le tableau de bord / une annonce de la traversée a le focus (voir clavier.js).
 */
function useTouchesEnfoncees(bloque) {
  const invalidate = useThree((s) => s.invalidate)
  const enfoncees = useRef(new Set())

  useEffect(() => {
    const touches = enfoncees.current
    touches.clear()
    if (bloque) return

    function appui(e) {
      if (!TOUCHES_DEPLACEMENT.has(e.code) || toucheHorsVisite(e)) return
      // Espace sur un bouton : on le laisse cliquer le bouton.
      if (e.code === 'Space' && e.target instanceof HTMLElement && e.target.closest('button, a'))
        return
      // Pas de défilement de la page avec les flèches ou Espace.
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
      touches.add(e.code)
      invalidate()
    }
    function relache(e) {
      touches.delete(e.code)
      invalidate() // ex. : se relever quand on lâche E
    }
    const toutRelacher = () => touches.clear() // fenêtre quittée : touches « collées » évitées

    window.addEventListener('keydown', appui)
    window.addEventListener('keyup', relache)
    window.addEventListener('blur', toutRelacher)
    return () => {
      window.removeEventListener('keydown', appui)
      window.removeEventListener('keyup', relache)
      window.removeEventListener('blur', toutRelacher)
    }
  }, [bloque, invalidate])

  return enfoncees
}

/**
 * Le regard suit la souris, sans clic : un premier clic sur la scène verrouille le pointeur
 * (Pointer Lock, comme dans un jeu à la première personne) ; Échap le libère.
 * Une fois verrouillé, un clic joue à la machine visée. Au doigt : glisser pour regarder.
 */
function useRegard(etat, { bloque, onClic, onImmersion, entrerRef }) {
  const { gl, invalidate } = useThree()
  const clicVerrouille = useEffectEvent(onClic)
  const immersion = useEffectEvent(onImmersion)

  // Un jeu s'ouvre : on rend la souris au visiteur.
  useEffect(() => {
    if (bloque && document.pointerLockElement) document.exitPointerLock()
  }, [bloque])

  useEffect(() => {
    const surface = gl.domElement
    const verrouille = () => document.pointerLockElement === surface
    let doigt = null // dernière position du doigt pendant un glissé tactile

    function tourner(dx, dy, sensibilite) {
      const e = etat.current
      e.cap -= dx * sensibilite
      e.inclinaison -= dy * sensibilite
      e.inclinaison = Math.max(-INCLINAISON_MAX, Math.min(INCLINAISON_MAX, e.inclinaison))
      invalidate()
    }

    function verrouiller() {
      // Peut échouer (navigateur qui refuse, ou Échap pressé il y a moins d'une seconde).
      Promise.resolve(surface.requestPointerLock?.()).catch(() => {})
    }
    function clic() {
      if (verrouille()) return clicVerrouille()
      verrouiller()
    }
    // La page peut relancer la visite (bouton « Retour dans la salle » d'un jeu).
    if (entrerRef) entrerRef.current = verrouiller
    function souris(e) {
      if (verrouille()) tourner(e.movementX, e.movementY, SENSIBILITE_SOURIS)
    }
    function changementVerrou() {
      immersion(verrouille())
    }
    function doigtPose(e) {
      if (e.pointerType === 'touch') doigt = { x: e.clientX, y: e.clientY }
    }
    function doigtGlisse(e) {
      if (e.pointerType !== 'touch' || !doigt) return
      tourner(e.clientX - doigt.x, e.clientY - doigt.y, SENSIBILITE_DOIGT)
      doigt = { x: e.clientX, y: e.clientY }
    }
    const doigtLeve = () => (doigt = null)

    surface.addEventListener('click', clic)
    surface.addEventListener('pointerdown', doigtPose)
    window.addEventListener('pointermove', doigtGlisse)
    window.addEventListener('pointerup', doigtLeve)
    window.addEventListener('pointercancel', doigtLeve)
    document.addEventListener('mousemove', souris)
    document.addEventListener('pointerlockchange', changementVerrou)
    return () => {
      surface.removeEventListener('click', clic)
      surface.removeEventListener('pointerdown', doigtPose)
      window.removeEventListener('pointermove', doigtGlisse)
      window.removeEventListener('pointerup', doigtLeve)
      window.removeEventListener('pointercancel', doigtLeve)
      document.removeEventListener('mousemove', souris)
      document.removeEventListener('pointerlockchange', changementVerrou)
      if (entrerRef) entrerRef.current = null
      if (verrouille()) document.exitPointerLock()
    }
  }, [gl, invalidate, etat, entrerRef])
}

export default function Visiteur({
  focus,
  bloque,
  onRegardee,
  onJouer,
  onImmersion,
  entrerRef,
  onZone,
  suiviRef,
  onPersonnage,
  onParler,
  onFeeRegardee,
  onParlerFee,
  feePosRef,
  positionRef,
}) {
  const invalidate = useThree((s) => s.invalidate)
  const enfoncees = useTouchesEnfoncees(bloque)
  const etat = useRef({
    ...DEPART,
    yeux: HAUTEUR_YEUX,
    hauteur: 0,
    vitesseVerticale: 0,
    phasePas: 0,
    intensitePas: 0,
  })
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const regardee = useRef(undefined)
  const zoneActuelle = useRef(undefined)
  const personnage = useRef(undefined)
  const feeVisee = useRef(false)
  useRegard(etat, {
    bloque,
    // Clic : jouer à la machine visée, discuter avec la fée visée, sinon parler au personnage visé.
    onClic: () =>
      regardee.current
        ? onJouer(regardee.current)
        : feeVisee.current
          ? onParlerFee?.()
          : personnage.current && onParler?.(personnage.current),
    onImmersion,
    entrerRef,
  })

  // Machine choisie (« Faites vos jeux ») : le visiteur s'y rend s'il ne la regarde pas déjà.
  useEffect(() => {
    const machine = MACHINES.find((m) => m.id === focus)
    const { x, z, cap } = etat.current
    if (!machine || machineRegardee(x, z, cap) === focus) return
    Object.assign(etat.current, placeDevant(machine))
    invalidate()
  }, [focus, invalidate])

  useFrame(({ camera }, delta) => {
    const e = etat.current
    // Après une pause du rendu, delta peut valoir plusieurs secondes : on le borne.
    const dt = Math.min(delta, 0.05)

    const { deplacement, rotation, course, saut, accroupi } = intention(enfoncees.current, e.cap)
    e.cap += rotation * VITESSE_ROTATION * dt
    if (deplacement) {
      const vitesse = accroupi ? VITESSE * FACTEUR_ACCROUPI : course ? VITESSE_COURSE : VITESSE
      const pas = vitesse * dt
      Object.assign(e, corrigerPosition(e.x + deplacement.dx * pas, e.z + deplacement.dz * pas))
      e.phasePas += (pas / LONGUEUR_PAS) * Math.PI // un demi-tour de sinus par pas
    }

    // Saut : on ne peut sauter que les pieds au sol.
    const auSol = e.hauteur <= 0 && e.vitesseVerticale <= 0
    if (saut && auSol && !accroupi) e.vitesseVerticale = IMPULSION_SAUT

    // Accroupi : les yeux descendent en douceur (immédiatement en mouvement réduit).
    const yeuxVises = accroupi ? HAUTEUR_YEUX_ACCROUPI : HAUTEUR_YEUX
    e.yeux += (yeuxVises - e.yeux) * (mouvementReduit ? 1 : Math.min(1, dt * 12))
    if (Math.abs(yeuxVises - e.yeux) < 0.005) e.yeux = yeuxVises
    if (!auSol || e.vitesseVerticale > 0) {
      e.vitesseVerticale -= GRAVITE * dt
      e.hauteur = Math.max(0, e.hauteur + e.vitesseVerticale * dt)
      if (e.hauteur === 0) e.vitesseVerticale = 0 // atterrissage
    }

    // Balancement de marche : s'installe et s'efface en douceur, coupé en mouvement réduit.
    const marche = deplacement && e.hauteur === 0 && !mouvementReduit ? 1 : 0
    e.intensitePas += (marche - e.intensitePas) * Math.min(1, dt * 10)
    if (e.intensitePas < 0.01 && !marche) e.intensitePas = 0
    const hoche = Math.abs(Math.sin(e.phasePas)) * AMPLITUDE_PAS * e.intensitePas
    const roulis = Math.sin(e.phasePas) * AMPLITUDE_BALANCEMENT * e.intensitePas

    // La caméra regarde vers -z quand rotation.y = 0 : on ajoute un demi-tour au cap.
    camera.position.set(e.x, e.yeux + e.hauteur + hoche, e.z)
    camera.rotation.set(e.inclinaison, e.cap + Math.PI, roulis, 'YXZ')

    const id = machineRegardee(e.x, e.z, e.cap)
    if (id !== regardee.current) {
      regardee.current = id
      onRegardee(id)
    }
    const regardeFee = !id && feeRegardee(e.x, e.z, e.cap, feePosRef?.current)
    if (regardeFee !== feeVisee.current) {
      feeVisee.current = regardeFee
      onFeeRegardee?.(regardeFee)
    }
    const pnj = id || regardeFee ? null : personnageRegarde(e.x, e.z, e.cap) // machine et fée passent avant
    if (pnj !== personnage.current) {
      personnage.current = pnj
      onPersonnage?.(pnj)
    }

    // Lieu actuel (affiché et annoncé par la page) et position pour la mini-carte.
    const zone = zoneA(e.x, e.z)
    if (zone !== zoneActuelle.current) {
      zoneActuelle.current = zone
      onZone?.(zone)
    }
    suiviRef?.current?.(e.x, e.z, e.cap)
    if (positionRef) positionRef.current = { x: e.x, z: e.z, cap: e.cap }

    const enMouvement = deplacement || rotation || e.hauteur > 0 || e.vitesseVerticale
    if (enMouvement || e.intensitePas || e.yeux !== yeuxVises) invalidate()
  })

  return null
}
