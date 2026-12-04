// Le bâtiment : sols des zones, tapis rouge, murs, plafond, panneaux et lumières.
// Tout est construit depuis plan.js. Formes simples = rendu léger.
// Pendant une traversée, l'« éclairage de secours » (surprise de aleatoires.js) baisse
// doucement les lumières de la salle pendant 5 s, sans clignoter (rien en mouvement réduit).
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'
import { useContenus } from '../i18n/contenus'
import { DUREE_ECLAIRAGE, useAleatoires } from '../traversee/aleatoires'
import Etiquette from './Etiquette'
import {
  ENCEINTE,
  HAUTEUR_MURS,
  LARGEUR_BORDURE,
  LARGEUR_TAPIS,
  MURS,
  PANNEAUX,
  TAPIS_ROUGE,
  ZONES,
} from './plan'
import { useCouleursCasino } from './useCouleursCasino'

const dimensions = ({ x1, x2, z1, z2 }) => ({
  cx: (x1 + x2) / 2,
  cz: (z1 + z2) / 2,
  lx: x2 - x1,
  lz: z2 - z1,
})

// Le tapis rouge : des bandes entre les points du parcours, et des disques aux virages.
// (Les allers-retours du parcours ne sont dessinés qu'une fois.)
const SEGMENTS = TAPIS_ROUGE.slice(1)
  .map((b, i) => [TAPIS_ROUGE[i], b])
  .filter(
    ([a, b], i, tous) =>
      !tous.slice(0, i).some(([c, d]) => c.x === b.x && c.z === b.z && d.x === a.x && d.z === a.z),
  )

function Tapis({ largeur, hauteur, couleur }) {
  return (
    <group position-y={hauteur}>
      {SEGMENTS.map(([a, b], i) => {
        const longueur = Math.hypot(b.x - a.x, b.z - a.z)
        return (
          <mesh
            key={i}
            position={[(a.x + b.x) / 2, 0, (a.z + b.z) / 2]}
            rotation-y={Math.atan2(b.x - a.x, b.z - a.z)}
          >
            <boxGeometry args={[largeur, 0.01, longueur]} />
            <meshStandardMaterial color={couleur} roughness={0.9} />
          </mesh>
        )
      })}
      {TAPIS_ROUGE.map((p, i) => (
        <mesh key={i} position={[p.x, 0, p.z]}>
          <cylinderGeometry args={[largeur / 2, largeur / 2, 0.01, 24]} />
          <meshStandardMaterial color={couleur} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

const BAISSE = 0.65 // les lumières descendent à 35 %
const FONDU = 1500 // ms pour descendre, puis pour remonter

// Facteur d'éclairage (1 = normal) à t ms du début de l'éclairage de secours.
function facteurSecours(t) {
  if (t < 0 || t >= DUREE_ECLAIRAGE) return 1
  const k = Math.min(1, t / FONDU, (DUREE_ECLAIRAGE - t) / FONDU)
  const doux = k * k * (3 - 2 * k) // départ et arrivée en douceur
  return 1 - BAISSE * doux
}

/** Applique l'éclairage de secours aux lumières d'un groupe (rendu demandé seulement pendant 5 s). */
function useEclairageSecours(groupe) {
  const { eclairageDepuis } = useAleatoires()
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const invalidate = useThree((s) => s.invalidate)
  const dernier = useRef(1)

  useEffect(() => {
    if (eclairageDepuis) invalidate()
  }, [eclairageDepuis, invalidate])

  useFrame(() => {
    const t = Date.now() - eclairageDepuis
    const enCours = !mouvementReduit && eclairageDepuis > 0 && t < DUREE_ECLAIRAGE
    const f = enCours ? facteurSecours(t) : 1
    // Des images seulement pendant ces 5 s (puis une dernière, au retour à la normale).
    if (enCours) invalidate()
    if (f === dernier.current) return
    dernier.current = f
    groupe.current?.traverse((objet) => {
      if (!objet.isLight) return
      objet.userData.intensiteNormale ??= objet.intensity
      objet.intensity = objet.userData.intensiteNormale * f
    })
  })
}

export default function Salle() {
  const c = useCouleursCasino()
  const { lieu } = useContenus()
  const enceinte = dimensions(ENCEINTE)
  const groupe = useRef(null)
  useEclairageSecours(groupe)

  return (
    <group ref={groupe}>
      {/* Lumière d'ambiance chaude et lumière principale */}
      <hemisphereLight args={[c.creme, c.fond, 0.9]} />
      <directionalLight position={[6, 14, 10]} intensity={1.1} color={c.creme} />

      {/* Sol général, plafond */}
      <mesh rotation-x={-Math.PI / 2} position={[enceinte.cx, 0, enceinte.cz]}>
        <planeGeometry args={[enceinte.lx, enceinte.lz]} />
        <meshStandardMaterial color={c.sol} roughness={0.95} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[enceinte.cx, HAUTEUR_MURS, enceinte.cz]}>
        <planeGeometry args={[enceinte.lx, enceinte.lz]} />
        <meshStandardMaterial color={c.fond} roughness={1} />
      </mesh>

      {/* Sol de chaque zone, et son lustre (lumière dorée) */}
      {ZONES.map((zone, i) => {
        const { cx, cz, lx, lz } = dimensions(zone)
        return (
          <group key={zone.id}>
            <mesh rotation-x={-Math.PI / 2} position={[cx, 0.002 * (i + 1), cz]}>
              <planeGeometry args={[lx, lz]} />
              <meshStandardMaterial color={c[`sol-${zone.id}`]} roughness={0.95} />
            </mesh>
            <group position={[cx, HAUTEUR_MURS - 0.6, cz]}>
              <pointLight intensity={26} distance={20} color={c.or} />
              <mesh>
                <sphereGeometry args={[0.35, 24, 24]} />
                <meshStandardMaterial color={c.or} emissive={c.or} emissiveIntensity={0.8} />
              </mesh>
            </group>
          </group>
        )
      })}

      {/* Tapis rouge bordé d'or : il guide la visite */}
      <Tapis largeur={LARGEUR_BORDURE} hauteur={0.014} couleur={c.or} />
      <Tapis largeur={LARGEUR_TAPIS} hauteur={0.02} couleur={c['tapis-rouge']} />

      {/* Murs, avec une frise dorée en haut */}
      {MURS.map((m, i) => {
        const { cx, cz, lx, lz } = dimensions(m)
        return (
          <group key={i} position={[cx, 0, cz]}>
            <mesh position-y={HAUTEUR_MURS / 2}>
              <boxGeometry args={[lx, HAUTEUR_MURS, lz]} />
              <meshStandardMaterial color={c.bois} roughness={0.8} />
            </mesh>
            <mesh position-y={HAUTEUR_MURS - 0.6}>
              <boxGeometry args={[lx + 0.04, 0.15, lz + 0.04]} />
              <meshStandardMaterial color={c.or} metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        )
      })}

      {/* Panneaux d'orientation */}
      {PANNEAUX.map(({ texte, x, z }) => (
        <Etiquette key={texte} texte={lieu(texte).texte} position={[x, 3.7, z]} hauteur={0.38} />
      ))}
    </group>
  )
}
