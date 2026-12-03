// Menu affiché à l'arrivée et à chaque Échap : rappelle les touches et relance la visite.
import { useEffect, useRef } from 'react'

const TOUCHES = [
  { touches: ['Z', 'Q', 'S', 'D'], action: 'Se déplacer (ou flèches ↑ ↓)' },
  { touches: ['Souris'], action: 'Regarder autour de soi (ou flèches ← →)' },
  { touches: ['Maj'], action: 'Courir' },
  { touches: ['Espace'], action: 'Sauter' },
  { touches: ['E'], action: "S'accroupir (maintenir)" },
  { touches: ['Clic', 'F'], action: 'Jouer à la machine visée, parler à un personnage' },
  { touches: ['Échap'], action: 'Ouvrir ce menu' },
]

export default function MenuPause({ premiereFois, onEntrer }) {
  const bouton = useRef(null)

  // Le focus va sur « Entrer » : Entrée ou Espace relance aussitôt la visite.
  useEffect(() => bouton.current?.focus(), [])

  return (
    <div
      className="casino-menu"
      // Un clic à côté du panneau relance aussi la visite.
      onClick={(e) => e.target === e.currentTarget && onEntrer()}
    >
      <section className="casino-menu-panneau" role="dialog" aria-labelledby="menu-titre">
        <h2 id="menu-titre">{premiereFois ? 'Bienvenue au Casino des Inventions' : 'Pause'}</h2>
        <button ref={bouton} className="btn" onClick={onEntrer}>
          {premiereFois ? 'Entrer dans la salle' : 'Reprendre la visite'}
        </button>
        <h3>Les touches</h3>
        <dl className="casino-menu-touches">
          {TOUCHES.map(({ touches, action }) => (
            <div key={action}>
              <dt>
                {touches.map((t) => (
                  <kbd key={t}>{t}</kbd>
                ))}
              </dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
