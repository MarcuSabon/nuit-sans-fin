// La gare de Coquelles autour du quai : sol (carrelage, bande blanche, bande podotactile),
// marquise (poutres tous les 4 m, piliers en fonte, verrière), façade du bâtiment voyageurs
// (briques, fenêtres et portes éclairées, nom de la gare, horloge à l'heure réelle, affiches
// du Casino des Inventions), tableau des départs, lampadaires et leurs flaques de lumière,
// bancs, poubelles, distributeur, cabine du contrôle britannique.
// Les flaques de lumière sont des disques transparents : deux vraies lumières seulement.
// Découpée en : structureGare.js (boîtes du décor), Horloge, TableauDeparts, Affiches.
import { useMemo } from 'react'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { DISTRIBUTEUR, HAUT_MARQUISE, NOM_GARE, Z_FACADE as ZF, Z_TRAIN } from '../plan'
import {
  melange,
  nuance,
  textureBriques,
  textureCarrelage,
  textureDistributeur,
  textureNom,
  texturePodotactile,
} from '../textures'
import Affiches from './Affiches'
import Horloge from './Horloge'
import { construireGare, LONGUEUR } from './structureGare'
import TableauDeparts from './TableauDeparts'

export default function Gare({ c, atelier, t, langue }) {
  const { geo, mat } = atelier
  const b = useMemo(() => construireGare(), [])
  const textures = useMemo(
    () => ({
      carrelage: textureCarrelage(c.quai, [LONGUEUR / 2, 3.15]),
      podotactile: texturePodotactile(c.train, [LONGUEUR / 0.4, 1]),
      briques: textureBriques(melange(c.rouge, c.bois, 0.45), nuance(c.creme, -0.35), [
        LONGUEUR / 2,
        6.6,
      ]),
      nom: textureNom('COQUELLES', c.or, c.fond),
      distributeur: textureDistributeur(c),
    }),
    [c],
  )
  useLiberer(useMemo(() => Object.values(textures), [textures]))

  return (
    <group>
      {/* Le quai : dalle carrelée, bande blanche au bord, bande podotactile jaune. */}
      <mesh position={[0, -0.5, 3.15]} scale={[LONGUEUR, 1, 6.3]} geometry={geo.cube}>
        <meshStandardMaterial map={textures.carrelage} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.004, 0.09]} rotation-x={-Math.PI / 2} scale={[LONGUEUR, 0.16, 1]}>
        <planeGeometry />
        <meshStandardMaterial color={c.creme} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.005, 0.7]} rotation-x={-Math.PI / 2} scale={[LONGUEUR, 0.4, 1]}>
        <planeGeometry />
        <meshStandardMaterial map={textures.podotactile} roughness={0.7} />
      </mesh>

      {/* Façade en briques et grandes lettres de la gare */}
      <mesh position={[0, 3.3, ZF + 0.25]} scale={[LONGUEUR, 6.6, 0.5]} geometry={geo.cube}>
        <meshStandardMaterial map={textures.briques} roughness={0.9} />
      </mesh>
      <mesh
        position={[NOM_GARE.x, NOM_GARE.y, ZF - 0.04]}
        rotation-y={Math.PI}
        scale={[7.2, 1.125, 1]}
      >
        <planeGeometry />
        <meshBasicMaterial map={textures.nom} transparent toneMapped={false} />
      </mesh>
      <Horloge c={c} atelier={atelier} />
      <Affiches c={c} atelier={atelier} t={t} langue={langue} />

      {/* Distributeur de boissons */}
      <mesh
        geometry={geo.cube}
        material={mat.rouge}
        position={[DISTRIBUTEUR.x, 0.98, DISTRIBUTEUR.z]}
        scale={[0.95, 1.95, 0.6]}
      />
      <mesh
        position={[DISTRIBUTEUR.x - 0.08, 1.2, DISTRIBUTEUR.z - 0.31]}
        rotation-y={Math.PI}
        scale={[0.62, 0.93, 1]}
      >
        <planeGeometry />
        <meshBasicMaterial map={textures.distributeur} toneMapped={false} />
      </mesh>

      {/* Verrière de la marquise, légèrement lumineuse */}
      <mesh
        geometry={geo.plan}
        material={mat.verriere}
        position={[0, HAUT_MARQUISE + 0.48, (Z_TRAIN + ZF) / 2]}
        rotation-x={-Math.PI / 2}
        scale={[42, ZF - Z_TRAIN, 1]}
      />

      <Lot geometrie={geo.cube} materiau={mat.fonte} elements={b.fonte} />
      <Lot geometrie={geo.cylindre} materiau={mat.fonte} elements={b.poteaux} />
      <Lot geometrie={geo.cube} materiau={mat.sombre} elements={b.sombre} />
      <Lot geometrie={geo.cube} materiau={mat.vitre} elements={b.vitres} />
      <Lot geometrie={geo.cube} materiau={mat.creme} elements={b.creme} />
      <Lot geometrie={geo.cube} materiau={mat.or} elements={b.or} />
      <Lot geometrie={geo.cube} materiau={mat.metal} elements={b.metal} />
      <Lot geometrie={geo.cube} materiau={mat.bois} elements={b.bois} />
      <Lot geometrie={geo.sphere} materiau={mat.lampe} elements={b.lanternes} />
      <Lot geometrie={geo.cylindre} materiau={mat.fonte} elements={b.poubelles} />
      <Lot geometrie={geo.cylindre} materiau={mat.metal} elements={b.couvercles} />
      <Lot geometrie={geo.disque} materiau={mat.halo} elements={b.halos} />

      <TableauDeparts c={c} langue={langue} />

      {/* Deux vraies lumières chaudes sous la marquise (la troisième est à la porte). */}
      <pointLight position={[-8, 4, 3.2]} intensity={14} distance={14} color={c.or} />
      <pointLight position={[7, 4, 3.2]} intensity={14} distance={14} color={c.or} />
    </group>
  )
}
