// Caisse du wagon : sol, moquette de l'allée, plafond et sa bande lumineuse, parois percées
// de fenêtres (cadre, rebord, store à moitié baissé), porte-bagages et valises.
// Toutes les boîtes d'un même matériau sont dessinées en un appel (Lot, instancing).
import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { useLiberer } from '../atelier'
import Lot from '../Lot'
import { ALLEE, BAIES, VESTIBULE, WAGON } from '../plan'
import { hasard, melange, nuance, textureMoquette } from '../textures'

const { avant: AVANT, arriere: ARRIERE, demiLargeur: L, hauteur: H } = WAGON
const BAS_FENETRE = 0.8
const HAUT_FENETRE = 1.8
const DEMI_FENETRE = 0.8
const EPAISSEUR = 0.08
const COTES = [-1, 1]

/** Boîte de x1 à x2, de y1 à y2, centrée en z, d'épaisseur ez. */
const boite = (x1, x2, y1, y2, z, ez) => ({
  p: [(x1 + x2) / 2, (y1 + y2) / 2, z],
  s: [x2 - x1, y2 - y1, ez],
})

function construire() {
  const parois = []
  const cadres = []
  const rebords = []
  const stores = []
  const barres = []
  for (const cote of COTES) {
    const zp = cote * (L + EPAISSEUR / 2)
    // Bandeaux bas et haut de la partie voyageurs, trumeaux entre les fenêtres.
    parois.push(boite(VESTIBULE, ARRIERE, 0, BAS_FENETRE, zp, EPAISSEUR))
    parois.push(boite(VESTIBULE, ARRIERE, HAUT_FENETRE, H, zp, EPAISSEUR))
    const bords = [
      VESTIBULE,
      ...BAIES.flatMap((b) => [b - DEMI_FENETRE, b + DEMI_FENETRE]),
      ARRIERE,
    ]
    for (let i = 0; i < bords.length; i += 2) {
      parois.push(boite(bords[i], bords[i + 1], BAS_FENETRE, HAUT_FENETRE, zp, EPAISSEUR))
    }
    for (const b of BAIES) {
      const zi = cote * (L - 0.02)
      const x1 = b - DEMI_FENETRE
      const x2 = b + DEMI_FENETRE
      cadres.push(boite(x1, x2, HAUT_FENETRE - 0.06, HAUT_FENETRE, zi, 0.06))
      cadres.push(boite(x1, x2, BAS_FENETRE, BAS_FENETRE + 0.06, zi, 0.06))
      cadres.push(boite(x1, x1 + 0.06, BAS_FENETRE, HAUT_FENETRE, zi, 0.06))
      cadres.push(boite(x2 - 0.06, x2, BAS_FENETRE, HAUT_FENETRE, zi, 0.06))
      rebords.push(
        boite(x1 - 0.05, x2 + 0.05, BAS_FENETRE - 0.03, BAS_FENETRE, cote * (L - 0.08), 0.16),
      )
      // Store à moitié baissé, et sa barre de tirage dorée.
      stores.push(boite(x1 + 0.06, x2 - 0.06, 1.38, HAUT_FENETRE - 0.06, cote * (L - 0.05), 0.015))
      barres.push(boite(x1 + 0.06, x2 - 0.06, 1.36, 1.39, cote * (L - 0.06), 0.03))
    }
  }
  // Vestibule : paroi pleine côté -z ; côté +z, l'ouverture de la porte d'embarquement.
  parois.push(boite(AVANT, VESTIBULE, 0, H, -(L + EPAISSEUR / 2), EPAISSEUR))
  parois.push(boite(AVANT, -8.55, 0, H, L + EPAISSEUR / 2, EPAISSEUR))
  parois.push(boite(-7.45, VESTIBULE, 0, H, L + EPAISSEUR / 2, EPAISSEUR))
  parois.push(boite(-8.55, -7.45, 2.1, H, L + EPAISSEUR / 2, EPAISSEUR))
  return { parois, stores, dores: [...cadres, ...barres], rebords }
}

// Porte-bagages : une tablette et une barre de chaque côté, des valises posées dessus.
function bagages() {
  const tablettes = COTES.map((cote) => ({
    p: [(VESTIBULE + ARRIERE) / 2, 1.98, cote * (L - 0.22)],
    s: [ARRIERE - VESTIBULE, 0.03, 0.44],
  }))
  const tringles = COTES.map((cote) => ({
    p: [(VESTIBULE + ARRIERE) / 2, 2.03, cote * (L - 0.44)],
    s: [ARRIERE - VESTIBULE, 0.03, 0.03],
  }))
  const r = hasard(23)
  const valises = [[], [], []]
  for (const cote of COTES) {
    for (let x = VESTIBULE + 0.6; x < ARRIERE - 0.6; x += 0.9 + r() * 1.4) {
      const l = 0.45 + r() * 0.25
      const h = 0.22 + r() * 0.12
      valises[Math.floor(r() * 3)].push({
        p: [x, 2.0 + h / 2, cote * (L - 0.24)],
        s: [l, h, 0.3 + r() * 0.08],
        r: [0, (r() - 0.5) * 0.3, 0],
      })
    }
  }
  return { metal: [...tablettes, ...tringles], valises }
}

export default function Caisse({ c, atelier }) {
  const { geo, mat } = atelier
  const elements = useMemo(() => construire(), [])
  const rangement = useMemo(() => bagages(), [])
  // Rebords des fenêtres et valises en cuir : même bois, un seul appel.
  const bois = useMemo(() => [...elements.rebords, ...rangement.valises[2]], [elements, rangement])
  const materiaux = useMemo(() => {
    const moquette = textureMoquette(c.rouge, c.or, [16, 1])
    return {
      moquette: new MeshStandardMaterial({ map: moquette, roughness: 1 }),
      sol: new MeshStandardMaterial({ color: nuance(c.fond, 0.25), roughness: 0.9 }),
      paroi: new MeshStandardMaterial({ color: melange(c.creme, c.bois, 0.12), roughness: 0.6 }),
      store: new MeshStandardMaterial({ color: nuance(c.creme, -0.08), roughness: 1 }),
      textures: [moquette],
    }
  }, [c])
  useLiberer(useMemo(() => [...Object.values(materiaux).flat()], [materiaux]))

  return (
    <group>
      {/* Sol, moquette de l'allée, plafond et bande lumineuse */}
      <mesh
        geometry={geo.cube}
        material={materiaux.sol}
        position={[(AVANT + ARRIERE) / 2, -0.05, 0]}
        scale={[ARRIERE - AVANT, 0.1, 2 * L]}
      />
      <mesh
        geometry={geo.cube}
        material={materiaux.moquette}
        position={[(VESTIBULE + ARRIERE) / 2, 0.004, 0]}
        scale={[ARRIERE - VESTIBULE - 0.2, 0.01, 2 * ALLEE - 0.04]}
      />
      <mesh
        geometry={geo.cube}
        material={materiaux.paroi}
        position={[(AVANT + ARRIERE) / 2, H + 0.05, 0]}
        scale={[ARRIERE - AVANT, 0.1, 2 * L]}
      />
      <mesh
        geometry={geo.cube}
        material={mat.lampe}
        position={[(VESTIBULE + ARRIERE) / 2, H - 0.02, 0]}
        scale={[ARRIERE - VESTIBULE - 0.4, 0.03, 0.28]}
      />
      {/* Fond du wagon, côté arrière */}
      <mesh
        geometry={geo.cube}
        material={mat.bois}
        position={[ARRIERE + 0.04, H / 2, 0]}
        scale={[0.08, H, 2 * L]}
      />

      <Lot geometrie={geo.cube} materiau={materiaux.paroi} elements={elements.parois} />
      <Lot geometrie={geo.cube} materiau={mat.or} elements={elements.dores} />
      <Lot geometrie={geo.cube} materiau={mat.bois} elements={bois} />
      <Lot geometrie={geo.cube} materiau={materiaux.store} elements={elements.stores} />

      <Lot geometrie={geo.cube} materiau={mat.metal} elements={rangement.metal} />
      <Lot geometrie={geo.cube} materiau={mat.rouge} elements={rangement.valises[0]} />
      <Lot geometrie={geo.cube} materiau={mat.violet} elements={rangement.valises[1]} />
    </group>
  )
}
