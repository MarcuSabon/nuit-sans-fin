// Scène 3D du casino (React Three Fiber). Chargée seulement en vue 3D.
// Rendu « à la demande » : rien n'est recalculé tant que rien ne bouge (sobriété, batterie).
import { CameraControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useContenus } from '../i18n/contenus'
import { MACHINES } from './machines/registre'
import Etiquette from './Etiquette'
import Salle from './Salle'
import { useCouleursCasino } from './useCouleursCasino'

// Décalée vers la gauche, car la liste des machines couvre le bord gauche de l'écran.
const VUE_GENERALE = { position: [-2, 6.5, 14], cible: [-2, 1, -1] }

// Point de vue face à une machine (sa face avant regarde vers +z avant rotation).
function vueMachine({ position: [x, y, z], rotation = 0 }) {
  const recul = 4.2
  return {
    position: [x + Math.sin(rotation) * recul, y + 2.2, z + Math.cos(rotation) * recul],
    cible: [x, y + 1.3, z],
  }
}

function Camera({ focus, mouvementReduit }) {
  const controles = useRef(null)

  useEffect(() => {
    const machine = MACHINES.find((m) => m.id === focus)
    const { position, cible } = machine ? vueMachine(machine) : VUE_GENERALE
    controles.current?.setLookAt(...position, ...cible, !mouvementReduit)
  }, [focus, mouvementReduit])

  return (
    <CameraControls
      ref={controles}
      minDistance={2}
      maxDistance={18}
      maxPolarAngle={Math.PI / 2.15}
      smoothTime={mouvementReduit ? 0 : 0.6}
    />
  )
}

function MachineDansLaSalle({ machine, nom, active, onSelection }) {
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
      <Etiquette texte={nom} position={[0, 2.95, 0]} />
    </group>
  )
}

export default function Casino({ focus, onSelection, mouvementReduit }) {
  const c = useCouleursCasino()
  // Étiquettes dans la langue du visiteur (calculées hors du Canvas).
  const { machine: traduire } = useContenus()

  // Ne jamais laisser un curseur « main » si la scène disparaît pendant un survol.
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  return (
    <div className="casino-canvas" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: VUE_GENERALE.position, fov: 50 }}
        onPointerMissed={() => onSelection(null)}
      >
        <color attach="background" args={[c.fond]} />
        <fog attach="fog" args={[c.fond, 16, 34]} />
        <Salle />
        {MACHINES.map((m) => (
          <MachineDansLaSalle
            key={m.id}
            machine={m}
            nom={traduire(m).nom.texte}
            active={focus === m.id}
            onSelection={onSelection}
          />
        ))}
        <Camera focus={focus} mouvementReduit={mouvementReduit} />
      </Canvas>
    </div>
  )
}
