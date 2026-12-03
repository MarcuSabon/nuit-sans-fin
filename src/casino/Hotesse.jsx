// L'hôtesse de l'accueil. Au repos, elle est sur son estrade derrière le comptoir. Quand le
// visiteur lui demande une machine (guide), elle descend, marche jusqu'à la machine en
// l'attendant s'il traîne, et une ligne dorée au sol lui montre le chemin. Une fois le visiteur
// arrivé, elle retourne à l'accueil.
// Rendu à la demande : on ne redemande des images que pendant qu'elle marche.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimationMixer, LoopRepeat } from 'three'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'
import { longueur, pointA, trouverChemin } from './chemin'
import { placeDevant } from './deplacement'
import Etiquette from './Etiquette'
import { MACHINES } from './machines/registre'
import { useAnimationsModele, useModele } from './modeles'
import { PERSONNAGES } from './plan'
import { useCouleursCasino } from './useCouleursCasino'

const HOTESSE = PERSONNAGES.find((p) => p.guide)
const VITESSE = 2.2 // m/s, un peu moins vite que le visiteur
const AVANCE_MAX = 5 // elle attend si le visiteur est plus loin que ça derrière elle
const DISTANCE_ARRIVEE = 1.6 // le visiteur est arrivé devant la machine
const MAISON = { x: HOTESSE.x, z: HOTESSE.z }
const ESTRADE = HOTESSE.rehausseur ?? 0

/** Ligne dorée au sol : bandes le long du chemin et flèches tous les 1,2 m. */
function LigneGuide({ chemin }) {
  const c = useCouleursCasino()
  const fleches = useMemo(() => {
    const total = longueur(chemin)
    const liste = []
    for (let d = 0.8; d < total - 0.4; d += 1.2) liste.push(pointA(chemin, d))
    return liste
  }, [chemin])

  return (
    <group position-y={0.035}>
      {chemin.slice(1).map((b, k) => {
        const a = chemin[k]
        const l = Math.hypot(b.x - a.x, b.z - a.z)
        return (
          <mesh
            key={k}
            position={[(a.x + b.x) / 2, 0, (a.z + b.z) / 2]}
            rotation-y={Math.atan2(b.x - a.x, b.z - a.z)}
          >
            <boxGeometry args={[0.08, 0.01, l]} />
            <meshBasicMaterial color={c.or} />
          </mesh>
        )
      })}
      {fleches.map((p, k) => (
        <group key={k} position={[p.x, 0.005, p.z]} rotation-y={p.cap - Math.PI / 2}>
          <mesh rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.22, 3]} />
            <meshBasicMaterial color={c.or} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function Hotesse({ guide, positionRef, onArrivee }) {
  const c = useCouleursCasino()
  const invalidate = useThree((s) => s.invalidate)
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const nomModele = `personnage-${HOTESSE.modele}`
  const corps = useModele(nomModele)
  const clips = useAnimationsModele(nomModele)
  const groupe = useRef(null)

  // Animation de marche (jouée seulement pendant qu'elle se déplace), créée hors du rendu.
  const anim = useRef(null)
  useEffect(() => {
    const mixer = new AnimationMixer(corps)
    const clip = clips.find((k) => k.name === 'walk')
    const marche = clip && mixer.clipAction(clip).setLoop(LoopRepeat, Infinity)
    anim.current = { mixer, marche }
    return () => mixer.stopAllAction()
  }, [corps, clips])

  // Trajets (calculés quand le guidage change, au moment où l'on connaît la position du
  // visiteur) : le sien jusqu'à côté de la machine, et celui du visiteur (la ligne au sol).
  const [trajet, setTrajet] = useState(null)

  // État de la marche : distance parcourue sur son trajet, sens (aller / retour / repos).
  const etat = useRef({ d: 0, sens: 'repos', guide: null })
  useEffect(() => invalidate(), [guide, invalidate])

  function commencer(e) {
    e.guide = guide
    const machine = MACHINES.find((m) => m.id === guide)
    if (!machine) {
      // Fin du guidage : elle repart vers l'accueil (si elle était partie).
      if (e.sens !== 'repos') e.sens = 'retour'
      setTrajet(null)
      return
    }
    const devant = placeDevant(machine)
    // Elle se place à côté de l'emplacement du visiteur, pour ne pas lui barrer la route.
    const cote = { x: devant.x + Math.cos(machine.rotation ?? 0) * 1.1, z: devant.z }
    const nouveau = {
      machine,
      devant,
      sien: trouverChemin(MAISON, cote, [MAISON]),
      ligne: trouverChemin(positionRef.current ?? MAISON, devant),
    }
    Object.assign(e, { d: 0, sens: 'aller', arrive: false, chemin: nouveau.sien, trajet: nouveau })
    anim.current?.marche?.reset().play()
    setTrajet(nouveau)
  }

  useFrame((_, delta) => {
    const g = groupe.current
    const e = etat.current
    const dt = Math.min(delta, 0.05)
    if (e.guide !== guide) commencer(e)
    const { chemin, trajet: t } = e
    const animation = anim.current

    if (e.sens === 'repos' || !chemin) {
      g.position.set(MAISON.x, ESTRADE, MAISON.z)
      g.rotation.y = HOTESSE.rotation
      return
    }

    const total = longueur(chemin)
    const visiteur = positionRef.current
    let enMarche = false

    if (e.sens === 'aller') {
      // Elle attend le visiteur s'il est trop loin derrière elle.
      const ici = pointA(chemin, e.d)
      const ecart = visiteur ? Math.hypot(visiteur.x - ici.x, visiteur.z - ici.z) : 0
      if (e.d < total && ecart < AVANCE_MAX) {
        e.d = Math.min(total, e.d + VITESSE * dt)
        enMarche = true
      }
      // Arrivée du visiteur devant la machine.
      const dv = visiteur ? Math.hypot(visiteur.x - t.devant.x, visiteur.z - t.devant.z) : 99
      if (dv < DISTANCE_ARRIVEE && !e.arrive) {
        e.arrive = true
        onArrivee(t.machine.id)
      }
    } else if (e.sens === 'retour') {
      e.d = Math.max(0, e.d - VITESSE * dt)
      enMarche = e.d > 0
      if (!enMarche) {
        e.sens = 'repos'
        // Retour à la pose de repos (sinon elle resterait figée en plein pas).
        animation?.marche?.stop()
        corps.traverse((o) => o.isSkinnedMesh && o.skeleton.pose())
      }
    }

    const p = pointA(chemin, e.d)
    g.position.set(p.x, e.d === 0 ? ESTRADE : 0, p.z)
    if (enMarche) g.rotation.y = e.sens === 'retour' ? p.cap + Math.PI : p.cap
    else if (visiteur && e.sens === 'aller') {
      g.rotation.y = Math.atan2(visiteur.x - p.x, visiteur.z - p.z) // elle se tourne vers lui
    }

    if (animation?.marche) {
      animation.marche.paused = !enMarche || mouvementReduit
      animation.mixer.update(enMarche ? dt : 0)
    }
    if (enMarche || e.sens === 'aller') invalidate()
  })

  return (
    <group>
      {/* Estrade derrière le comptoir */}
      <group position={[MAISON.x, 0, MAISON.z]}>
        <mesh position-y={ESTRADE / 2}>
          <boxGeometry args={[0.9, ESTRADE, 0.7]} />
          <meshStandardMaterial color={c.bois} roughness={0.7} />
        </mesh>
        <mesh position-y={ESTRADE + 0.01}>
          <boxGeometry args={[0.94, 0.02, 0.74]} />
          <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.35} />
        </mesh>
      </group>

      <group ref={groupe}>
        <primitive object={corps} />
        <Etiquette texte={HOTESSE.nom} position={[0, 2.05, 0]} hauteur={0.2} />
      </group>

      {trajet && <LigneGuide chemin={trajet.ligne} />}
    </group>
  )
}
