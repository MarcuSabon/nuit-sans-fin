import { useEffect, useRef, useState } from 'react'
import { CATEGORIES } from '../../../data/inventions.js'
import { useProgression } from '../../../hooks/useProgression.js'
import { useMascotte } from '../../../hooks/useMascotte.js'
import { expliquerSelection } from '../../../ia/index.js'
import FichesInventions from '../../../components/FichesInventions.jsx'
import { probabilitesThemes, tirerVisite } from './tirage.js'

export default function Jeu() {
  const { decouvertes, enregistrer } = useProgression()
  const { controleur, contexte } = useMascotte()
  const [visite, setVisite] = useState(null)
  const fiches = useRef(null)
  const ouvertureId = contexte.ouvertureId
  const themes = probabilitesThemes(decouvertes)

  useEffect(() => {
    controleur.publierEtatJeu({
      ouvertureId,
      phase: visite ? 'visite' : 'pret',
      partieId: null,
      secoursDisponible: false,
    })
  }, [controleur, ouvertureId, visite])

  function lancer() {
    const choix = tirerVisite(decouvertes)
    choix.ids.forEach((id) => enregistrer(id, 'vu'))
    setVisite(choix)
    requestAnimationFrame(() => fiches.current?.focus())
  }

  return (
    <section lang="fr" aria-label="Visite guidée par la roue">
      <p>
        La roue choisit un thème selon les souvenirs qui te restent à découvrir. Elle rassemble
        jusqu’à trois inventions de ce thème, puis complète la visite avec d’autres catégories si
        nécessaire.
      </p>
      <p className="hint">
        Sélection locale par des règles de progression, sans modèle IA ni envoi de données.{' '}
        {expliquerSelection()}
      </p>
      <details open>
        <summary>Chances de chaque thème au prochain tour</summary>
        <table className="table-themes">
          <caption>Poids des souvenirs de chaque catégorie</caption>
          <thead>
            <tr>
              <th scope="col">Thème</th>
              <th scope="col">Chance</th>
            </tr>
          </thead>
          <tbody>
            {themes.map((theme) => (
              <tr key={theme.id}>
                <th scope="row">{CATEGORIES[theme.id].nom}</th>
                <td>
                  {theme.poids}/{theme.total} (
                  {(theme.probabilite * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}{' '}
                  %)
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <button className="btn" onClick={lancer}>
        Lancer la visite gratuite
      </button>
      <p role="status">
        {visite
          ? `Thème choisi : ${CATEGORIES[visite.theme].nom}. Trois souvenirs à découvrir.`
          : ''}
      </p>
      {visite && <FichesInventions ref={fiches} ids={visite.ids} />}
    </section>
  )
}
