// Pause en famille, à la table de jeu du wagon (et seulement là) : un panneau <dialog> avec
// La Jonction, jeu coopératif bilingue hors connexion. Ouvert par la table (F), par la liste
// « Que faire ici ? » ou par l'annonce « Pause en famille » de la traversée.
// Classe panneau-machine : mêmes styles que les jeux, et les annonces attendent sa fermeture.
import { useEffect, useRef } from 'react'
import { useTraduction } from '../../i18n/useTraduction'
import { fermerFamille, useTrain } from '../arrivee/train'
import Jonction from './Jonction'
import { TEXTES } from './textes'

export default function PanneauFamille({ onRetour }) {
  const dialogue = useRef(null)
  const { famille } = useTrain()
  const { t } = useTraduction(TEXTES)

  useEffect(() => {
    const d = dialogue.current
    if (famille && !d.open) d.showModal()
    else if (!famille && d.open) d.close()
  }, [famille])

  const fermer = () => dialogue.current?.close()

  return (
    <dialog
      ref={dialogue}
      className="panneau-machine famille"
      aria-labelledby="famille-titre"
      onClose={() => {
        fermerFamille()
        onRetour?.()
      }}
    >
      {famille && (
        <>
          <header className="panneau-entete">
            <h2 id="famille-titre">
              <span aria-hidden="true">🎲</span> {t('famille.titre')}
            </h2>
            <button type="button" className="btn btn-secondary btn-small" onClick={fermer}>
              <span aria-hidden="true">←</span> {t('famille.retour')}
            </button>
          </header>
          <p>{t('famille.intro')}</p>
          <Jonction fermer={fermer} />
        </>
      )}
    </dialog>
  )
}
