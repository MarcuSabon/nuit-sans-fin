import { getInvention } from '../data/inventions.js'
import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'

export default function FichesInventions({ ids, ref }) {
  const { invention: traduire } = useContenus()
  return (
    <ul ref={ref} tabIndex={-1} className="fiches" aria-label="Inventions révélées">
      {ids
        .map(getInvention)
        .filter(Boolean)
        .map((inv) => {
          const ti = traduire(inv)
          return (
            <li key={inv.id}>
              <Traduit as="strong" valeur={ti.nom} />
              {inv.fiction && <span className="souvenir-futur"> Souvenir du futur — fiction</span>}
              {' — '}
              {ti.annee}, <Traduit valeur={ti.inventeur} /> (<Traduit valeur={ti.lieu} />
              ). <Traduit valeur={ti.resume} /> {inv.aVerifier && <span>Fait à vérifier. </span>}
              {inv.source && (
                <a href={inv.source} target="_blank" rel="noreferrer">
                  En savoir plus
                  <span className="visually-hidden"> sur {inv.nom} (nouvel onglet)</span>
                </a>
              )}
            </li>
          )
        })}
    </ul>
  )
}
