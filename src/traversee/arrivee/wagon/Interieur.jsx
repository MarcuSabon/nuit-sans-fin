// Intérieur du wagon de la navette, cohérent avec la gare (mêmes couleurs, même bois, même
// or) : Caisse (parois, fenêtres, porte-bagages), Mobilier (sièges, tables, lampes),
// Vestibule (porte du wagon-musée), puis derrière elle le wagon-musée (musee/WagonMusee.jsx,
// avec la porte du casino au bout), Objets (écran d'information, chariot, table familiale),
// Passagers. Dehors, le paysage défile des deux côtés (PaysageDefilant.jsx), puis le tunnel
// et ses lampes qui filent : lumières tamisées. Rendu continu (frameloop « always »).
import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry } from 'three'
import { useAtelier } from '../atelier'
import { useCouleursArrivee } from '../couleurs'
import WagonMusee from '../musee/WagonMusee'
import { MISE_EN_VITESSE, VITESSE_MAX } from '../plan'
import { melange } from '../textures'
import Caisse from './Caisse'
import Mobilier from './Mobilier'
import Objets from './Objets'
import Passagers from './Passagers'
import { PaysageDefilant, TunnelDefilant } from './PaysageDefilant'
import Vestibule from './Vestibule'
import Voyageur from './Voyageur'

function useGeometriesPaysage() {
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
    }),
    [],
  )
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries])
  return geometries
}

/**
 * roule : le train avance (il prend de la vitesse en douceur, ou freine). tunnel : dans le
 * tunnel. ouverture : heure où la porte du wagon-musée s'est ouverte (null : fermée).
 * entree : 'place' (montée à bord), 'vestibule' ou 'musee' (retours du casino).
 * Le reste est passé au visiteur (Voyageur), au vestibule et aux objets.
 */
export default function Interieur({
  roule,
  tunnel,
  debutWagon,
  depart,
  remous,
  reduit,
  posture,
  entree,
  bloque,
  ouverture,
  carte,
  palettes,
  plaque,
  onCible,
  onVerrou,
  onMusee,
}) {
  const c = useCouleursArrivee()
  const atelier = useAtelier(c)
  const geometries = useGeometriesPaysage()
  const avance = useRef(0)
  const vitesse = useRef(roule && !debutWagon ? VITESSE_MAX : 0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const cible = roule ? VITESSE_MAX : 0
    vitesse.current += (cible - vitesse.current) * Math.min(1, (dt * 3000) / MISE_EN_VITESSE)
    avance.current += vitesse.current * dt
  })

  const chaud = melange(c.or, c.creme, 0.55)
  return (
    <>
      <color attach="background" args={[tunnel ? c.fond : c.couchant]} />
      <fog attach="fog" args={[tunnel ? c.fond : c.couchant, tunnel ? 6 : 40, tunnel ? 40 : 160]} />
      {/* Le « sol » de la lumière est chaud : plafond et bandeaux restent crème. */}
      <hemisphereLight args={[c.creme, chaud, tunnel ? 0.45 : 0.9]} />
      <directionalLight position={[-20, 10, -30]} intensity={tunnel ? 0 : 0.8} color={c.couchant} />
      {/* Lumière chaude du plafond, plus douce dans le tunnel ; l'or du vestibule */}
      <pointLight position={[-3, 2.2, 0]} intensity={tunnel ? 2.5 : 4} distance={9} color={chaud} />
      <pointLight
        position={[3.5, 2.2, 0]}
        intensity={tunnel ? 2.5 : 4}
        distance={9}
        color={chaud}
      />
      <pointLight position={[-8.2, 2.1, 0]} intensity={3} distance={4} color={c.or} />

      <Caisse c={c} atelier={atelier} />
      <Mobilier c={c} atelier={atelier} />
      <Vestibule
        c={c}
        atelier={atelier}
        debutWagon={debutWagon}
        ouverture={ouverture}
        plaque={plaque}
      />
      {/* Toujours là, derrière la porte fermée : le monter à l'ouverture de la porte ajoutait
          des lumières, ce qui recompilait tous les matériaux de la scène (grosse saccade). */}
      <WagonMusee c={c} atelier={atelier} reduit={reduit} />
      <Objets c={c} atelier={atelier} carte={carte} palettes={palettes} />
      <Suspense fallback={null}>
        <Passagers />
      </Suspense>

      {tunnel ? (
        <TunnelDefilant avance={avance} c={c} geometries={geometries} />
      ) : (
        <>
          <PaysageDefilant avance={avance} c={c} geometries={geometries} />
          {/* L'autre côté : le même paysage en miroir, sans les éoliennes. */}
          <group scale-z={-1}>
            <PaysageDefilant avance={avance} c={c} geometries={geometries} avecEoliennes={false} />
          </group>
        </>
      )}
      <Voyageur
        posture={posture}
        entree={entree}
        porteOuverte={Boolean(ouverture)}
        debutWagon={debutWagon}
        depart={depart}
        remous={remous}
        reduit={reduit}
        bloque={bloque}
        onCible={onCible}
        onVerrou={onVerrou}
        onMusee={onMusee}
      />
    </>
  )
}
