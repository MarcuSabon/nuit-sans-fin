// À bord de la navette, à pied : le wagon des voyageurs (sièges, fenêtres, porte qui se
// ferme), le soufflet, puis le wagon-musée (une vitrine par invention, à droite et à gauche)
// et, tout au bout, la porte dorée du casino. Dehors, le paysage défile en trois couches à
// vitesses différentes (proche : poteaux et clôture ; milieu : arbres et maisons ; loin :
// collines et éoliennes), puis le tunnel et ses lampes qui filent.
// Les objets répétés sont dessinés en une fois (instancing) avec des géométries partagées.
// Ce composant ne sert qu'avec le rendu continu (frameloop « always », voir Arrivee.jsx).
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BackSide,
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
} from 'three'
import {
  INCLINAISON_MAX,
  SENSIBILITE_DOIGT,
  SENSIBILITE_SOURIS,
  VITESSE_ROTATION,
} from '../../casino/deplacement'
import Etiquette from '../../casino/Etiquette'
import { CATEGORIES } from '../../data/inventions'
import { inventionTraduite } from '../../i18n/contenus'
import { useCouleursArrivee } from './couleurs'
import Marcheur from './Marcheur'
import {
  CIBLES_TRAIN,
  DEPART_WAGON,
  EXPOSITION,
  MEUBLES_TRAIN,
  MUSEE,
  PORTE_CASINO,
  PORTE_WAGON,
  SIEGES,
  SOLS_TRAIN,
  SOUFFLET,
  WAGON,
} from './plan'
import { textureCartel } from './textures'

const VITESSE_MAX = 30 // unités par seconde, couche proche
const MISE_EN_VITESSE = 3000 // ms pour atteindre la vitesse
const FERMETURE = { debut: 400, duree: 1200 } // porte du wagon (ms après l'embarquement)
// Assis à une place côté fenêtre, puis debout dans l'allée.
const ASSIS = { x: 1.75, y: 1.15, z: -0.95 }
const CAP_DEPART = -Math.PI / 2 // vers l'avant du wagon : on voit la porte se fermer
const CAP_FENETRE = -Math.PI * 0.85 // puis le regard se tourne vers la fenêtre
const LEVER = 9000 // ms après l'embarquement : on se lève (ou plus tôt, en avançant)
const DUREE_LEVER = 1200
// Touches qui font se lever aussitôt (avancer, reculer, se décaler).
const SE_LEVER = new Set(['KeyW', 'KeyZ', 'KeyS', 'KeyA', 'KeyQ', 'KeyD', 'ArrowUp', 'ArrowDown'])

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

// Dans le train : on reste sur les sols permis, hors des sièges et des vitrines. Bloqué, on
// glisse le long de l'obstacle (on garde le mouvement sur un seul axe).
const dedans = (p, r) => p.x > r.x1 && p.x < r.x2 && p.z > r.z1 && p.z < r.z2
const libre = (p) =>
  SOLS_TRAIN.some((r) => dedans(p, r)) && !MEUBLES_TRAIN.some((r) => dedans(p, r))
function glisser(ancien, voulu) {
  for (const p of [voulu, { x: voulu.x, z: ancien.z }, { x: ancien.x, z: voulu.z }]) {
    if (libre(p)) return p
  }
  return { x: ancien.x, z: ancien.z }
}

const lisse = (p) => p * p * (3 - 2 * p)

/**
 * Le voyageur assis : la porte se ferme, le train démarre (secousse), le regard se tourne vers
 * la fenêtre ; souris, doigt ou ← → pour regarder. Puis il se lève et rejoint l'allée
 * (`debout`), où Marcheur prend le relais.
 */
function Assis({ debut, debout, secousse, onDebout }) {
  const { camera, gl } = useThree()
  const regard = useRef({ cap: CAP_DEPART, inclinaison: 0, touche: false, lever: 0 })
  const touches = useRef(new Set())
  const fini = useRef(false)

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
      if (e.target instanceof Element && e.target.closest('button, a')) return
      if (SE_LEVER.has(e.code)) {
        e.preventDefault()
        if (!regard.current.lever) regard.current.lever = Date.now()
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault()
        touches.current.add(e.code)
      }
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
    }
  }, [gl])

  useFrame((_, delta) => {
    const r = regard.current
    const dt = Math.min(delta, 0.05)
    const t = touches.current
    const tourne = t.has('ArrowLeft') - t.has('ArrowRight')
    if (tourne) r.touche = true
    r.cap += tourne * VITESSE_ROTATION * dt
    // Après la fermeture de la porte, le regard se tourne doucement vers la fenêtre.
    const ecoule = Date.now() - debut
    const apresPorte = ecoule - FERMETURE.debut - FERMETURE.duree
    if (!r.touche && apresPorte > 0) r.cap += (CAP_FENETRE - r.cap) * Math.min(1, dt * 1.5)
    if (!r.lever && ecoule > LEVER) r.lever = Date.now()

    // On se lève : on monte à hauteur d'yeux, on glisse vers l'allée, on regarde vers l'avant.
    const p = r.lever ? lisse(Math.min(1, (Date.now() - r.lever) / DUREE_LEVER)) : 0
    if (p > 0) {
      r.cap += (CAP_DEPART - r.cap) * Math.min(1, dt * 4)
      r.inclinaison += (0 - r.inclinaison) * Math.min(1, dt * 4)
    }
    const s = secousse.current
    camera.position.set(
      ASSIS.x + (debout.x - ASSIS.x) * p,
      ASSIS.y + (1.6 - ASSIS.y) * p + s,
      ASSIS.z + (debout.z - ASSIS.z) * p,
    )
    camera.rotation.set(r.inclinaison, r.cap + Math.PI, s * 0.5, 'YXZ')
    if (p >= 1 && !fini.current) {
      fini.current = true
      onDebout()
    }
  })
  return null
}

/** Une boîte (mur, plafond…) donnée par ses bornes. */
function Bloc({ x1, x2, y1, y2, z1, z2, couleur, emissif }) {
  return (
    <mesh position={[(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2]}>
      <boxGeometry args={[x2 - x1, y2 - y1, z2 - z1]} />
      <meshStandardMaterial
        color={couleur}
        emissive={emissif ?? '#000000'}
        emissiveIntensity={emissif ? 0.8 : 0}
      />
    </mesh>
  )
}

/** Le wagon des voyageurs : fenêtres côté -z, porte du quai côté +z, soufflet à l'avant. */
function Wagon({ c, debut, geometries }) {
  const porte = useRef(null)
  useFrame(() => {
    // La porte coulisse et se ferme derrière le visiteur.
    if (!porte.current) return
    const p = Math.min(1, Math.max(0, (Date.now() - debut - FERMETURE.debut) / FERMETURE.duree))
    porte.current.position.x = PORTE_WAGON.x + 1.3 * (1 - p * p * (3 - 2 * p))
  })
  const { x1, x2, z1, z2, hauteur: h } = WAGON
  const demi = PORTE_WAGON.largeur / 2
  // Fenêtres : 4 ouvertures dans le mur côté -z.
  const piliers = [
    [-6, -5.6],
    [-3.4, -2.6],
    [-0.4, 0.4],
    [2.6, 3.4],
    [5.6, 6],
  ]
  return (
    <group>
      <Bloc x1={x1} x2={x2} y1={-0.1} y2={0} z1={z1} z2={z2} couleur={c.tapis} />
      <Bloc x1={x1} x2={x2} y1={h} y2={h + 0.1} z1={z1} z2={z2} couleur={c.creme} />
      <Bloc
        x1={x1 + 0.5}
        x2={x2 - 0.5}
        y1={h - 0.06}
        y2={h}
        z1={-0.15}
        z2={0.15}
        couleur={c.creme}
        emissif={c.creme}
      />
      {/* Côté fenêtres */}
      <Bloc x1={x1} x2={x2} y1={0} y2={0.9} z1={z1 - 0.1} z2={z1} couleur={c.creme} />
      <Bloc x1={x1} x2={x2} y1={1.8} y2={h} z1={z1 - 0.1} z2={z1} couleur={c.creme} />
      {piliers.map(([a, b]) => (
        <Bloc key={a} x1={a} x2={b} y1={0.9} y2={1.8} z1={z1 - 0.1} z2={z1} couleur={c.creme} />
      ))}
      <Bloc x1={x1} x2={x2} y1={0.26} y2={0.34} z1={z1} z2={z1 + 0.02} couleur={c.rouge} />
      {/* Côté quai, avec la porte */}
      <Bloc
        x1={x1}
        x2={PORTE_WAGON.x - demi}
        y1={0}
        y2={h}
        z1={z2}
        z2={z2 + 0.1}
        couleur={c.creme}
      />
      <Bloc
        x1={PORTE_WAGON.x + demi}
        x2={x2}
        y1={0}
        y2={h}
        z1={z2}
        z2={z2 + 0.1}
        couleur={c.creme}
      />
      <Bloc
        x1={PORTE_WAGON.x - demi}
        x2={PORTE_WAGON.x + demi}
        y1={2.1}
        y2={h}
        z1={z2}
        z2={z2 + 0.1}
        couleur={c.creme}
      />
      <mesh position={[PORTE_WAGON.x, 1.05, z2 + 0.12]}>
        <planeGeometry args={[PORTE_WAGON.largeur, 2.1]} />
        <meshBasicMaterial color={c.quai} side={BackSide} />
      </mesh>
      <mesh ref={porte} position={[PORTE_WAGON.x + 1.3, 1.05, z2 - 0.1]}>
        <boxGeometry args={[PORTE_WAGON.largeur, 2.1, 0.06]} />
        <meshStandardMaterial color={c.metal} metalness={0.4} roughness={0.4} />
      </mesh>
      {/* Arrière (plein) et avant (ouvert sur le soufflet) */}
      <Bloc x1={x2} x2={x2 + 0.1} y1={0} y2={h} z1={z1} z2={z2} couleur={c.bois} />
      <Bloc x1={x1 - 0.1} x2={x1} y1={0} y2={h} z1={z1} z2={-SOUFFLET.demi} couleur={c.bois} />
      <Bloc x1={x1 - 0.1} x2={x1} y1={0} y2={h} z1={SOUFFLET.demi} z2={z2} couleur={c.bois} />
      <Bloc
        x1={x1 - 0.1}
        x2={x1}
        y1={2.1}
        y2={h}
        z1={-SOUFFLET.demi}
        z2={SOUFFLET.demi}
        couleur={c.bois}
      />
      <Rangee
        geometrie={geometries.assise}
        couleur={c.rouge}
        positions={SIEGES.map((s) => ({ ...s, y: 0.5 }))}
      />
      <Rangee
        geometrie={geometries.dossier}
        couleur={c.rouge}
        positions={SIEGES.map((s) => ({ ...s, x: s.x + 0.35, y: 0.95 }))}
      />
    </group>
  )
}

/** Le soufflet entre les deux wagons : un couloir étroit et sombre. */
function Soufflet({ c }) {
  const { x1, x2, demi } = SOUFFLET
  return (
    <group>
      <Bloc x1={x1} x2={x2} y1={-0.1} y2={0} z1={-demi} z2={demi} couleur={c.metal} />
      <Bloc x1={x1} x2={x2} y1={2.1} y2={2.2} z1={-demi} z2={demi} couleur={c.fond} />
      <Bloc x1={x1} x2={x2} y1={0} y2={2.1} z1={-demi - 0.1} z2={-demi} couleur={c.fond} />
      <Bloc x1={x1} x2={x2} y1={0} y2={2.1} z1={demi} z2={demi + 0.1} couleur={c.fond} />
    </group>
  )
}

const TEINTES = ['or', 'rouge', 'violet', 'creme', 'tapis', 'couchant', 'metal']

/** Une vitrine : socle, cloche de verre, objet qui tourne, cartel au mur. */
function Vitrine({ vitrine, inv, c, geometries, materiau, t, langue }) {
  const objet = useRef(null)
  useFrame((_, delta) => {
    if (objet.current) objet.current.rotation.y += delta * 0.8
  })
  const cartel = useMemo(() => {
    const traduite = inventionTraduite(inv, langue)
    const map = textureCartel(c, {
      symbole: CATEGORIES[inv.categorie]?.symbole ?? '✨',
      annee: traduite.annee,
      nom: traduite.nom.texte,
      resume: traduite.resume.texte,
      mention: inv.fiction ? t('train.futur') : t('train.reel'),
      fiction: inv.fiction,
    })
    return new MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: '#ffffff',
      emissiveIntensity: 0.45,
    })
  }, [inv, c, t, langue])
  useEffect(
    () => () => {
      cartel.map.dispose()
      cartel.dispose()
    },
    [cartel],
  )
  const { x, z, cote } = vitrine
  return (
    <group>
      <mesh geometry={geometries.socle} position={[x, 0.45, z]}>
        <meshStandardMaterial color={c.bois} />
      </mesh>
      <mesh position={[x, 0.92, z]}>
        <boxGeometry args={[1.04, 0.04, 0.74]} />
        <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[x, 1.25, z]}>
        <boxGeometry args={[0.8, 0.62, 0.6]} />
        <meshStandardMaterial color={c.creme} transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <mesh ref={objet} geometry={geometries.objet} material={materiau} position={[x, 1.22, z]} />
      <mesh
        geometry={geometries.cartel}
        material={cartel}
        position={[x, 1.75, cote * (MUSEE.z2 - 0.06)]}
        rotation-y={cote > 0 ? Math.PI : 0}
      />
    </group>
  )
}

/** Le wagon-musée : murs sombres, tapis rouge, vitrines, porte dorée du casino au bout. */
function Musee({ c, geometries, t, langue }) {
  const { x1, x2, z1, z2, hauteur: h } = MUSEE
  const materiaux = useMemo(
    () =>
      TEINTES.map(
        (nom) =>
          new MeshStandardMaterial({
            color: c[nom],
            emissive: c[nom],
            emissiveIntensity: 0.45,
            metalness: 0.3,
            roughness: 0.35,
          }),
      ),
    [c],
  )
  useEffect(() => () => materiaux.forEach((m) => m.dispose()), [materiaux])
  const categories = Object.keys(CATEGORIES)
  const porte = PORTE_CASINO.demi
  return (
    <group>
      <Bloc x1={x1} x2={x2} y1={-0.1} y2={0} z1={z1} z2={z2} couleur={c.bois} />
      <Bloc x1={x1} x2={x2} y1={0} y2={0.01} z1={-0.75} z2={0.75} couleur={c.rouge} />
      <Bloc x1={x1} x2={x2} y1={h} y2={h + 0.1} z1={z1} z2={z2} couleur={c.fond} />
      <Bloc x1={x1} x2={x2} y1={h - 0.05} y2={h} z1={-0.1} z2={0.1} couleur={c.or} emissif={c.or} />
      {/* Murs latéraux, avec une moulure dorée */}
      {[z1, z2].map((z) => (
        <group key={z}>
          <Bloc x1={x1} x2={x2} y1={0} y2={h} z1={z - 0.05} z2={z + 0.05} couleur={c.fond} />
          <Bloc x1={x1} x2={x2} y1={2.45} y2={2.5} z1={z - 0.08} z2={z + 0.08} couleur={c.or} />
          <Bloc x1={x1} x2={x2} y1={0.15} y2={0.2} z1={z - 0.08} z2={z + 0.08} couleur={c.or} />
        </group>
      ))}
      {/* Arrière, ouvert sur le soufflet */}
      <Bloc x1={x2} x2={x2 + 0.1} y1={0} y2={h} z1={z1} z2={-SOUFFLET.demi} couleur={c.fond} />
      <Bloc x1={x2} x2={x2 + 0.1} y1={0} y2={h} z1={SOUFFLET.demi} z2={z2} couleur={c.fond} />
      <Bloc
        x1={x2}
        x2={x2 + 0.1}
        y1={2.1}
        y2={h}
        z1={-SOUFFLET.demi}
        z2={SOUFFLET.demi}
        couleur={c.fond}
      />
      {/* Avant : la porte du casino, encadrée d'or, et sa lumière */}
      <Bloc x1={x1 - 0.1} x2={x1} y1={0} y2={h} z1={z1} z2={-porte} couleur={c.fond} />
      <Bloc x1={x1 - 0.1} x2={x1} y1={0} y2={h} z1={porte} z2={z2} couleur={c.fond} />
      <Bloc x1={x1 - 0.1} x2={x1} y1={2.3} y2={h} z1={-porte} z2={porte} couleur={c.fond} />
      <Bloc
        x1={x1 - 0.02}
        x2={x1 + 0.08}
        y1={0}
        y2={2.4}
        z1={-porte - 0.1}
        z2={-porte}
        couleur={c.or}
      />
      <Bloc
        x1={x1 - 0.02}
        x2={x1 + 0.08}
        y1={0}
        y2={2.4}
        z1={porte}
        z2={porte + 0.1}
        couleur={c.or}
      />
      <Bloc
        x1={x1 - 0.02}
        x2={x1 + 0.08}
        y1={2.3}
        y2={2.4}
        z1={-porte - 0.1}
        z2={porte + 0.1}
        couleur={c.or}
      />
      <mesh position={[x1 - 0.7, 1.15, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[porte * 2 + 0.4, 2.4]} />
        <meshBasicMaterial color={c.or} toneMapped={false} />
      </mesh>
      <pointLight position={[x1 + 0.8, 1.8, 0]} intensity={3} distance={5} color={c.or} />
      {[-10, -16, -22].map((x) => (
        <pointLight key={x} position={[x, h - 0.3, 0]} intensity={5} distance={8} color={c.creme} />
      ))}
      {EXPOSITION.map(({ vitrine, inv }) => (
        <Vitrine
          key={inv.id}
          vitrine={vitrine}
          inv={inv}
          c={c}
          geometries={geometries}
          materiau={materiaux[categories.indexOf(inv.categorie) % materiaux.length] ?? materiaux[0]}
          t={t}
          langue={langue}
        />
      ))}
      <Etiquette
        texte={t('train.musee')}
        position={[SOUFFLET.x2 - 0.2, 2.3, 0]}
        hauteur={0.22}
        distanceCachee={1}
        distanceVisible={2}
      />
      <Etiquette
        texte={t('train.casino')}
        position={[x1 + 0.1, 2.6, 0]}
        hauteur={0.26}
        distanceCachee={1.2}
        distanceVisible={2.5}
      />
    </group>
  )
}

export default function Interieur({
  entree = DEPART_WAGON,
  debut,
  depart,
  tunnel,
  assis = false,
  onDebout,
  onCible,
  onPosition,
  bloque,
  t,
  langue,
}) {
  const c = useCouleursArrivee()
  const avance = useRef(0)
  const secousse = useRef(0)
  const [debout, setDebout] = useState(!assis)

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
      socle: new BoxGeometry(1, 0.9, 0.7),
      objet: new IcosahedronGeometry(0.17, 0),
      cartel: new BoxGeometry(0.9, 1.18, 0.02),
    }),
    [],
  )
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries])

  useFrame((_, delta) => {
    // Le train prend de la vitesse en douceur, puis roule à vitesse constante.
    if (depart) {
      const k = Math.min(1, (Date.now() - depart) / MISE_EN_VITESSE)
      avance.current += VITESSE_MAX * k * k * Math.min(delta, 0.05)
      // Petite secousse au démarrage (0,6 s).
      const s = (Date.now() - depart) / 600
      secousse.current = s < 1 ? Math.sin(s * 40) * 0.025 * (1 - s) : 0
    }
  })

  return (
    <>
      <color attach="background" args={[tunnel ? c.fond : c.couchant]} />
      <fog attach="fog" args={[tunnel ? c.fond : c.couchant, tunnel ? 6 : 40, tunnel ? 40 : 160]} />
      <hemisphereLight args={[c.creme, c.terre, tunnel ? 0.35 : 0.8]} />
      <directionalLight position={[-20, 10, -30]} intensity={tunnel ? 0 : 1} color={c.couchant} />
      <pointLight position={[0, 2.2, 0]} intensity={tunnel ? 6 : 4} distance={9} color={c.creme} />

      <Wagon c={c} debut={debut} geometries={geometries} />
      <Soufflet c={c} />
      <Musee c={c} geometries={geometries} t={t} langue={langue} />

      {tunnel ? (
        <Tunnel avance={avance} c={c} geometries={geometries} />
      ) : (
        <Paysage avance={avance} c={c} geometries={geometries} />
      )}
      {!debout && (
        <Assis
          debut={debut}
          debout={entree}
          secousse={secousse}
          onDebout={() => {
            setDebout(true)
            onDebout?.()
          }}
        />
      )}
      {debout && (
        <Marcheur
          depart={entree}
          corriger={glisser}
          cibles={CIBLES_TRAIN}
          onCible={onCible}
          onPosition={onPosition}
          bloque={bloque}
          secousse={secousse}
        />
      )}
    </>
  )
}
