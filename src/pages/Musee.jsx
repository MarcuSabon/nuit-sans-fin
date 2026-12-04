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
          {inv.fiction && <span className="souvenir-futur"> Souvenir du futur — fiction</span>}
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
    let prochainReleve
    async function actualiser() {
      try {
        const reponse = await fetch('/api/souvenirs', { signal: controleur.signal })
        const ids = await reponse.json()
        if (controleur.signal.aborted) return
        setSouvenirs(ids.map(getInvention).filter(Boolean))
        setErreur(false)
      } catch {
        if (!controleur.signal.aborted) setErreur(true)
      } finally {
        if (!controleur.signal.aborted) prochainReleve = setTimeout(actualiser, 1000)
      }
    }
    void actualiser()
    return () => {
      controleur.abort()
      clearTimeout(prochainReleve)
    }
  }, [])

  return (
    <section className="container">
      <h1>Mur des souvenirs</h1>
      {erreur && <p role="alert">Le mur des souvenirs est indisponible.</p>}
      {!erreur && souvenirs === null && <p role="status">Chargement…</p>}
      <div aria-live="polite">
        {souvenirs?.length === 0 && <p>Aucun souvenir épinglé.</p>}
        {souvenirs?.length > 0 && <ListeInventions inventions={souvenirs} />}
      </div>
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
      {inv.fiction && <p className="souvenir-futur">Souvenir du futur — fiction</p>}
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
