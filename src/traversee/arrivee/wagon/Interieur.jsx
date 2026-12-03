// Intérieur du wagon : sièges, fenêtres, porte qui se ferme ; dehors, le paysage défile
// (PaysageDefilant.jsx), puis le tunnel et ses lampes qui filent. Positions : ../plan.js.
// Ce composant ne sert qu'avec le rendu continu (frameloop « always », voir Arrivee.jsx).
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry } from 'three'
import { useCouleursArrivee } from '../couleurs'
import { useDeplacement } from '../premiere-personne/useDeplacement'
import { useRegard } from '../premiere-personne/useRegard'
import {
  ASSIS,
  CAP_DEPART,
  CAP_FENETRE,
  FENETRES_PILIERS,
  FERMETURE,
  MISE_EN_VITESSE,
  SIEGES,
  VITESSE_MAX,
} from '../plan'
import { PaysageDefilant, Rangee, TunnelDefilant } from './PaysageDefilant'

/** Regard du voyageur assis : souris verrouillée, flèches, doigt ; secousse au démarrage. */
function Regard({ debut, depart, onVerrou }) {
  const camera = useThree((s) => s.camera)
  const regard = useRef({ x: ASSIS.x, z: ASSIS.z, cap: CAP_DEPART, inclinaison: 0 })
  const aPrisLaMain = useRef(false) // le visiteur a bougé le regard : plus de rotation auto
  const prendreLaMain = () => (aPrisLaMain.current = true)
  useRegard(regard, { onVerrou, onTourne: prendreLaMain })
  useDeplacement(regard, { mode: 'assis', onTouche: prendreLaMain })

  useFrame((_, delta) => {
    const r = regard.current
    const dt = Math.min(delta, 0.05)
    // Après la fermeture de la porte, le regard se tourne doucement vers la fenêtre.
    const apresPorte = Date.now() - debut - FERMETURE.debut - FERMETURE.duree
    if (!aPrisLaMain.current && apresPorte > 0)
      r.cap += (CAP_FENETRE - r.cap) * Math.min(1, dt * 1.5)

    // Petite secousse au démarrage (0,6 s).
    let secousse = 0
    if (depart) {
      const s = (Date.now() - depart) / 600
      if (s < 1) secousse = Math.sin(s * 40) * 0.025 * (1 - s)
    }
    camera.position.set(ASSIS.x, ASSIS.y + secousse, ASSIS.z)
    camera.rotation.set(r.inclinaison, r.cap + Math.PI, secousse * 0.5, 'YXZ')
  })
  return null
}

export default function Interieur({ debut, depart, tunnel, onVerrou }) {
  const c = useCouleursArrivee()
  const avance = useRef(0)
  const porte = useRef(null)

  const geometries = useMemo(
    () => ({
      poteau: new CylinderGeometry(0.08, 0.1, 4.5, 6),
      piquet: new BoxGeometry(0.08, 0.9, 0.08),
      tronc: new CylinderGeometry(0.12, 0.16, 1.2, 6),
      feuillage: new ConeGeometry(0.9, 2.4, 7),
      maison: new BoxGeometry(2.4, 2.4, 2),
      toit: new ConeGeometry(1.7, 1.1, 4),
      colline: new SphereGeometry(1, 16, 10),
      mat: new CylinderGeometry(0.15, 0.25, 12, 8),
      pale: new BoxGeometry(0.3, 4.5, 0.08).translate(0, 2.25, 0),
      lampe: new BoxGeometry(1.4, 0.18, 0.1),
      assise: new BoxGeometry(0.7, 0.14, 0.75),
      dossier: new BoxGeometry(0.12, 0.8, 0.75),
    }),
    [],
  )
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries])

  const sieges = SIEGES

  useFrame((_, delta) => {
    // Le train prend de la vitesse en douceur, puis roule à vitesse constante.
    if (depart) {
      const k = Math.min(1, (Date.now() - depart) / MISE_EN_VITESSE)
      avance.current += VITESSE_MAX * k * k * Math.min(delta, 0.05)
    }
    // La porte coulisse et se ferme.
    if (porte.current) {
      const p = Math.min(1, Math.max(0, (Date.now() - debut - FERMETURE.debut) / FERMETURE.duree))
      porte.current.position.x = -2.5 + 1.3 * (1 - p * p * (3 - 2 * p))
    }
  })

  const piliers = FENETRES_PILIERS

  return (
    <>
      <color attach="background" args={[tunnel ? c.fond : c.couchant]} />
      <fog attach="fog" args={[tunnel ? c.fond : c.couchant, tunnel ? 6 : 40, tunnel ? 40 : 160]} />
      <hemisphereLight args={[c.creme, c.terre, tunnel ? 0.35 : 0.8]} />
      <directionalLight position={[-20, 10, -30]} intensity={tunnel ? 0 : 1} color={c.couchant} />
      <pointLight position={[0, 2.2, 0]} intensity={tunnel ? 6 : 4} distance={9} color={c.creme} />

      {/* Wagon */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[12, 0.1, 3]} />
        <meshStandardMaterial color={c.tapis} />
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <boxGeometry args={[12, 0.1, 3]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[0, 2.38, 0]}>
        <boxGeometry args={[11, 0.04, 0.3]} />
        <meshStandardMaterial color={c.creme} emissive={c.creme} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 0.45, -1.5]}>
        <boxGeometry args={[12, 0.9, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[0, 2.1, -1.5]}>
        <boxGeometry args={[12, 0.6, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      {piliers.map(([a, b]) => (
        <mesh key={a} position={[(a + b) / 2, 1.35, -1.5]}>
          <boxGeometry args={[b - a, 0.9, 0.1]} />
          <meshStandardMaterial color={c.creme} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, -1.44]}>
        <boxGeometry args={[12, 0.08, 0.02]} />
        <meshStandardMaterial color={c.rouge} />
      </mesh>
      {/* Mur côté couloir, avec la porte */}
      <mesh position={[2.075, 1.2, 1.5]}>
        <boxGeometry args={[7.85, 2.4, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[-4.575, 1.2, 1.5]}>
        <boxGeometry args={[2.85, 2.4, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[-2.5, 1.05, 1.62]}>
        <planeGeometry args={[1.3, 2.1]} />
        <meshBasicMaterial color={c.quai} side={BackSide} />
      </mesh>
      <mesh ref={porte} position={[-1.2, 1.05, 1.4]}>
        <boxGeometry args={[1.3, 2.1, 0.06]} />
        <meshStandardMaterial color={c.metal} metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Bouts du wagon */}
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]}>
          <boxGeometry args={[0.1, 2.4, 3]} />
          <meshStandardMaterial color={c.bois} />
        </mesh>
      ))}
      <Rangee
        geometrie={geometries.assise}
        couleur={c.rouge}
        positions={sieges.map((s) => ({ ...s, y: 0.5 }))}
      />
      <Rangee
        geometrie={geometries.dossier}
        couleur={c.rouge}
        positions={sieges.map((s) => ({ ...s, x: s.x + 0.35, y: 0.95 }))}
      />

      {tunnel ? (
        <TunnelDefilant avance={avance} c={c} geometries={geometries} />
      ) : (
        <PaysageDefilant avance={avance} c={c} geometries={geometries} />
      )}
      <Regard debut={debut} depart={depart} onVerrou={onVerrou} />
    </>
  )
}
