// La navette à quai et sa voie : trois voitures (queue, porte ouverte, tête au nez arrondi),
// fenêtres éclairées avec des silhouettes de passagers, bogies et roues, équipements de toit,
// soufflets entre les voitures, bande décorative et inscription « La Navette des Inventions »
// (aucune marque réelle). Dessous : ballast, traverses et rails jusqu'au tunnel.
// Presque tout passe par <Lot> : une boîte de même couleur = une instance, un seul appel.
import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { FACE_TRAIN as F, Z_TRAIN as Z } from '../plan'
import { textureInscription } from '../textures'

const VOITURES = [
  { x: -10, role: 'queue' },
  { x: 0, role: 'porte' },
  { x: 10, role: 'tete' },
]
const FENETRES = [-3.4, -1.7, 1.7, 3.4]
const BOGIES = [-3.3, 3.3]
const BAS = 0.5 // bas de la caisse
const HAUT = 3.5 // toit
const Y_FENETRE = 2.45
// Fenêtres où l'on voit un passager (voiture, fenêtre, décalage) : pas toutes, c'est le soir.
const PASSAGERS = [
  [0, 0, 0.2],
  [0, 2, -0.15],
  [0, 3, 0.1],
  [1, 1, 0.15],
  [1, 3, -0.2],
  [2, 0, -0.1],
  [2, 1, 0.25],
  [2, 3, 0],
]
const DEBUT_VOIE = -80
const FIN_VOIE = 61 // le portail du tunnel

function construire() {
  const b = {
    caisses: [],
    sombre: [],
    vitres: [],
    rouge: [],
    or: [],
    metal: [],
    roues: [],
    passagers: [],
    inscriptions: [],
    phares: [],
    feux: [],
    traverses: [],
  }
  const yCaisse = (BAS + HAUT) / 2
  VOITURES.forEach(({ x, role }, v) => {
    b.caisses.push({ p: [x, yCaisse, Z] })
    // Fenêtres : cadre sombre, intérieur éclairé.
    for (const fx of FENETRES) {
      b.sombre.push({ p: [x + fx, Y_FENETRE, F + 0.01], s: [1.3, 0.84, 0.03] })
      b.vitres.push({ p: [x + fx, Y_FENETRE, F + 0.025], s: [1.2, 0.74, 0.03] })
    }
    // Bande rouge et filet doré, de part et d'autre de la porte.
    for (const cote of [-1, 1]) {
      b.rouge.push({ p: [x + cote * 2.7, 1.3, F + 0.012], s: [3.9, 0.24, 0.03] })
      b.or.push({ p: [x + cote * 2.7, 1.5, F + 0.012], s: [3.9, 0.05, 0.03] })
    }
    b.inscriptions.push({ p: [x - 2.55, 1.8, F + 0.03], s: [2.6, 0.325, 1] })
    // Porte : fermée (métal sombre) ou ouverte (intérieur éclairé, cadre doré, marche).
    if (role === 'porte') {
      b.sombre.push({ p: [x, 1.65, F + 0.005], s: [1.5, 2.4, 0.02] })
      b.vitres.push({ p: [x, 1.62, F + 0.02], s: [1.3, 2.25, 0.03] })
      b.or.push({ p: [x, 2.85, F + 0.03], s: [1.5, 0.08, 0.04] })
      for (const cote of [-1, 1])
        b.or.push({ p: [x + cote * 0.72, 1.67, F + 0.03], s: [0.06, 2.35, 0.04] })
      b.metal.push({ p: [x, 0.3, F + 0.25], s: [1.4, 0.08, 0.5] })
    } else {
      b.sombre.push({ p: [x, 1.65, F + 0.01], s: [1.2, 2.3, 0.03] })
      b.or.push({ p: [x + 0.4, 1.6, F + 0.03], s: [0.04, 0.35, 0.03] }) // poignée
    }
    // Dessous : jupe, bogies, roues (côté quai).
    b.sombre.push({ p: [x, BAS - 0.05, Z], s: [8.6, 0.2, 2.6] })
    for (const bx of BOGIES) {
      b.sombre.push({ p: [x + bx, 0.25, F - 0.12], s: [2.8, 0.3, 0.14] })
      for (const rx of [-0.85, 0.85]) {
        b.roues.push({
          p: [x + bx + rx, -0.08, F - 0.22],
          s: [0.42, 0.1, 0.42],
          r: [Math.PI / 2, 0, 0],
        })
      }
    }
    // Toit : blocs de climatisation ; pantographe sur la voiture de tête.
    for (const cote of [-1, 1])
      b.metal.push({ p: [x + cote * 2.4, HAUT + 0.12, Z], s: [1.8, 0.3, 1.3] })
    if (role === 'tete') {
      b.metal.push({ p: [x, HAUT + 0.35, Z], s: [0.08, 0.7, 0.08], r: [0, 0, 0.6] })
      b.metal.push({ p: [x + 0.35, HAUT + 0.6, Z], s: [0.08, 0.7, 0.08], r: [0, 0, -0.6] })
      b.metal.push({ p: [x + 0.2, HAUT + 0.92, Z], s: [1.2, 0.05, 0.6] })
    }
    // Feux rouges à l'arrière du train.
    if (role === 'queue') {
      for (const cote of [-1, 1])
        b.feux.push({ p: [x - 4.83, 1.1, Z + cote * 1.0], s: [0.05, 0.2, 0.32] })
    }
    // Passagers : une tête et des épaules, en ombre chinoise derrière la vitre.
    for (const [voiture, fenetre, dx] of PASSAGERS) {
      if (voiture !== v) continue
      const px = x + FENETRES[fenetre] + dx
      b.passagers.push({ p: [px, Y_FENETRE, F + 0.045], s: [0.12, 0.14, 0.02] })
      b.passagers.push({ p: [px, Y_FENETRE - 0.27, F + 0.045], s: [0.24, 0.11, 0.02] })
    }
  })
  // Soufflets entre les voitures.
  for (const x of [-5, 5]) b.sombre.push({ p: [x, 1.95, Z], s: [0.5, 2.6, 2.5] })
  // Phares de la voiture de tête.
  for (const cote of [-1, 1]) b.phares.push({ p: [15.82, 1.25, Z + cote * 0.62], s: 0.13 })
  // La voie : traverses tous les 75 cm, deux rails.
  for (let x = DEBUT_VOIE; x < FIN_VOIE; x += 0.75) {
    b.traverses.push({ p: [x, -0.68, Z], s: [0.24, 0.12, 2.5] })
  }
  const milieu = (DEBUT_VOIE + FIN_VOIE) / 2
  const longueur = FIN_VOIE - DEBUT_VOIE
  for (const cote of [-1, 1])
    b.metal.push({ p: [milieu, -0.56, Z + cote * 0.72], s: [longueur, 0.12, 0.08] })
  b.ballast = [{ p: [milieu, -1, Z], s: [longueur, 0.5, 3.6] }]
  return b
}

export default function Navette({ c, atelier, inscription }) {
  const { geo, mat } = atelier
  const b = useMemo(() => construire(), [])
  const caisse = useMemo(() => new RoundedBoxGeometry(9.6, HAUT - BAS, 3, 3, 0.55), [])
  const texture = useMemo(() => textureInscription(inscription, c.rouge), [inscription, c])
  const inscrite = useMemo(
    () => new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.5 }),
    [texture],
  )
  useLiberer(caisse)
  useLiberer(texture)
  useLiberer(inscrite)

  return (
    <group>
      <Lot geometrie={caisse} materiau={mat.caisse} elements={b.caisses} />
      {/* Nez arrondi et pare-brise de la voiture de tête */}
      <mesh
        geometry={geo.sphere}
        material={mat.caisse}
        position={[14.5, 2, Z]}
        scale={[1.7, 1.45, 1.48]}
      />
      <mesh
        geometry={geo.sphere}
        material={mat.sombre}
        position={[14.75, 2.75, Z]}
        scale={[1.55, 0.5, 1.2]}
      />
      <Lot geometrie={geo.cube} materiau={mat.sombre} elements={b.sombre} />
      <Lot geometrie={geo.cube} materiau={mat.vitreTrain} elements={b.vitres} />
      <Lot geometrie={geo.cube} materiau={mat.rouge} elements={b.rouge} />
      <Lot geometrie={geo.cube} materiau={mat.or} elements={b.or} />
      <Lot geometrie={geo.cube} materiau={mat.metal} elements={b.metal} />
      <Lot geometrie={geo.cube} materiau={mat.feu} elements={b.feux} />
      <Lot geometrie={geo.sphere} materiau={mat.lampe} elements={b.phares} />
      <Lot geometrie={geo.sphere} materiau={mat.silhouette} elements={b.passagers} />
      <Lot geometrie={geo.cylindre} materiau={mat.acier} elements={b.roues} />
      <Lot geometrie={geo.cube} materiau={mat.traverse} elements={b.traverses} />
      <Lot geometrie={geo.cube} materiau={mat.ballast} elements={b.ballast} />
      <Lot geometrie={geo.plan} materiau={inscrite} elements={b.inscriptions} />
      {/* Lumière de la porte ouverte (une des trois vraies lumières du quai) */}
      <pointLight position={[0, 1.6, F + 1.2]} intensity={5} distance={6} color={c.or} />
    </group>
  )
}
