// Le soufflet et le wagon-musée, derrière la porte du vestibule (idée et décor de mpsabon) :
// murs sombres à moulures dorées, tapis rouge, une vitrine par invention (socle, cloche de
// verre, objet qui tourne, cartel éclairé au mur) et, tout au bout, la porte dorée du casino.
// Les boîtes sont dessinées par lots (instancing, atelier partagé avec le wagon) : le musée
// coûte une trentaine d'appels de dessin. Souvenirs du futur verrouillés : deblocages.js. Monté dès la montée à bord, derrière la porte.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { IcosahedronGeometry, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import Etiquette from '../../../casino/Etiquette'
import { CATEGORIES } from '../../../data/inventions'
import { inventionTraduite } from '../../../i18n/contenus'
import { useTraduction } from '../../../i18n/useTraduction'
import { useLiberer } from '../atelier'
import { prixSuivant, useDebloques } from './deblocages'
import Lot from '../Lot'
import { EXPOSITION, MUSEE, PORTE_CASINO, SOUFFLET, VITRINES } from '../plan'
import { TEXTES_ARRIVEE } from '../textes'
import { melange, textureCartel } from '../textures'

const { x1: X1, x2: X2, z1: Z1, z2: Z2, hauteur: H } = MUSEE
const HAUT_PORTE = 2.4
const TEINTES = ['or', 'rouge', 'violet', 'creme', 'tapis', 'couchant', 'metal']

// Une boîte entre deux coins : { p: centre, s: tailles }.
const boite = (x1, x2, y1, y2, z1, z2) => ({
  p: [(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2],
  s: [x2 - x1, y2 - y1, z2 - z1],
})

function construire() {
  const d = SOUFFLET.demi
  const p = PORTE_CASINO.demi
  const sombre = [
    // Soufflet : un couloir étroit et sombre
    boite(SOUFFLET.x1, SOUFFLET.x2, 2.1, 2.2, -d, d),
    boite(SOUFFLET.x1, SOUFFLET.x2, 0, 2.1, -d - 0.1, -d),
    boite(SOUFFLET.x1, SOUFFLET.x2, 0, 2.1, d, d + 0.1),
    // Musée : plafond, murs latéraux, cloison arrière ouverte sur le soufflet
    boite(X1, X2, H, H + 0.1, Z1, Z2),
    boite(X1, X2, 0, H, Z1 - 0.1, Z1),
    boite(X1, X2, 0, H, Z2, Z2 + 0.1),
    boite(X2, X2 + 0.1, 0, H, Z1, -d),
    boite(X2, X2 + 0.1, 0, H, d, Z2),
    boite(X2, X2 + 0.1, 2.1, H, -d, d),
    // Paroi avant, autour de la porte du casino
    boite(X1 - 0.1, X1, 0, H, Z1, -p),
    boite(X1 - 0.1, X1, 0, H, p, Z2),
    boite(X1 - 0.1, X1, HAUT_PORTE, H, -p, p),
  ]
  const or = [
    // Moulures dorées des deux murs, filet doré au plafond
    ...[Z1 + 0.03, Z2 - 0.03].flatMap((z) => [
      boite(X1, X2, 2.45, 2.5, z - 0.04, z + 0.04),
      boite(X1, X2, 0.15, 0.2, z - 0.04, z + 0.04),
    ]),
    boite(X1, X2, H - 0.05, H, -0.1, 0.1),
    // Encadrement de la porte du casino
    boite(X1 - 0.02, X1 + 0.08, 0, HAUT_PORTE, -p - 0.1, -p),
    boite(X1 - 0.02, X1 + 0.08, 0, HAUT_PORTE, p, p + 0.1),
    boite(X1 - 0.02, X1 + 0.08, HAUT_PORTE - 0.1, HAUT_PORTE, -p - 0.1, p + 0.1),
    // Liseré des socles
    ...VITRINES.map(({ x, z }) => boite(x - 0.52, x + 0.52, 0.9, 0.94, z - 0.37, z + 0.37)),
  ]
  const bois = [
    boite(SOUFFLET.x1, SOUFFLET.x2, -0.1, 0, -d, d),
    boite(X1, X2, -0.1, 0, Z1, Z2),
    ...VITRINES.map(({ x, z }) => boite(x - 0.5, x + 0.5, 0, 0.9, z - 0.35, z + 0.35)),
  ]
  const tapis = [boite(X1, X2, 0, 0.01, -0.75, 0.75)]
  const cloches = VITRINES.map(({ x, z }) => boite(x - 0.4, x + 0.4, 0.94, 1.56, z - 0.3, z + 0.3))
  return { sombre, or, bois, tapis, cloches }
}

/** L'objet exposé tourne doucement sous sa cloche (rien en mouvement réduit). */
function ObjetTournant({ position, geometrie, materiau, reduit }) {
  const ref = useRef(null)
  useFrame((_, delta) => {
    if (ref.current && !reduit) ref.current.rotation.y += Math.min(delta, 0.05) * 0.8
  })
  return <mesh ref={ref} geometry={geometrie} material={materiau} position={position} />
}

export default function WagonMusee({ c, atelier, reduit }) {
  const { geo, mat } = atelier
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const e = useMemo(() => construire(), [])

  const ressources = useMemo(() => {
    const objet = new IcosahedronGeometry(0.17, 0)
    const teintes = TEINTES.map(
      (nom) =>
        new MeshStandardMaterial({
          color: c[nom],
          emissive: c[nom],
          emissiveIntensity: 0.45,
          metalness: 0.3,
          roughness: 0.35,
        }),
    )
    const lumiere = new MeshBasicMaterial({ color: melange(c.or, c.creme, 0.4), toneMapped: false })
    const verre = new MeshStandardMaterial({
      color: c.creme,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
    // Souvenir du futur encore verrouillé : un objet flou, sans couleur.
    const flou = new MeshStandardMaterial({
      color: c.creme,
      transparent: true,
      opacity: 0.35,
      roughness: 1,
    })
    return { objet, teintes, lumiere, verre, flou }
  }, [c])
  useLiberer(
    useMemo(
      () => [
        ressources.objet,
        ...ressources.teintes,
        ressources.lumiere,
        ressources.verre,
        ressources.flou,
      ],
      [ressources],
    ),
  )
  const debloques = useDebloques()

  // Un cartel éclairé par vitrine, dans la langue de l'interface. Souvenir du futur verrouillé :
  // cadenas, nom et année seulement, et le prix pour le débloquer.
  const cartels = useMemo(
    () =>
      EXPOSITION.map(({ inv }) => {
        const traduite = inventionTraduite(inv, langue)
        const verrou = inv.fiction && !debloques.has(inv.id)
        const map = textureCartel(c, {
          symbole: verrou ? '🔒' : (CATEGORIES[inv.categorie]?.symbole ?? '✨'),
          annee: traduite.annee,
          nom: traduite.nom.texte,
          resume: verrou ? t('musee.verrouCartel', { prix: prixSuivant() }) : traduite.resume.texte,
          mention: inv.fiction ? t('train.futur') : t('train.reel'),
          fiction: inv.fiction,
        })
        return new MeshStandardMaterial({
          map,
          emissiveMap: map,
          emissive: '#ffffff',
          emissiveIntensity: 0.45,
        })
      }),
    [c, t, langue, debloques],
  )
  useLiberer(useMemo(() => cartels.flatMap((m) => [m.map, m]), [cartels]))

  const categories = Object.keys(CATEGORIES)
  const teinte = (inv) =>
    ressources.teintes[categories.indexOf(inv.categorie) % TEINTES.length] ?? ressources.teintes[0]

  return (
    <group>
      <Lot geometrie={geo.cube} materiau={mat.sombre} elements={e.sombre} />
      <Lot geometrie={geo.cube} materiau={mat.or} elements={e.or} />
      <Lot geometrie={geo.cube} materiau={mat.bois} elements={e.bois} />
      <Lot geometrie={geo.cube} materiau={mat.rouge} elements={e.tapis} />
      <Lot geometrie={geo.cube} materiau={ressources.verre} elements={e.cloches} />

      {EXPOSITION.map(({ inv, vitrine }, i) => (
        <group key={inv.id}>
          <ObjetTournant
            position={[vitrine.x, 1.22, vitrine.z]}
            geometrie={ressources.objet}
            materiau={inv.fiction && !debloques.has(inv.id) ? ressources.flou : teinte(inv)}
            reduit={reduit}
          />
          <mesh
            geometry={geo.plan}
            material={cartels[i]}
            position={[vitrine.x, 1.75, vitrine.cote * (Z2 - 0.06)]}
            rotation-y={vitrine.cote > 0 ? Math.PI : 0}
            scale={[0.9, 1.18, 1]}
          />
        </group>
      ))}

      {/* La porte du casino : la lumière dorée de la salle derrière le cadre */}
      <mesh
        geometry={geo.plan}
        material={ressources.lumiere}
        position={[X1 - 0.12, HAUT_PORTE / 2, 0]}
        rotation-y={Math.PI / 2}
        scale={[PORTE_CASINO.demi * 2, HAUT_PORTE, 1]}
      />
      <pointLight position={[X1 + 0.8, 1.8, 0]} intensity={3} distance={5} color={c.or} />
      {/* Une seule lumière au plafond : chaque lumière coûte sur tous les pixels du train. */}
      <pointLight
        position={[(X1 + X2) / 2, H - 0.3, 0]}
        intensity={7}
        distance={11}
        color={c.creme}
      />

      <Etiquette
        texte={t('train.musee')}
        position={[SOUFFLET.x1 - 0.2, 2.3, 0]}
        hauteur={0.22}
        distanceCachee={1}
        distanceVisible={2}
      />
      <Etiquette
        texte={t('train.casino')}
        position={[X1 + 0.1, 2.6, 0]}
        hauteur={0.26}
        distanceCachee={1.2}
        distanceVisible={2.5}
      />
    </group>
  )
}
