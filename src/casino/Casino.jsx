// Scène 3D du casino (React Three Fiber). Chargée seulement en vue 3D.
// Le visiteur s'y promène à la première personne (voir Visiteur.jsx et deplacement.js).
// Rendu « à la demande » : rien n'est recalculé tant que rien ne bouge (sobriété, batterie).
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { useContenus } from '../i18n/contenus'
import { MACHINES } from './machines/registre'
import { DEPART, HAUTEUR_YEUX } from './deplacement'
import Etiquette from './Etiquette'
import Salle from './Salle'
import Visiteur from './Visiteur'
import { useCouleursCasino } from './useCouleursCasino'

// Une machine dans la salle. Elle s'illumine quand le visiteur la vise (survol) ou y joue (actif).
function MachineDansLaSalle({ machine, nom, actif, survol }) {
  const { Modele } = machine
  return (
    <group position={machine.position} rotation-y={machine.rotation ?? 0}>
      <Suspense fallback={null}>
        <Modele actif={actif} survol={survol} />
      </Suspense>
      <Etiquette texte={nom} position={[0, 2.95, 0]} />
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
}) {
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
        <fog attach="fog" args={[c.fond, 16, 34]} />
        <Salle />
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
        />
      </Canvas>
    </div>
  )
}
