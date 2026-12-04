// Le visiteur dans le wagon, à la première personne :
//  - assis à sa place : il regarde autour de lui (souris, doigt, flèches) ; à la montée à
//    bord, son regard se tourne tout seul vers la fenêtre une fois la porte fermée ;
//  - debout : il marche dans l'allée et le vestibule (ZQSD, collisions) et vise ce qui est
//    devant lui (F) ; porte du vestibule ouverte, il passe dans le soufflet et le wagon-musée ;
//  - remous de la traversée : petite secousse de la caméra (sauf mouvement réduit).
// La hauteur des yeux glisse en douceur entre assis et debout.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { HAUTEUR_YEUX } from '../../../casino/deplacement'
import { DUREE_REMOUS } from '../../moteur'
import { useCibleVisee } from '../premiere-personne/interaction'
import { useDeplacement } from '../premiere-personne/useDeplacement'
import { useRegard } from '../premiere-personne/useRegard'
import {
  ASSIS,
  CAP_AVANT,
  CAP_FENETRE,
  CIBLES_MUSEE,
  CIBLES_WAGON,
  DEBOUT_PLACE,
  DEBOUT_VESTIBULE,
  DEPART_MUSEE,
  estAuMusee,
  FERMETURE,
  OBSTACLES_MUSEE,
  OBSTACLES_WAGON,
  ZONES_MUSEE,
  ZONES_WAGON,
} from '../plan'

const AUCUNE = []
// Porte du vestibule ouverte : le wagon, le soufflet et le musée forment un seul parcours.
const ZONES_TRAIN = [...ZONES_WAGON, ...ZONES_MUSEE]
const OBSTACLES_TRAIN = [...OBSTACLES_WAGON, ...OBSTACLES_MUSEE]
const CIBLES_TRAIN = [...CIBLES_WAGON.filter((c) => c.id !== 'porte-musee'), ...CIBLES_MUSEE]
const DEPARTS = { vestibule: DEBOUT_VESTIBULE, musee: DEPART_MUSEE }

/**
 * posture : 'assis' | 'debout'. entree : 'place' (assis, à la montée à bord), 'vestibule' ou
 * 'musee' (debout, retours du casino). porteOuverte : la porte du wagon-musée est ouverte.
 * depart : heure où le train démarre (petite secousse). remous : heure du dernier remous.
 * onMusee(vrai | faux) : le visiteur entre dans le soufflet / le musée, ou en ressort.
 */
export default function Voyageur({
  posture,
  entree = 'place',
  porteOuverte,
  onMusee,
  debutWagon,
  depart,
  remous,
  reduit,
  bloque,
  onCible,
  onVerrou,
}) {
  const camera = useThree((s) => s.camera)
  const etat = useRef(
    DEPARTS[entree]
      ? { ...DEPARTS[entree] }
      : { x: ASSIS.x, z: ASSIS.z, cap: CAP_AVANT, inclinaison: 0 },
  )
  const hauteur = useRef(posture === 'assis' ? ASSIS.y : HAUTEUR_YEUX)
  const aPrisLaMain = useRef(entree !== 'place') // le visiteur a bougé : plus de rotation auto
  const prendreLaMain = () => (aPrisLaMain.current = true)

  // Se lever : on passe dans l'allée à côté de sa place. Se rasseoir : retour au siège.
  const avant = useRef(posture)
  useEffect(() => {
    if (avant.current === posture) return
    avant.current = posture
    const e = etat.current
    if (posture === 'debout')
      Object.assign(e, DEBOUT_PLACE) // face à l'allée, vers l'avant
    else Object.assign(e, { x: ASSIS.x, z: ASSIS.z, cap: CAP_FENETRE })
  }, [posture])

  useRegard(etat, { onVerrou, onTourne: prendreLaMain })
  useDeplacement(etat, {
    mode: posture === 'assis' ? 'assis' : 'marche',
    bloque,
    zones: porteOuverte ? ZONES_TRAIN : ZONES_WAGON,
    obstacles: porteOuverte ? OBSTACLES_TRAIN : OBSTACLES_WAGON,
    onTouche: prendreLaMain,
  })
  const cibles = porteOuverte ? CIBLES_TRAIN : CIBLES_WAGON
  useCibleVisee(etat, posture === 'debout' && !bloque ? cibles : AUCUNE, onCible)

  // Dans le soufflet ou le musée ? (l'en-tête et « Que faire ici ? » en dépendent)
  const auMusee = useRef(entree === 'musee')
  const signalerMusee = useRef(onMusee)
  useEffect(() => {
    signalerMusee.current = onMusee
  })

  useFrame((_, delta) => {
    const e = etat.current
    const dt = Math.min(delta, 0.05)
    // Une fois la porte fermée, le regard se tourne doucement vers la fenêtre.
    const apresPorte = Date.now() - debutWagon - FERMETURE.debut - FERMETURE.duree
    if (posture === 'assis' && !aPrisLaMain.current && apresPorte > 0)
      e.cap += (CAP_FENETRE - e.cap) * Math.min(1, dt * 1.5)

    const cible = posture === 'assis' ? ASSIS.y : HAUTEUR_YEUX
    hauteur.current += (cible - hauteur.current) * Math.min(1, dt * 6)

    // Remous : une secousse qui s'amortit (jamais en mouvement réduit).
    let secousse = 0
    const s = (Date.now() - remous) / DUREE_REMOUS
    if (!reduit && remous && s < 1) secousse = Math.sin(s * 60) * 0.03 * (1 - s)
    const d = (Date.now() - depart) / 600
    if (!reduit && depart && d < 1) secousse += Math.sin(d * 40) * 0.025 * (1 - d)

    const dedans = estAuMusee(e.x)
    if (dedans !== auMusee.current) {
      auMusee.current = dedans
      signalerMusee.current?.(dedans)
    }

    camera.position.set(e.x, hauteur.current + secousse, e.z)
    camera.rotation.set(e.inclinaison, e.cap + Math.PI, secousse * 0.6, 'YXZ')
  })
  return null
}
