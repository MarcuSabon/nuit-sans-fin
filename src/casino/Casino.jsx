// Scène 3D du casino (React Three Fiber). Chargée seulement en vue 3D.
// Le visiteur s'y promène à la première personne (voir Visiteur.jsx et deplacement.js).
// Rendu « à la demande » : rien n'est recalculé tant que rien ne bouge (sobriété, batterie).
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useState } from 'react'
import { MACHINES } from './machines/registre'
import { DEPART, HAUTEUR_YEUX } from './deplacement'
import Etiquette from './Etiquette'
import Salle from './Salle'
import Visiteur from './Visiteur'
import { useCouleursCasino } from './useCouleursCasino'

function MachineDansLaSalle({ machine, active, onSelection }) {
  const [survol, setSurvol] = useState(false)
  const { Modele } = machine

  return (
    <group
      position={machine.position}
      rotation-y={machine.rotation ?? 0}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6) return // c'était un glissé pour regarder, pas un clic
        onSelection(machine.id)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setSurvol(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setSurvol(false)
        document.body.style.cursor = ''
      }}
    >
      <Suspense fallback={null}>
        <Modele actif={active} survol={survol} />
      </Suspense>
      <Etiquette texte={machine.nom} position={[0, 2.95, 0]} />
    </group>
  )
}

export default function Casino({ focus, onSelection, bloque, onProche }) {
  const c = useCouleursCasino()

  // Ne jamais laisser un curseur « main » si la scène disparaît pendant un survol.
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  return (
    <div className="casino-canvas" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [DEPART.x, HAUTEUR_YEUX, DEPART.z], fov: 70 }}
        onPointerMissed={() => onSelection(null)}
      >
        <color attach="background" args={[c.fond]} />
        <fog attach="fog" args={[c.fond, 16, 34]} />
        <Salle />
        {MACHINES.map((m) => (
          <MachineDansLaSalle
            key={m.id}
            machine={m}
            active={focus === m.id}
            onSelection={onSelection}
          />
        ))}
        <Visiteur focus={focus} bloque={bloque} onRegardee={onProche} />
      </Canvas>
    </div>
  )
}
