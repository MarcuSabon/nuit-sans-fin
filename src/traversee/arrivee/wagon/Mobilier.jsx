// Mobilier du wagon : sièges 2 + 2 en tissu (assise, dossier incliné, appuie-tête crème,
// pied), tables entre les rangées face à face et leurs petites lampes. Tout en instancing :
// 48 sièges et 12 tables coûtent une poignée d'appels de dessin.
import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { SIEGES, TABLES } from '../plan'
import { nuance, textureTissu } from '../textures'

function construire() {
  const assises = []
  const dossiers = []
  const appuieTetes = []
  const pieds = []
  for (const { x, z, sens } of SIEGES) {
    assises.push({ p: [x, 0.46, z], s: [0.5, 0.13, 0.48] })
    // Le dossier est derrière le siège (côté opposé à la table) et penche un peu en arrière.
    dossiers.push({ p: [x - sens * 0.27, 0.9, z], s: [0.1, 0.78, 0.48], r: [0, 0, sens * 0.1] })
    appuieTetes.push({ p: [x - sens * 0.31, 1.34, z], s: [0.12, 0.2, 0.34], r: [0, 0, sens * 0.1] })
    pieds.push({ p: [x, 0.2, z], s: [0.36, 0.4, 0.3] })
  }
  const plateaux = TABLES.map(({ x, z }) => ({ p: [x, 0.74, z], s: [0.62, 0.04, 0.98] }))
  const supports = TABLES.map(({ x, z }) => ({
    p: [x, 0.37, z + Math.sign(z) * 0.3],
    s: [0.08, 0.74, 0.08],
  }))
  // Petite lampe côté fenêtre : un pied doré, un abat-jour lumineux.
  const piedsLampe = TABLES.map(({ x, z }) => ({
    p: [x, 0.82, z + Math.sign(z) * 0.36],
    s: [0.03, 0.12, 0.03],
  }))
  const abatJours = TABLES.map(({ x, z }) => ({
    p: [x, 0.92, z + Math.sign(z) * 0.36],
    s: [0.05, 0.07, 0.05],
  }))
  return { assises, dossiers, appuieTetes, pieds, plateaux, supports, piedsLampe, abatJours }
}

export default function Mobilier({ c, atelier }) {
  const { geo, mat } = atelier
  const e = useMemo(() => construire(), [])
  const materiaux = useMemo(() => {
    const tissu = textureTissu(nuance(c.rouge, -0.1), c.or, [2, 2])
    return {
      tissu: new MeshStandardMaterial({ map: tissu, roughness: 0.95 }),
      appuieTete: new MeshStandardMaterial({ color: c.creme, roughness: 0.9 }),
      textures: [tissu],
    }
  }, [c])
  useLiberer(useMemo(() => Object.values(materiaux).flat(), [materiaux]))
  // Dossiers et assises partagent le tissu : un seul lot.
  const tissu = useMemo(() => [...e.assises, ...e.dossiers], [e])
  const metal = useMemo(() => [...e.pieds, ...e.supports], [e])
  const or = useMemo(() => e.piedsLampe, [e])

  return (
    <group>
      <Lot geometrie={geo.cube} materiau={materiaux.tissu} elements={tissu} />
      <Lot geometrie={geo.cube} materiau={materiaux.appuieTete} elements={e.appuieTetes} />
      <Lot geometrie={geo.cube} materiau={mat.acier} elements={metal} />
      <Lot geometrie={geo.cube} materiau={mat.bois} elements={e.plateaux} />
      <Lot geometrie={geo.cylindre} materiau={mat.or} elements={or} />
      <Lot geometrie={geo.cylindre} materiau={mat.lampe} elements={e.abatJours} />
    </group>
  )
}
