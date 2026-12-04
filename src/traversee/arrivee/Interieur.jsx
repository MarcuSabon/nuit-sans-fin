// Intérieur du wagon : sièges, fenêtres, porte qui se ferme ; dehors, le paysage défile en
// trois couches à vitesses différentes (proche : poteaux et clôture ; milieu : arbres et
// maisons ; loin : collines et éoliennes), puis le tunnel et ses lampes qui filent.
// Les objets répétés sont dessinés en une fois (instancing) avec des géométries partagées.
// Ce composant ne sert qu'avec le rendu continu (frameloop « always », voir Arrivee.jsx).
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Object3D,
  SphereGeometry,
} from 'three'
import {
  INCLINAISON_MAX,
  SENSIBILITE_DOIGT,
  SENSIBILITE_SOURIS,
  VITESSE_ROTATION,
} from '../../casino/deplacement'
import { useCouleursArrivee } from './couleurs'

const VITESSE_MAX = 30 // unités par seconde, couche proche
const MISE_EN_VITESSE = 3000 // ms pour atteindre la vitesse
const ASSIS = { x: 2.3, y: 1.15, z: -0.75 }
const CAP_DEPART = -Math.PI / 2 // vers l'avant du wagon : on voit la porte se fermer
const CAP_FENETRE = -Math.PI * 0.85 // puis le regard se tourne vers la fenêtre
const FERMETURE = { debut: 400, duree: 1200 } // porte du wagon (ms après l'embarquement)

// Petit générateur pseudo-aléatoire : le même paysage à chaque fois.
function hasard(graine) {
  let s = graine
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// Répète un motif de période P quatre fois (de -2P à 2P) : décalé de 0 à P, il couvre
// toujours la vue.
function repeter(motif, periode) {
  return [-2, -1, 0, 1].flatMap((k) => motif.map((p) => ({ ...p, x: p.x + k * periode })))
}

/** Objets identiques dessinés en un seul appel (instancing). */
function Rangee({ geometrie, couleur, emissif, positions }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const o = new Object3D()
    positions.forEach((p, i) => {
      o.position.set(p.x, p.y ?? 0, p.z)
      o.scale.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1)
      o.rotation.set(0, p.ry ?? 0, 0)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [positions])
  return (
    <instancedMesh ref={ref} args={[geometrie, undefined, positions.length]}>
      <meshStandardMaterial
        color={couleur}
        emissive={emissif ?? '#000000'}
        emissiveIntensity={emissif ? 1 : 0}
      />
    </instancedMesh>
  )
}

function Eolienne({ x, z, echelle, c, geometries }) {
  const rotor = useRef(null)
  useFrame((_, delta) => {
    if (rotor.current) rotor.current.rotation.z += delta * 1.2
  })
  return (
    <group position={[x, 0, z]} scale={echelle}>
      <mesh geometry={geometries.mat} position-y={6}>
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <group ref={rotor} position={[0, 12, 0.4]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            geometry={geometries.pale}
            rotation-z={(i * 2 * Math.PI) / 3}
            position={[0, 0, 0]}
          >
            <meshStandardMaterial color={c.creme} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Paysage({ avance, c, geometries }) {
  const proche = useRef(null)
  const milieu = useRef(null)
  const loin = useRef(null)

  const couches = useMemo(() => {
    const r = hasard(42)
    const poteaux = repeter(
      Array.from({ length: 6 }, (_, i) => ({ x: i * 8, y: 2.25, z: -4.4 })),
      48,
    )
    const piquets = repeter(
      Array.from({ length: 30 }, (_, i) => ({ x: i * 1.6, y: 0.15, z: -3.2 })),
      48,
    )
    const arbres = repeter(
      Array.from({ length: 22 }, () => {
        const s = 0.8 + r() * 0.9
        return { x: r() * 120, z: -11 - r() * 22, sx: s, sy: s, sz: s }
      }),
      120,
    )
    const maisons = repeter(
      Array.from({ length: 6 }, () => ({
        x: r() * 120,
        z: -16 - r() * 14,
        ry: r() * 0.6 - 0.3,
      })),
      120,
    )
    const collines = repeter(
      Array.from({ length: 7 }, () => ({
        x: r() * 400,
        z: -85 - r() * 30,
        y: -2,
        sx: 30 + r() * 30,
        sy: 8 + r() * 8,
        sz: 12,
      })),
      400,
    )
    const eoliennes = Array.from({ length: 5 }, () => ({
      x: r() * 400 - 200,
      z: -60 - r() * 20,
      echelle: 0.8 + r() * 0.4,
    }))
    return {
      poteaux,
      piquets,
      arbres,
      troncs: arbres.map((a) => ({ ...a, y: 0.6 * a.sy })),
      feuillages: arbres.map((a) => ({ ...a, y: 2 * a.sy })),
      maisons: maisons.map((m) => ({ ...m, y: 1.2 })),
      toits: maisons.map((m) => ({ ...m, y: 2.9, sx: 1.15, sz: 1.15 })),
      collines,
      eoliennes,
    }
  }, [])

  // Chaque couche avance à sa vitesse, modulo sa période (motif qui se répète).
  useFrame(() => {
    const a = avance.current
    if (proche.current) proche.current.position.x = a % 48
    if (milieu.current) milieu.current.position.x = (a * 0.4) % 120
    if (loin.current) loin.current.position.x = (a * 0.06) % 400
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.6, -100]}>
        <planeGeometry args={[600, 196]} />
        <meshStandardMaterial color={c.terre} roughness={1} />
      </mesh>
      <mesh position={[0, 0.55, -3.2]}>
        <boxGeometry args={[600, 0.06, 0.06]} />
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <group ref={proche} position-y={-0.6}>
        <Rangee geometrie={geometries.poteau} couleur={c.metal} positions={couches.poteaux} />
        <Rangee geometrie={geometries.piquet} couleur={c.bois} positions={couches.piquets} />
      </group>
      <group ref={milieu} position-y={-0.6}>
        <Rangee geometrie={geometries.tronc} couleur={c.bois} positions={couches.troncs} />
        <Rangee geometrie={geometries.feuillage} couleur={c.arbre} positions={couches.feuillages} />
        <Rangee geometrie={geometries.maison} couleur={c.maison} positions={couches.maisons} />
        <Rangee geometrie={geometries.toit} couleur={c.rouge} positions={couches.toits} />
      </group>
      <group ref={loin} position-y={-0.6}>
        <Rangee geometrie={geometries.colline} couleur={c.colline} positions={couches.collines} />
        {couches.eoliennes.map((e, i) => (
          <Eolienne key={i} {...e} c={c} geometries={geometries} />
        ))}
      </group>
    </group>
  )
}

function Tunnel({ avance, c, geometries }) {
  const lampes = useRef(null)
  const positions = useMemo(
    () =>
      repeter(
        Array.from({ length: 8 }, (_, i) => ({ x: i * 5, y: i % 2 ? 1.0 : 1.7, z: -4.1 })),
        40,
      ),
    [],
  )
  useFrame(() => {
    if (lampes.current) lampes.current.position.x = (avance.current * 1.3) % 40
  })
  return (
    <group>
      <mesh rotation-z={Math.PI / 2} position={[0, 1.2, 0]}>
        <cylinderGeometry args={[4.6, 4.6, 300, 24, 1, true]} />
        <meshStandardMaterial color={c.tunnel} side={BackSide} roughness={1} />
      </mesh>
      <group ref={lampes}>
        <Rangee
          geometrie={geometries.lampe}
          couleur={c.creme}
          emissif={c.or}
          positions={positions}
        />
      </group>
    </group>
  )
}

/** Regard du voyageur assis : souris verrouillée, flèches, doigt ; secousse au démarrage. */
function Regard({ debut, depart }) {
  const { camera, gl } = useThree()
  const regard = useRef({ cap: CAP_DEPART, inclinaison: 0, touche: false })
  const touches = useRef(new Set())

  useEffect(() => {
    const surface = gl.domElement
    const verrouille = () => document.pointerLockElement === surface
    let doigt = null
    const tourner = (dx, dy, s) => {
      const r = regard.current
      r.touche = true // le visiteur a pris la main : plus de rotation automatique
      r.cap -= dx * s
      r.inclinaison = Math.max(-INCLINAISON_MAX, Math.min(INCLINAISON_MAX, r.inclinaison - dy * s))
    }
    const clic = () => {
      if (!verrouille()) Promise.resolve(surface.requestPointerLock?.()).catch(() => {})
    }
    const souris = (e) => verrouille() && tourner(e.movementX, e.movementY, SENSIBILITE_SOURIS)
    const pose = (e) => {
      if (e.pointerType === 'touch') doigt = { x: e.clientX, y: e.clientY }
    }
    const glisse = (e) => {
      if (e.pointerType !== 'touch' || !doigt) return
      tourner(e.clientX - doigt.x, e.clientY - doigt.y, SENSIBILITE_DOIGT)
      doigt = { x: e.clientX, y: e.clientY }
    }
    const leve = () => (doigt = null)
    const appui = (e) => {
      if (!e.code.startsWith('Arrow')) return
      if (e.target instanceof Element && e.target.closest('button, a')) return
      e.preventDefault()
      touches.current.add(e.code)
    }
    const relache = (e) => touches.current.delete(e.code)
    surface.addEventListener('click', clic)
    surface.addEventListener('pointerdown', pose)
    window.addEventListener('pointermove', glisse)
    window.addEventListener('pointerup', leve)
    document.addEventListener('mousemove', souris)
    window.addEventListener('keydown', appui)
    window.addEventListener('keyup', relache)
    return () => {
      surface.removeEventListener('click', clic)
      surface.removeEventListener('pointerdown', pose)
      window.removeEventListener('pointermove', glisse)
      window.removeEventListener('pointerup', leve)
      document.removeEventListener('mousemove', souris)
      window.removeEventListener('keydown', appui)
      window.removeEventListener('keyup', relache)
      if (verrouille()) document.exitPointerLock()
    }
  }, [gl])

  useFrame((_, delta) => {
    const r = regard.current
    const dt = Math.min(delta, 0.05)
    const t = touches.current
    const tourne = t.has('ArrowLeft') - t.has('ArrowRight')
    const penche = t.has('ArrowUp') - t.has('ArrowDown')
    if (tourne || penche) r.touche = true
    r.cap += tourne * VITESSE_ROTATION * dt
    r.inclinaison = Math.max(
      -INCLINAISON_MAX,
      Math.min(INCLINAISON_MAX, r.inclinaison + penche * VITESSE_ROTATION * 0.5 * dt),
    )
    // Après la fermeture de la porte, le regard se tourne doucement vers la fenêtre.
    const apresPorte = Date.now() - debut - FERMETURE.debut - FERMETURE.duree
    if (!r.touche && apresPorte > 0) r.cap += (CAP_FENETRE - r.cap) * Math.min(1, dt * 1.5)

    // Petite secousse au démarrage (0,6 s).
    let secousse = 0
    if (depart) {
      const s = (Date.now() - depart) / 600
      if (s < 1) secousse = Math.sin(s * 40) * 0.025 * (1 - s)
    }
    camera.position.set(ASSIS.x, ASSIS.y + secousse, ASSIS.z)
    camera.rotation.set(r.inclinaison, r.cap + Math.PI, secousse * 0.5, 'YXZ')
  })
  return null
}

export default function Interieur({ debut, depart, tunnel }) {
  const c = useCouleursArrivee()
  const avance = useRef(0)
  const porte = useRef(null)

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
      assise: new BoxGeometry(0.7, 0.14, 0.75),
      dossier: new BoxGeometry(0.12, 0.8, 0.75),
    }),
    [],
  )
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries])

  // Sièges : deux rangées face à l'avant du wagon.
  const sieges = useMemo(
    () => [-5, -3.2, -1.4, 0.4, 2.2, 4].flatMap((x) => [-0.95, 0.95].map((z) => ({ x, z }))),
    [],
  )

  useFrame((_, delta) => {
    // Le train prend de la vitesse en douceur, puis roule à vitesse constante.
    if (depart) {
      const k = Math.min(1, (Date.now() - depart) / MISE_EN_VITESSE)
      avance.current += VITESSE_MAX * k * k * Math.min(delta, 0.05)
    }
    // La porte coulisse et se ferme.
    if (porte.current) {
      const p = Math.min(1, Math.max(0, (Date.now() - debut - FERMETURE.debut) / FERMETURE.duree))
      porte.current.position.x = -2.5 + 1.3 * (1 - p * p * (3 - 2 * p))
    }
  })

  // Fenêtres : 4 ouvertures dans le mur côté -z.
  const piliers = [
    [-6, -5.6],
    [-3.4, -2.6],
    [-0.4, 0.4],
    [2.6, 3.4],
    [5.6, 6],
  ]

  return (
    <>
      <color attach="background" args={[tunnel ? c.fond : c.couchant]} />
      <fog attach="fog" args={[tunnel ? c.fond : c.couchant, tunnel ? 6 : 40, tunnel ? 40 : 160]} />
      <hemisphereLight args={[c.creme, c.terre, tunnel ? 0.35 : 0.8]} />
      <directionalLight position={[-20, 10, -30]} intensity={tunnel ? 0 : 1} color={c.couchant} />
      <pointLight position={[0, 2.2, 0]} intensity={tunnel ? 6 : 4} distance={9} color={c.creme} />

      {/* Wagon */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[12, 0.1, 3]} />
        <meshStandardMaterial color={c.tapis} />
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <boxGeometry args={[12, 0.1, 3]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[0, 2.38, 0]}>
        <boxGeometry args={[11, 0.04, 0.3]} />
        <meshStandardMaterial color={c.creme} emissive={c.creme} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 0.45, -1.5]}>
        <boxGeometry args={[12, 0.9, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[0, 2.1, -1.5]}>
        <boxGeometry args={[12, 0.6, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      {piliers.map(([a, b]) => (
        <mesh key={a} position={[(a + b) / 2, 1.35, -1.5]}>
          <boxGeometry args={[b - a, 0.9, 0.1]} />
          <meshStandardMaterial color={c.creme} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, -1.44]}>
        <boxGeometry args={[12, 0.08, 0.02]} />
        <meshStandardMaterial color={c.rouge} />
      </mesh>
      {/* Mur côté couloir, avec la porte */}
      <mesh position={[2.075, 1.2, 1.5]}>
        <boxGeometry args={[7.85, 2.4, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[-4.575, 1.2, 1.5]}>
        <boxGeometry args={[2.85, 2.4, 0.1]} />
        <meshStandardMaterial color={c.creme} />
      </mesh>
      <mesh position={[-2.5, 1.05, 1.62]}>
        <planeGeometry args={[1.3, 2.1]} />
        <meshBasicMaterial color={c.quai} side={BackSide} />
      </mesh>
      <mesh ref={porte} position={[-1.2, 1.05, 1.4]}>
        <boxGeometry args={[1.3, 2.1, 0.06]} />
        <meshStandardMaterial color={c.metal} metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Bouts du wagon */}
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]}>
          <boxGeometry args={[0.1, 2.4, 3]} />
          <meshStandardMaterial color={c.bois} />
        </mesh>
      ))}
      <Rangee
        geometrie={geometries.assise}
        couleur={c.rouge}
        positions={sieges.map((s) => ({ ...s, y: 0.5 }))}
      />
      <Rangee
        geometrie={geometries.dossier}
        couleur={c.rouge}
        positions={sieges.map((s) => ({ ...s, x: s.x + 0.35, y: 0.95 }))}
      />

      {tunnel ? (
        <Tunnel avance={avance} c={c} geometries={geometries} />
      ) : (
        <Paysage avance={avance} c={c} geometries={geometries} />
      )}
      <Regard debut={debut} depart={depart} />
    </>
  )
}
