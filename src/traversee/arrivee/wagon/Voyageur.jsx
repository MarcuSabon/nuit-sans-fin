// Le visiteur dans le wagon, à la première personne :
//  - assis à sa place : il regarde autour de lui (souris, doigt, flèches) ; à la montée à
//    bord, son regard se tourne tout seul vers la fenêtre une fois la porte fermée ;
//  - debout : il marche dans l'allée et le vestibule (ZQSD, collisions) et vise ce qui est
//    devant lui (F) ;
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
  CIBLES_WAGON,
  DEBOUT_PLACE,
  DEBOUT_VESTIBULE,
  FERMETURE,
  OBSTACLES_WAGON,
  ZONES_WAGON,
} from '../plan'

const AUCUNE = []

/**
 * posture : 'assis' | 'debout'. debutWagon : heure de la montée à bord (0 si on revient du
 * casino : on part debout dans le vestibule). depart : heure où le train démarre (petite
 * secousse). remous : heure du dernier remous.
 */
export default function Voyageur({
  posture,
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
    debutWagon
      ? { x: ASSIS.x, z: ASSIS.z, cap: CAP_AVANT, inclinaison: 0 }
      : { ...DEBOUT_VESTIBULE },
  )
  const hauteur = useRef(posture === 'assis' ? ASSIS.y : HAUTEUR_YEUX)
  const aPrisLaMain = useRef(!debutWagon) // le visiteur a bougé : plus de rotation auto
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
    zones: ZONES_WAGON,
    obstacles: OBSTACLES_WAGON,
    onTouche: prendreLaMain,
  })
  useCibleVisee(etat, posture === 'debout' && !bloque ? CIBLES_WAGON : AUCUNE, onCible)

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

    camera.position.set(e.x, hauteur.current + secousse, e.z)
    camera.rotation.set(e.inclinaison, e.cap + Math.PI, secousse * 0.6, 'YXZ')
  })
  return null
}
