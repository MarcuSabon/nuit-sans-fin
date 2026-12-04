// Scène 3D du casino (React Three Fiber). Chargée seulement en vue 3D.
// Le visiteur s'y promène à la première personne (voir Visiteur.jsx et deplacement.js).
// Rendu « à la demande » : rien n'est recalculé tant que rien ne bouge (sobriété, batterie).
import { Canvas } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import { useContenus } from '../i18n/contenus'
import { MACHINES } from './machines/registre'
import { DEPART, HAUTEUR_YEUX } from './deplacement'
import Decor from './Decor'
import { prechargerModeles } from './modeles'
import Etiquette from './Etiquette'
import FeeMascotte from './FeeMascotte'
import Hotesse from './Hotesse'
import Salle from './Salle'
import Visiteur from './Visiteur'
import { useCouleursCasino } from './useCouleursCasino'

// Une machine dans la salle. Elle s'illumine quand le visiteur la vise (survol) ou y joue (actif).
// Les modèles se téléchargent dès l'ouverture de la 3D, en parallèle.
prechargerModeles()

function MachineDansLaSalle({ machine, nom, actif, survol }) {
  const c = useCouleursCasino()
  // Halo au sol à la mesure de la machine (une grande machine a une `emprise` plus large).
  const rayon = (machine.emprise ?? 1) + 0.15
  const { Modele } = machine
  return (
    <group position={machine.position} rotation-y={machine.rotation ?? 0}>
      <Suspense fallback={null}>
        <Modele actif={actif} survol={survol} />
      </Suspense>
      <Etiquette texte={nom} position={[0, 3.2, 0]} hauteur={0.36} />
      {/* Machine jouable = machine allumée : halo doré au sol et lumière sur sa façade */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <ringGeometry args={[rayon, rayon + 0.2, 48]} />
        <meshBasicMaterial color={c.or} transparent opacity={survol || actif ? 0.9 : 0.55} />
      </mesh>
      <pointLight
        position={[0, 2.3, 1]}
        intensity={survol || actif ? 8 : 5}
        distance={5}
        color={c.or}
      />
    </group>
  )
}

export default function Casino({
  focus,
  regardee,
  bloque,
  onRegardee,
  onJouer,
  onImmersion,
  entrerRef,
  onZone,
  suiviRef,
  onPersonnage,
  onParler,
  guide,
  onArriveeGuide,
  feeAppelee,
  feeAppelId,
  feeRegardee,
  onFeeRegardee,
  onParlerFee,
  feeVisible,
}) {
  const positionVisiteur = useRef(null) // { x, z, cap }, mis à jour par Visiteur
  const feePos = useRef(null) // { x, y, z }, mis à jour par FeeMascotte
  const c = useCouleursCasino()
  // Étiquettes dans la langue du visiteur (calculées hors du Canvas).
  const { machine: traduire } = useContenus()

  return (
    <div className="casino-canvas" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [DEPART.x, HAUTEUR_YEUX, DEPART.z], fov: 70 }}
      >
        <color attach="background" args={[c.fond]} />
        <fog attach="fog" args={[c.fond, 22, 48]} />
        <Salle />
        <Suspense fallback={null}>
          <Decor />
          <Hotesse guide={guide} positionRef={positionVisiteur} onArrivee={onArriveeGuide} />
          <FeeMascotte
            positionRef={positionVisiteur}
            feePosRef={feePos}
            appelee={feeAppelee}
            appelId={feeAppelId}
            survol={feeRegardee}
            bloque={bloque}
            visible={feeVisible}
          />
        </Suspense>
        {MACHINES.map((m) => (
          <MachineDansLaSalle
            key={m.id}
            machine={m}
            nom={traduire(m).nom.texte}
            actif={focus === m.id}
            survol={regardee === m.id}
          />
        ))}
        <Visiteur
          focus={focus}
          bloque={bloque}
          onRegardee={onRegardee}
          onJouer={onJouer}
          onImmersion={onImmersion}
          entrerRef={entrerRef}
          onZone={onZone}
          suiviRef={suiviRef}
          onPersonnage={onPersonnage}
          onParler={onParler}
          onFeeRegardee={onFeeRegardee}
          onParlerFee={onParlerFee}
          feePosRef={feePos}
          positionRef={positionVisiteur}
        />
      </Canvas>
    </div>
  )
}
