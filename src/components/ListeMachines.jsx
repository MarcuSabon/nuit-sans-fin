import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'
import { useTraduction } from '../i18n/useTraduction'

// Navigation accessible du casino : c'est elle (et pas la 3D) qui porte l'accès clavier
// et lecteur d'écran. En 3D elle flotte à côté de la salle, en 2D elle devient la salle.
export default function ListeMachines({ machines, focus, onChoisir, variante = 'grille' }) {
  const { t } = useTraduction()
  const { machine: traduire } = useContenus()

  return (
    <nav aria-labelledby="liste-machines-titre" className={`liste-machines liste-${variante}`}>
      <h2 id="liste-machines-titre" className="liste-machines-titre">
        {t('liste.titre')}
      </h2>
      <ul>
        {machines.map((m) => {
          const tm = traduire(m)
          return (
            <li key={m.id}>
              <button
                className={`carte-machine${focus === m.id ? ' active' : ''}`}
                onClick={() => onChoisir(m.id)}
                aria-current={focus === m.id ? 'true' : undefined}
              >
                <Traduit valeur={tm.mecanique} className="carte-machine-mecanique" />
                <Traduit valeur={tm.nom} className="carte-machine-nom" />
                {variante === 'grille' && (
                  <Traduit valeur={tm.accroche} className="carte-machine-accroche" />
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
