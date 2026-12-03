import { getInvention, formaterAnnee } from '../data/inventions.js'

export default function FichesInventions({ ids, ref }) {
  return (
    <ul ref={ref} tabIndex={-1} className="fiches" aria-label="Inventions révélées">
      {ids
        .map(getInvention)
        .filter(Boolean)
        .map((inv) => (
          <li key={inv.id}>
            <strong>{inv.nom}</strong>
            {inv.fiction && <span className="souvenir-futur"> Souvenir du futur — fiction</span>}
            {' — '}
            {formaterAnnee(inv.annee, inv.environ)}, {inv.inventeur} ({inv.lieu}). {inv.resume}{' '}
            {inv.aVerifier && <span>Fait à vérifier. </span>}
            {inv.source && (
              <a href={inv.source} target="_blank" rel="noreferrer">
                En savoir plus
                <span className="visually-hidden"> sur {inv.nom} (nouvel onglet)</span>
              </a>
            )}
          </li>
        ))}
    </ul>
  )
}
