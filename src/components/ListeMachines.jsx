// Navigation accessible du casino : c'est elle (et pas la 3D) qui porte l'accès clavier
// et lecteur d'écran. En 3D elle flotte à côté de la salle, en 2D elle devient la salle.
export default function ListeMachines({ machines, focus, onChoisir, variante = 'grille' }) {
  return (
    <nav aria-labelledby="liste-machines-titre" className={`liste-machines liste-${variante}`}>
      <h2 id="liste-machines-titre" className="liste-machines-titre">
        Les machines du musée
      </h2>
      <ul>
        {machines.map((m) => (
          <li key={m.id}>
            <button
              className={`carte-machine${focus === m.id ? ' active' : ''}`}
              onClick={() => onChoisir(m.id)}
              aria-current={focus === m.id ? 'true' : undefined}
            >
              <span className="carte-machine-mecanique">{m.mecanique}</span>
              <span className="carte-machine-nom">{m.nom}</span>
              {variante === 'grille' && (
                <span className="carte-machine-accroche">{m.accroche}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
