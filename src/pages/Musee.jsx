import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { INVENTIONS, formaterAnnee, getInvention } from '../data/inventions'
import NotFound from './NotFound'

function ListeInventions({ inventions }) {
  return (
    <ul className="list">
      {inventions.map((inv) => (
        <li key={inv.id}>
          {formaterAnnee(inv.annee, inv.environ)} ·{' '}
          <Link to={`/inventions/${inv.id}`}>{inv.nom}</Link>
        </li>
      ))}
    </ul>
  )
}

function Mur() {
  const [souvenirs, setSouvenirs] = useState(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    const controleur = new AbortController()
    fetch('/api/souvenirs', { signal: controleur.signal })
      .then((reponse) => reponse.json())
      .then((ids) => setSouvenirs(ids.map(getInvention).filter(Boolean)))
      .catch(() => {
        if (!controleur.signal.aborted) setErreur(true)
      })
    return () => controleur.abort()
  }, [])

  return (
    <section className="container">
      <h1>Mur des souvenirs</h1>
      {erreur && <p role="alert">Le mur des souvenirs est indisponible.</p>}
      {!erreur && souvenirs === null && <p role="status">Chargement…</p>}
      {souvenirs?.length === 0 && <p>Aucun souvenir épinglé.</p>}
      {souvenirs?.length > 0 && <ListeInventions inventions={souvenirs} />}
      <Link to="/inventions">Voir le catalogue</Link>
    </section>
  )
}

export default function Musee({ mode }) {
  const { id } = useParams()
  if (mode === 'mur') return <Mur />
  if (mode === 'catalogue') {
    return (
      <section className="container">
        <h1>Catalogue des inventions</h1>
        <ListeInventions inventions={[...INVENTIONS].reverse()} />
      </section>
    )
  }
  const inv = getInvention(id)
  if (!inv) return <NotFound />
  return (
    <article className="container">
      <h1>{inv.nom}</h1>
      <p>
        {formaterAnnee(inv.annee, inv.environ)} · {inv.inventeur} · {inv.lieu}
      </p>
      <p>{inv.resume}</p>
      {inv.source && (
        <p>
          <a href={inv.source}>Lire la source</a>
        </p>
      )}
      <Link to="/inventions">Retour au catalogue</Link>
    </article>
  )
}
