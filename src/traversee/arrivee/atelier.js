// Atelier du quai : géométries et matériaux partagés par tout le décor (Gare, Navette,
// Paysage, Vie). Créés une fois, libérés quand on quitte le quai. Les couleurs viennent de la
// charte (useCouleursArrivee) ; aucun matériau n'est créé par objet.
import { useEffect, useMemo } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
} from 'three'
import { melange, nuance, textureHalo } from './textures'

export function useAtelier(c) {
  const atelier = useMemo(() => {
    const disque = new CircleGeometry(1, 32)
    disque.rotateX(-Math.PI / 2) // à plat sur le sol
    const geo = {
      cube: new BoxGeometry(1, 1, 1),
      cylindre: new CylinderGeometry(1, 1, 1, 16),
      sphere: new SphereGeometry(1, 16, 12),
      disque,
      plan: new PlaneGeometry(1, 1),
    }
    const halo = textureHalo()
    const standard = (couleur, options = {}) =>
      new MeshStandardMaterial({ color: couleur, roughness: 0.7, ...options })
    const mat = {
      fonte: standard(c.tapis, { roughness: 0.5, metalness: 0.35 }), // fonte peinte en vert
      metal: standard(c.metal, { roughness: 0.4, metalness: 0.5 }),
      acier: standard(nuance(c.metal, -0.55), { roughness: 0.45, metalness: 0.6 }),
      sombre: standard(c.fond, { roughness: 0.8 }),
      bois: standard(c.bois, { roughness: 0.8 }),
      creme: standard(c.creme, { roughness: 0.5 }),
      caisse: standard(c.creme, { roughness: 0.35, metalness: 0.15 }),
      rouge: standard(c.rouge, { roughness: 0.5 }),
      or: standard(c.or, { roughness: 0.35, metalness: 0.6 }),
      violet: standard(c.violet, { roughness: 0.5 }),
      ballast: standard(c.tunnel, { roughness: 1 }),
      traverse: standard(nuance(c.quai, -0.35), { roughness: 0.9 }),
      sol: standard(nuance(c.colline, -0.5), { roughness: 1 }),
      // Vitres éclairées de l'intérieur : façade (lumière chaude) et navette (plus ambrée).
      vitre: standard(melange(c.or, c.creme, 0.5), {
        emissive: melange(c.or, c.creme, 0.3),
        emissiveIntensity: 0.55,
      }),
      vitreTrain: standard(melange(c.or, c.creme, 0.3), {
        emissive: melange(c.or, c.couchant, 0.3),
        emissiveIntensity: 0.5,
      }),
      // Passagers vus à contre-jour derrière les vitres.
      silhouette: standard(melange(c.fond, c.bois, 0.45), { roughness: 1 }),
      // Ampoules et phares : toujours pleinement allumés.
      lampe: new MeshBasicMaterial({ color: melange(c.creme, c.or, 0.25), toneMapped: false }),
      feu: new MeshBasicMaterial({ color: nuance(c.rouge, 0.15), toneMapped: false }),
      verriere: standard(c.creme, {
        emissive: melange(c.or, c.creme, 0.5),
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        side: DoubleSide,
      }),
      // Flaques de lumière chaude au sol : un disque transparent, sans vraie lumière.
      halo: new MeshBasicMaterial({
        map: halo,
        color: c.or,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
      pigeon: standard(c.metal, { roughness: 0.9 }),
      tetePigeon: standard(c.tunnel, { roughness: 0.9 }),
      // Collines au loin : silhouettes sombres, hors du brouillard.
      colline: new MeshStandardMaterial({
        color: nuance(c.colline, -0.45),
        roughness: 1,
        fog: false,
      }),
    }
    return { geo, mat, textures: [halo] }
  }, [c])

  useEffect(
    () => () => {
      Object.values(atelier.geo).forEach((g) => g.dispose())
      Object.values(atelier.mat).forEach((m) => m.dispose())
      atelier.textures.forEach((t) => t.dispose())
    },
    [atelier],
  )
  return atelier
}

/** Libère une texture (ou une liste) quand elle change ou quand on quitte le quai. */
export function useLiberer(objets) {
  useEffect(() => () => [objets].flat().forEach((o) => o?.dispose()), [objets])
}

const outil = new Object3D()

/** Place l'instance i d'un InstancedMesh : p = position, s = échelle (nombre ou [x, y, z]), r = rotation. */
export function placer(mesh, i, { p = [0, 0, 0], s = 1, r = [0, 0, 0] }) {
  outil.position.set(...p)
  if (typeof s === 'number') outil.scale.setScalar(s)
  else outil.scale.set(...s)
  outil.rotation.set(...r)
  outil.updateMatrix()
  mesh.setMatrixAt(i, outil.matrix)
}
