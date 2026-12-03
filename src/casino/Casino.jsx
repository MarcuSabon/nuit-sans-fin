// Scène 3D du casino (React Three Fiber). Chargée seulement en vue 3D.
// Le visiteur s'y déplace avec un avatar (voir Avatar.jsx et deplacement.js).
// Rendu « à la demande » : rien n'est recalculé tant que rien ne bouge (sobriété, batterie).
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useState } from 'react'
import { MACHINES } from './machines/registre'
import Avatar from './Avatar'
import { DEPART } from './deplacement'
import Etiquette from './Etiquette'
import Salle from './Salle'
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

export default function Casino({ focus, onSelection, mouvementReduit, bloque, onProche }) {
  const c = useCouleursCasino()

  // Ne jamais laisser un curseur « main » si la scène disparaît pendant un survol.
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  return (
    <div className="casino-canvas" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [DEPART.x - 1, 4.5, DEPART.z + 7.5], fov: 50 }}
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
        <Avatar
          focus={focus}
          bloque={bloque}
          mouvementReduit={mouvementReduit}
          onProche={onProche}
        />
      </Canvas>
    </div>
  )
}
