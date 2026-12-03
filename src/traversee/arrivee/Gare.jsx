// La gare de Coquelles autour du quai : sol (carrelage, bande blanche, bande podotactile),
// marquise (poutres tous les 4 m, piliers en fonte, verrière), façade du bâtiment voyageurs
// (briques, fenêtres et portes éclairées, nom de la gare, horloge à l'heure réelle, affiches
// du Casino des Inventions), tableau des départs, lampadaires et leurs flaques de lumière,
// bancs, poubelles, distributeur, cabine du contrôle britannique.
// Les flaques de lumière sont des disques transparents : deux vraies lumières seulement.
import { useEffect, useMemo, useState } from 'react'
import { MeshStandardMaterial } from 'three'
import { INVENTIONS } from '../../data/inventions'
import { inventionTraduite } from '../../i18n/contenus'
import { useLiberer } from './atelier'
import Lot from './Lot'
import {
  AFFICHES,
  BANCS,
  CABINE,
  DISTRIBUTEUR,
  HAUT_MARQUISE,
  HORLOGE,
  LAMPADAIRES,
  NOM_GARE,
  OUVERTURES,
  PILIERS,
  POUBELLES,
  POUTRES,
  TABLEAU,
  Z_FACADE as ZF,
  Z_TRAIN,
} from './plan'
import {
  textureAffiche,
  textureBriques,
  textureCadran,
  textureCarrelage,
  textureDistributeur,
  textureNom,
  texturePodotactile,
  textureTableau,
  melange,
  nuance,
} from './textures'

const LONGUEUR = 48 // quai et façade, plus longs que la zone où l'on marche
const BASCULE_TABLEAU = 10_000 // une ligne du tableau change de langue toutes les 10 s
const ANGLE_CONSOLE = Math.PI / 4

/** Quatre inventions pour les affiches : les plus récentes du catalogue. */
function inventionsAffichees() {
  return [...INVENTIONS].sort((a, b) => b.annee - a.annee).slice(0, AFFICHES.length)
}

function construire() {
  const b = { fonte: [], sombre: [], vitres: [], creme: [], or: [], metal: [], bois: [] }
  const b2 = { poteaux: [], lanternes: [], halos: [], poubelles: [], couvercles: [] }
  const yPoutre = HAUT_MARQUISE + 0.17
  const zPoutre = (Z_TRAIN + ZF) / 2
  // Marquise : poutres transversales, consoles contre la façade, pannes, bandeau avant.
  for (const x of POUTRES) {
    b.fonte.push({ p: [x, yPoutre, zPoutre], s: [0.16, 0.35, ZF - Z_TRAIN + 0.2] })
    b.fonte.push({
      p: [x, HAUT_MARQUISE - 0.4, ZF - 0.4],
      s: [0.1, 0.1, 1.13],
      r: [ANGLE_CONSOLE, 0, 0],
    })
  }
  for (const z of [Z_TRAIN + 0.2, 0.2, 2.4, 4.4]) {
    b.fonte.push({ p: [0, HAUT_MARQUISE + 0.4, z], s: [42, 0.12, 0.12] })
  }
  b.fonte.push({ p: [0, yPoutre, Z_TRAIN - 0.05], s: [42.2, 0.5, 0.1] })
  b.or.push({ p: [0, HAUT_MARQUISE - 0.06, Z_TRAIN - 0.11], s: [42.2, 0.06, 0.04] })
  // Piliers en fonte : socle, fût, chapiteau, deux jambes de force.
  for (const { x, z } of PILIERS) {
    b.fonte.push({ p: [x, 0.25, z], s: [0.45, 0.5, 0.45] })
    b.fonte.push({ p: [x, HAUT_MARQUISE - 0.25, z], s: [0.4, 0.25, 0.4] })
    for (const cote of [-1, 1]) {
      b.fonte.push({
        p: [x, HAUT_MARQUISE - 0.6, z + cote * 0.5],
        s: [0.08, 0.08, 1.38],
        r: [-cote * 0.76, 0, 0],
      })
    }
    b2.poteaux.push({ p: [x, HAUT_MARQUISE / 2, z], s: [0.13, HAUT_MARQUISE, 0.13] })
  }
  // Lampadaires : poteau, lanterne, chapeau ; une flaque de lumière dessous.
  for (const { x, z } of LAMPADAIRES) {
    b.fonte.push({ p: [x, 0.15, z], s: [0.3, 0.3, 0.3] })
    b.fonte.push({ p: [x, 4.0, z], s: [0.36, 0.08, 0.36] })
    b2.poteaux.push({ p: [x, 1.85, z], s: [0.07, 3.7, 0.07] })
    b2.lanternes.push({ p: [x, 3.75, z], s: 0.22 })
    b2.halos.push({ p: [x, 0.015, z], s: 2.2 })
  }
  // Façade : soubassement, corniche, fenêtres et portes vitrées éclairées.
  b.sombre.push({ p: [0, 0.22, ZF - 0.02], s: [LONGUEUR, 0.44, 0.06] })
  b.creme.push({ p: [0, 3.3, ZF - 0.05], s: [LONGUEUR, 0.2, 0.12] })
  for (const { x, porte } of OUVERTURES) {
    const y = porte ? 1.4 : 1.8
    const h = porte ? 2.8 : 2.4
    b.sombre.push({ p: [x, y, ZF - 0.01], s: [1.9, h, 0.04] })
    b.vitres.push({ p: [x, y, ZF - 0.03], s: [1.7, h - 0.2, 0.03] })
    b.sombre.push({ p: [x, y, ZF - 0.05], s: [0.06, h - 0.2, 0.02] })
    b.sombre.push({ p: [x, porte ? 2.25 : 2.45, ZF - 0.05], s: [1.7, 0.06, 0.02] })
    if (porte) {
      for (const cote of [-1, 1])
        b.or.push({ p: [x + cote * 0.15, 1.1, ZF - 0.07], s: [0.04, 0.5, 0.03] })
    }
    b2.halos.push({ p: [x, 0.014, ZF - 0.5], s: 1.3 })
  }
  // Nom de la gare : panneau sombre, cadre doré.
  b.or.push({ p: [NOM_GARE.x, NOM_GARE.y, ZF - 0.005], s: [7.8, 1.4, 0.02] })
  b.sombre.push({ p: [NOM_GARE.x, NOM_GARE.y, ZF - 0.02], s: [7.6, 1.2, 0.03] })
  // Horloge : un disque de fonte derrière le cadran.
  b.fonte.push({ p: [HORLOGE.x, HORLOGE.y, ZF - 0.04], s: [1.85, 1.85, 0.06] })
  // Cadres dorés des affiches.
  for (const x of AFFICHES) b.or.push({ p: [x, 1.95, ZF - 0.015], s: [1.12, 1.52, 0.03] })
  // Tableau des départs : cadre et deux tiges jusqu'à la panne.
  const { x: tx, y: ty, z: tz } = TABLEAU
  b.fonte.push({ p: [tx, ty, tz], s: [0.14, 1.12, 2.78] })
  const hautTige = HAUT_MARQUISE + 0.34
  for (const cote of [-1, 1]) {
    b.metal.push({
      p: [tx, (ty + 0.56 + hautTige) / 2, tz + cote * 1.1],
      s: [0.04, hautTige - ty - 0.56, 0.04],
    })
  }
  // Bancs : assise et dossier en bois, pieds en fonte.
  for (const { x, z } of BANCS) {
    b.bois.push({ p: [x, 0.45, z], s: [1.8, 0.08, 0.45] })
    b.bois.push({ p: [x, 0.82, z + 0.22], s: [1.8, 0.36, 0.06] })
    for (const cote of [-1, 1])
      b.fonte.push({ p: [x + cote * 0.75, 0.22, z], s: [0.07, 0.44, 0.42] })
  }
  // Poubelles.
  for (const { x, z } of POUBELLES) {
    b2.poubelles.push({ p: [x, 0.4, z], s: [0.24, 0.8, 0.24] })
    b2.couvercles.push({ p: [x, 0.82, z], s: [0.27, 0.05, 0.27] })
  }
  // Distributeur de boissons (face lumineuse dessinée à part).
  const { x: dx, z: dz } = DISTRIBUTEUR
  b.sombre.push({ p: [dx + 0.33, 1.2, dz - 0.31], s: [0.14, 0.5, 0.02] })
  b.or.push({ p: [dx, 1.82, dz - 0.31], s: [0.95, 0.16, 0.02] })
  // Cabine du contrôle britannique : guichet éclairé, petit toit.
  b.metal.push({ p: [CABINE.x, 1.1, CABINE.z], s: [1.8, 2.2, 0.6] })
  b.vitres.push({ p: [CABINE.x, 1.45, CABINE.z - 0.31], s: [1.2, 0.6, 0.02] })
  b.sombre.push({ p: [CABINE.x, 2.25, CABINE.z - 0.05], s: [2.0, 0.1, 0.8] })
  return { ...b, ...b2 }
}

/** Horloge de la façade : aiguilles à l'heure réelle, mises à jour toutes les 20 s. */
function Horloge({ c, atelier }) {
  const [maintenant, setMaintenant] = useState(() => new Date())
  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(new Date()), 20_000)
    return () => clearInterval(minuteur)
  }, [])
  const cadran = useMemo(() => textureCadran(c), [c])
  useLiberer(cadran)
  const minutes = maintenant.getMinutes() + maintenant.getSeconds() / 60
  const heures = (maintenant.getHours() % 12) + minutes / 60
  const { geo, mat } = atelier
  return (
    // Tourné vers le quai (-z) : +x local est alors la droite de qui regarde l'horloge.
    <group position={[HORLOGE.x, HORLOGE.y, ZF - 0.08]} rotation-y={Math.PI}>
      <mesh scale={0.82}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial
          map={cadran}
          emissiveMap={cadran}
          emissive="#ffffff"
          emissiveIntensity={0.45}
        />
      </mesh>
      <group rotation-z={(-heures * Math.PI) / 6}>
        <mesh
          geometry={geo.cube}
          material={mat.sombre}
          position={[0, 0.2, 0.02]}
          scale={[0.07, 0.46, 0.02]}
        />
      </group>
      <group rotation-z={(-minutes * Math.PI) / 30}>
        <mesh
          geometry={geo.cube}
          material={mat.sombre}
          position={[0, 0.3, 0.035]}
          scale={[0.045, 0.66, 0.02]}
        />
      </group>
      <mesh geometry={geo.sphere} material={mat.or} position-z={0.04} scale={[0.06, 0.06, 0.02]} />
    </group>
  )
}

/** Tableau des départs façon palettes : une ligne bascule FR ↔ EN toutes les 10 s. */
function TableauDeparts({ c, langue }) {
  const [anglais, setAnglais] = useState(langue === 'en')
  useEffect(() => {
    const minuteur = setInterval(() => setAnglais((a) => !a), BASCULE_TABLEAU)
    return () => clearInterval(minuteur)
  }, [])
  // Une texture neuve à chaque bascule (toutes les 10 s) : l'ancienne est libérée.
  const texture = useMemo(
    () =>
      textureTableau({
        ...c,
        titre: anglais ? 'DEPARTURES · COQUELLES' : 'DÉPARTS · COQUELLES',
        lignes: [
          [
            { texte: '22:47', largeur: 92 },
            { texte: 'FOLKESTONE', largeur: 206 },
            { texte: anglais ? 'ON TIME' : 'À L’HEURE', largeur: 168, couleur: c.or },
          ],
          [
            { texte: '22:52', largeur: 92 },
            { texte: anglais ? 'CASINO OF INVENTIONS' : 'CASINO DES INVENTIONS', largeur: 206 },
            { texte: anglais ? 'PLATFORM 1' : 'VOIE 1', largeur: 168, couleur: c.or },
          ],
        ],
      }),
    [anglais, c],
  )
  useLiberer(texture)
  const { x, y, z } = TABLEAU
  return (
    <group position={[x, y, z]}>
      {/* Une face vers le visiteur qui arrive (-x), l'autre vers le bout du quai. */}
      {[-1, 1].map((cote) => (
        <mesh
          key={cote}
          position-x={cote * 0.075}
          rotation-y={(cote * Math.PI) / 2}
          scale={[2.6, 0.975, 1]}
        >
          <planeGeometry />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Affiches du Casino des Inventions : une invention du catalogue chacune, titre traduit. */
function Affiches({ c, atelier, t, langue }) {
  const materiaux = useMemo(
    () =>
      inventionsAffichees().map((inv) => {
        const traduite = inventionTraduite(inv, langue)
        const map = textureAffiche(c, {
          entete: t('affiche.entete'),
          nom: traduite.nom.texte,
          annee: traduite.annee,
          mention: inv.fiction ? t('affiche.futur') : t('affiche.salle'),
        })
        return new MeshStandardMaterial({
          map,
          emissiveMap: map,
          emissive: '#ffffff',
          emissiveIntensity: 0.35,
        })
      }),
    [c, t, langue],
  )
  useEffect(
    () => () =>
      materiaux.forEach((m) => {
        m.map.dispose()
        m.dispose()
      }),
    [materiaux],
  )
  return AFFICHES.map((x, i) => (
    <mesh
      key={x}
      geometry={atelier.geo.plan}
      material={materiaux[i]}
      position={[x, 1.95, ZF - 0.035]}
      rotation-y={Math.PI}
      scale={[1, 1.4, 1]}
    />
  ))
}

export default function Gare({ c, atelier, t, langue }) {
  const { geo, mat } = atelier
  const b = useMemo(() => construire(), [])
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
