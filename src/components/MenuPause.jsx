// Menu affiché à l'arrivée et à chaque Échap : rappelle les touches et relance la visite.
import { useEffect, useRef } from 'react'
import Mascotte from './mascotte/Mascotte.jsx'
import { MACHINES } from '../casino/machines/registre.js'

const TOUCHES = [
  { touches: ['Z', 'Q', 'S', 'D'], action: 'Se déplacer (ou flèches ↑ ↓)' },
  { touches: ['Souris'], action: 'Regarder autour de soi (ou flèches ← →)' },
  { touches: ['Maj'], action: 'Courir' },
  { touches: ['Espace'], action: 'Sauter' },
  { touches: ['E'], action: "S'accroupir (maintenir)" },
  { touches: ['Clic', 'F'], action: 'Jouer à la machine visée' },
  { touches: ['Échap'], action: 'Ouvrir ce menu' },
]

export default function MenuPause({ premiereFois, onEntrer, onChoisir, sans3D, retourMachineId }) {
  const bouton = useRef(null)
  const retour = useRef(null)

  // Le focus va sur « Entrer » : Entrée ou Espace relance aussitôt la visite.
  useEffect(() => {
    ;(retourMachineId ? retour.current : (bouton.current ?? retour.current))?.focus()
  }, [retourMachineId])

  return (
    <div className="casino-menu">
      <section className="casino-menu-panneau" aria-labelledby="menu-titre">
        <h2 id="menu-titre">{premiereFois ? 'Bienvenue au Casino des Inventions' : 'Pause'}</h2>
        {sans3D && (
          <p>
            La 3D n'est pas disponible sur cet appareil. Tu peux découvrir les mêmes jeux depuis ce
            menu.
          </p>
        )}
        {!sans3D && (
          <button ref={bouton} className="btn" onClick={onEntrer}>
            {premiereFois ? 'Entrer dans la salle' : 'Reprendre la visite'}
          </button>
        )}
        <h3>Choisir une machine</h3>
        <ul className="menu-machines">
          {MACHINES.map((machine) => (
            <li key={machine.id}>
              <button
                ref={machine.id === (retourMachineId ?? MACHINES[0].id) ? retour : undefined}
                className="btn btn-secondary"
                onClick={() => onChoisir(machine.id)}
              >
                {machine.nom}
                {!['jackpot', 'roue'].includes(machine.id) && (
                  <span className="hint"> — En construction</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <Mascotte />
        {!sans3D && (
          <details className="menu-touches">
            <summary>Les touches et l’aide à la visite</summary>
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
            <p>
              Après être entré, clique dans la salle pour activer le regard à la souris. Les flèches
              permettent aussi de regarder. Échap libère la souris et ouvre le menu.
            </p>
          </details>
        )}
      </section>
    </div>
  )
}
