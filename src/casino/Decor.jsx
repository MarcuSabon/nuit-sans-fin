// Décor non jouable : machines à sous, tables, bar, accueil, coffre, plantes et personnages.
// Modèles low-poly des kits Kenney (CC0, voir modeles.js) ; tables et comptoirs dessinés ici.
import { useContenus } from '../i18n/contenus'
import Etiquette from './Etiquette'
import {
  ACCUEIL,
  BAR,
  BOISSONS,
  CAISSE,
  CANAPES,
  COFFRE,
  MACHINES_DECOR,
  PERSONNAGES,
  PLANTES,
  PORTE_MUSEE,
  TABLES_BLACKJACK,
  TABLES_ROULETTE,
  TABLES_VIP,
  TABOURETS,
} from './plan'
import { useModele } from './modeles'
import { useCouleursCasino } from './useCouleursCasino'

const dimensions = ({ x1, x2, z1, z2 }) => ({
  cx: (x1 + x2) / 2,
  cz: (z1 + z2) / 2,
  lx: x2 - x1,
  lz: z2 - z1,
})

/** Un modèle Kenney posé à un endroit (voir modeles.js). */
function Objet({ nom, x, y = 0, z, rotation = 0 }) {
  const objet = useModele(nom)
  return <primitive object={objet} position={[x, y, z]} rotation-y={rotation} />
}

/** Table rectangulaire : pied, plateau en bois, tapis de jeu. */
function Table({ zone, tapis, hauteur = 0.85, children }) {
  const c = useCouleursCasino()
  const { cx, cz, lx, lz } = dimensions(zone)
  return (
    <group position={[cx, 0, cz]}>
      <mesh position-y={hauteur / 2}>
        <boxGeometry args={[lx * 0.5, hauteur, lz * 0.4]} />
        <meshStandardMaterial color={c.bois} roughness={0.8} />
      </mesh>
      <mesh position-y={hauteur}>
        <boxGeometry args={[lx, 0.1, lz]} />
        <meshStandardMaterial color={c.bois} roughness={0.7} />
      </mesh>
      <mesh position-y={hauteur + 0.06}>
        <boxGeometry args={[lx - 0.25, 0.02, lz - 0.25]} />
        <meshStandardMaterial color={tapis} roughness={0.95} />
      </mesh>
      {children}
    </group>
  )
}

/** Cylindre de roulette posé à l'ouest de la table. */
function Cylindre({ zone }) {
  const c = useCouleursCasino()
  const { lx } = dimensions(zone)
  return (
    <group position={[-lx / 2 + 0.6, 0.93, 0]}>
      <mesh>
        <cylinderGeometry args={[0.55, 0.5, 0.1, 32]} />
        <meshStandardMaterial color={c.bois} roughness={0.6} />
      </mesh>
      <mesh position-y={0.06}>
        <cylinderGeometry args={[0.45, 0.45, 0.03, 32]} />
        <meshStandardMaterial color={c.rouge} roughness={0.5} />
      </mesh>
      <mesh position-y={0.14}>
        <coneGeometry args={[0.1, 0.16, 16]} />
        <meshStandardMaterial color={c.or} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Comptoir (bar, accueil, coffre) : un bloc avec un plateau doré. */
function Comptoir({ zone, teinte, hauteur = 1.1 }) {
  const c = useCouleursCasino()
  const { cx, cz, lx, lz } = dimensions(zone)
  return (
    <group position={[cx, 0, cz]}>
      <mesh position-y={hauteur / 2}>
        <boxGeometry args={[lx, hauteur, lz]} />
        <meshStandardMaterial color={teinte} roughness={0.6} />
      </mesh>
      <mesh position-y={hauteur + 0.04}>
        <boxGeometry args={[lx + 0.1, 0.08, lz + 0.1]} />
        <meshStandardMaterial color={c.or} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Personnage (modèle Kenney) et son nom au-dessus, éventuellement sur une estrade. */
function Personnage({ nom, x, z, rotation, modele, rehausseur = 0 }) {
  const c = useCouleursCasino()
  const { lieu } = useContenus()
  return (
    <group position={[x, 0, z]} rotation-y={rotation}>
      {rehausseur > 0 && (
        <group>
          <mesh position-y={rehausseur / 2}>
            <boxGeometry args={[0.9, rehausseur, 0.7]} />
            <meshStandardMaterial color={c.bois} roughness={0.7} />
          </mesh>
          <mesh position-y={rehausseur + 0.01}>
            <boxGeometry args={[0.94, 0.02, 0.74]} />
            <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      )}
      <Objet nom={`personnage-${modele}`} x={0} y={rehausseur} z={0} />
      <Etiquette texte={lieu(nom).texte} position={[0, 2.05 + rehausseur, 0]} hauteur={0.2} />
    </group>
  )
}

const milieu = (b) => (b.x1 + b.x2) / 2
const BAR_HAUTEUR = 1.18 // dessus des comptoirs (bar, accueil)

/** Porte dorée du mur sud : retour au wagon-musée de la navette (lumière derrière le cadre). */
function PorteMusee({ texte }) {
  const c = useCouleursCasino()
  const { x, z, largeur } = PORTE_MUSEE
  const h = 2.6
  return (
    <group position={[x, 0, z - 0.02]}>
      <mesh position={[0, h / 2, 0]} rotation-y={Math.PI}>
        <planeGeometry args={[largeur, h]} />
        <meshBasicMaterial color={c.or} toneMapped={false} />
      </mesh>
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[(cote * (largeur + 0.2)) / 2, h / 2, -0.05]}>
          <boxGeometry args={[0.2, h + 0.2, 0.2]} />
          <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.1, -0.05]}>
        <boxGeometry args={[largeur + 0.4, 0.2, 0.2]} />
        <meshStandardMaterial color={c.or} metalness={0.6} roughness={0.35} />
      </mesh>
      <pointLight position={[0, 2, -0.8]} intensity={4} distance={6} color={c.or} />
      <Etiquette texte={texte} position={[0, h + 0.55, -0.1]} hauteur={0.26} />
    </group>
  )
}

export default function Decor() {
  const c = useCouleursCasino()
  const { lieu } = useContenus()
  return (
    <group>
      {MACHINES_DECOR.map(({ x, z, rotation }, i) => (
        <Objet key={i} nom="machineASous" x={x} z={z} rotation={rotation} />
      ))}

      <PorteMusee texte={lieu('Wagon-musée de la navette').texte} />

      {TABLES_BLACKJACK.map((t, i) => (
        <Table key={`bj${i}`} zone={t} tapis={c.tapis} />
      ))}
      {TABLES_ROULETTE.map((t, i) => (
        <Table key={`ro${i}`} zone={t} tapis={c.tapis}>
          <Cylindre zone={t} />
        </Table>
      ))}
      {TABLES_VIP.map((t, i) => (
        <Table key={`vip${i}`} zone={t} tapis={c.rouge} />
      ))}

      <Comptoir zone={ACCUEIL} teinte={c.bois} />
      <Etiquette
        texte={lieu('Accueil').texte}
        position={[milieu(ACCUEIL), 3, (ACCUEIL.z1 + ACCUEIL.z2) / 2]}
      />

      <Comptoir zone={BAR} teinte={c.violet} />
      <Etiquette
        texte={lieu('Bar Lounge').texte}
        position={[milieu(BAR), 3, (BAR.z1 + BAR.z2) / 2]}
      />
      {TABOURETS.map(({ x, z }, i) => (
        <Objet key={i} nom="tabouret" x={x} z={z} />
      ))}
      {BOISSONS.map(({ modele, x, z }, i) => (
        <Objet key={i} nom={modele} x={x} y={BAR_HAUTEUR} z={z} />
      ))}
      <Objet nom="caisse" {...CAISSE} y={BAR_HAUTEUR} />
      {PLANTES.map((p, i) => (
        <Objet key={i} nom="plante" {...p} />
      ))}
      {CANAPES.map((p, i) => (
        <Objet key={i} nom="canape" {...p} />
      ))}

      {/* Coffre-fort du salon VIP, avec sa roue dorée */}
      <Comptoir zone={COFFRE} teinte={c.metal} hauteur={1.8} />
      <mesh position={[milieu(COFFRE), 1, COFFRE.z2 + 0.03]}>
        <torusGeometry args={[0.35, 0.05, 12, 32]} />
        <meshStandardMaterial color={c.or} metalness={0.8} roughness={0.25} />
      </mesh>

      {PERSONNAGES.filter((p) => !p.guide).map((p) => (
        <Personnage key={p.nom} {...p} />
      ))}
    </group>
  )
}
