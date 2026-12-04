// Mémo en 3D : une fée façon Navi (Zelda: Ocarina of Time), mais en forme de petit mur en
// briques (modèle Kenney Mini Dungeon) muni d'ailes lumineuses. Elle suit le visiteur en vol
// stationnaire devant lui, vient se placer droit devant son regard quand on l'appelle (touche M),
// et brille davantage lorsqu'on la vise pour discuter.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, Shape, ShapeGeometry } from 'three'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'
import { DEPART } from './deplacement'
import Etiquette from './Etiquette'
import { cibleFee } from './fee'
import { useModele } from './modeles'
import { useCouleursCasino } from './useCouleursCasino'

/** Crée une géométrie d'aile de fée low-poly ancrée à x = 0 (charnière sur le mur). */
function creerGeometrieAile(largeur, hauteur, superieure) {
  const forme = new Shape()
  forme.moveTo(0, 0)
  if (superieure) {
    forme.lineTo(largeur * 0.45, hauteur * 0.72)
    forme.lineTo(largeur, hauteur * 0.92)
    forme.lineTo(largeur * 0.82, hauteur * 0.22)
    forme.lineTo(largeur * 0.32, -hauteur * 0.12)
  } else {
    forme.lineTo(largeur * 0.78, -hauteur * 0.08)
    forme.lineTo(largeur * 0.92, -hauteur * 0.72)
    forme.lineTo(largeur * 0.35, -hauteur * 0.85)
    forme.lineTo(0, -hauteur * 0.25)
  }
  forme.closePath()
  return new ShapeGeometry(forme)
}

export default function FeeMascotte({
  positionRef,
  feePosRef,
  appelee,
  appelId,
  survol,
  bloque,
  visible = true,
}) {
  const c = useCouleursCasino()
  const invalidate = useThree((s) => s.invalidate)
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const mur = useModele('murBrique')

  const groupe = useRef(null)
  const aileGauche = useRef(null)
  const aileDroite = useRef(null)
  const etincelles = useRef(null)

  const geoAileHaute = useMemo(() => creerGeometrieAile(0.17, 0.14, true), [])
  const geoAileBasse = useMemo(() => creerGeometrieAile(0.11, 0.1, false), [])

  useEffect(() => {
    return () => {
      geoAileHaute.dispose()
      geoAileBasse.dispose()
    }
  }, [geoAileHaute, geoAileBasse])

  // Position initiale devant le visiteur au départ.
  const depart = cibleFee(DEPART.x, DEPART.z, DEPART.cap, false)
  const etat = useRef({
    x: depart.x,
    y: depart.y,
    z: depart.z,
    phase: 0,
    dernierAppel: appelId,
  })

  // Relance le rendu quand la fée est appelée, survolée ou redevient active.
  useEffect(() => {
    invalidate()
  }, [appelee, appelId, survol, bloque, visible, invalidate])

  useFrame((_, delta) => {
    const g = groupe.current
    if (!g || !visible) {
      if (feePosRef) feePosRef.current = null
      return
    }
    const e = etat.current
    const dt = Math.min(delta, 0.05)
    const visiteur = positionRef.current ?? DEPART
    const cible = cibleFee(visiteur.x, visiteur.z, visiteur.cap, appelee)

    // Si un nouvel appel vient d'être déclenché en mouvement réduit, placement immédiat.
    const nouvelAppel = e.dernierAppel !== appelId
    e.dernierAppel = appelId
    const lissage = mouvementReduit || nouvelAppel ? 1 : Math.min(1, dt * (appelee ? 8 : 3.8))
    e.x += (cible.x - e.x) * lissage
    e.y += (cible.y - e.y) * lissage
    e.z += (cible.z - e.z) * lissage

    // Vol stationnaire sinusoïdal et battement d'ailes (coupés en mouvement réduit).
    if (!mouvementReduit && !bloque) e.phase += dt
    const flottement = mouvementReduit ? 0 : Math.sin(e.phase * 3.1) * 0.045
    const yCourant = e.y + flottement

    g.position.set(e.x, yCourant, e.z)
    // La fée se tourne toujours face au visiteur.
    g.rotation.y = Math.atan2(visiteur.x - e.x, visiteur.z - e.z)

    // Battement des ailes façon Navi (rapide et léger).
    const angleAile = mouvementReduit ? 0.35 : 0.35 + Math.sin(e.phase * 18) * 0.42
    if (aileGauche.current) aileGauche.current.rotation.y = angleAile
    if (aileDroite.current) aileDroite.current.rotation.y = -angleAile

    // Petites étincelles qui gravitent doucement autour du mur-fée.
    if (etincelles.current && !mouvementReduit) {
      etincelles.current.rotation.y = e.phase * 1.4
      etincelles.current.rotation.z = Math.sin(e.phase * 1.1) * 0.25
    }

    if (feePosRef) feePosRef.current = { x: e.x, y: yCourant, z: e.z }

    // Sobriété : on ne redemande d'images que si la fée bouge ou vole activement hors pause.
    const loin = Math.hypot(cible.x - e.x, cible.y - e.y, cible.z - e.z) > 0.015
    if (!bloque && (!mouvementReduit || loin)) invalidate()
  })

  if (!visible) return null

  const couleurAura = survol || appelee ? c.or : c.creme
  const intensiteAura = survol ? 3.2 : appelee ? 2.4 : 1.4

  return (
    <group ref={groupe}>
      {/* Corps : mur en briques low-poly (Kenney Mini Dungeon), recentré verticalement */}
      <group position={[0, -0.08, 0]}>
        <primitive object={mur} />
      </group>

      {/* Halo lumineux façon Navi */}
      <pointLight
        position={[0, 0.03, 0.12]}
        color={couleurAura}
        intensity={intensiteAura}
        distance={2.5}
      />

      {/* Aile droite (paires haute + basse) */}
      <group ref={aileDroite} position={[0.075, 0.02, -0.03]}>
        <mesh geometry={geoAileHaute}>
          <meshStandardMaterial
            color={c.creme}
            emissive={couleurAura}
            emissiveIntensity={survol || appelee ? 0.9 : 0.5}
            transparent
            opacity={0.78}
            side={DoubleSide}
          />
        </mesh>
        <mesh geometry={geoAileBasse} position={[0, -0.02, 0]}>
          <meshStandardMaterial
            color={c.creme}
            emissive={c.or}
            emissiveIntensity={survol || appelee ? 0.75 : 0.4}
            transparent
            opacity={0.68}
            side={DoubleSide}
          />
        </mesh>
      </group>

      {/* Aile gauche (miroir sur X) */}
      <group ref={aileGauche} position={[-0.075, 0.02, -0.03]} scale={[-1, 1, 1]}>
        <mesh geometry={geoAileHaute}>
          <meshStandardMaterial
            color={c.creme}
            emissive={couleurAura}
            emissiveIntensity={survol || appelee ? 0.9 : 0.5}
            transparent
            opacity={0.78}
            side={DoubleSide}
          />
        </mesh>
        <mesh geometry={geoAileBasse} position={[0, -0.02, 0]}>
          <meshStandardMaterial
            color={c.creme}
            emissive={c.or}
            emissiveIntensity={survol || appelee ? 0.75 : 0.4}
            transparent
            opacity={0.68}
            side={DoubleSide}
          />
        </mesh>
      </group>

      {/* Poussière de fée (3 éclats low-poly en orbite) */}
      <group ref={etincelles}>
        {[
          [0.16, 0.11, 0.08],
          [-0.17, -0.07, 0.07],
          [0.04, 0.16, -0.11],
        ].map(([px, py, pz], i) => (
          <mesh key={i} position={[px, py, pz]}>
            <octahedronGeometry args={[0.014, 0]} />
            <meshBasicMaterial color={i === 0 ? c.or : c.creme} />
          </mesh>
        ))}
      </group>

      <Etiquette texte="Mémo" position={[0, 0.24, 0]} hauteur={0.09} />
    </group>
  )
}
