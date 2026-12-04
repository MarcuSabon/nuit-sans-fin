// « Que faire ici ? » : tout ce qu'on peut faire sur le quai ou dans le wagon, en boutons.
// Sans viser ni marcher : au clavier seul ou avec un lecteur d'écran, chaque personnage,
// porte ou objet reste accessible, ainsi que le rappel des touches. Un <dialog> modal
// (Échap le ferme, le focus revient).
import { useEffect, useRef } from 'react'
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'

/** actions : [{ id, libelle }] ; touches : rappel des touches ; onChoisir(id) ; onFermer(). */
export default function QueFaire({ ouvert, actions, touches, onChoisir, onFermer }) {
  const dialogue = useRef(null)
  const { t } = useTraduction(TEXTES_ARRIVEE)
  useEffect(() => {
    const d = dialogue.current
    if (ouvert && !d.open) d.showModal()
    else if (!ouvert && d.open) d.close()
  }, [ouvert])

  return (
    <dialog
      ref={dialogue}
      className="arrivee-que-faire"
      aria-labelledby="que-faire-titre"
      onClose={onFermer}
    >
      <h2 id="que-faire-titre">{t('arrivee.queFaire')}</h2>
      <p className="hint">{t('arrivee.queFaireAide')}</p>
      <ul>
        {actions.map(({ id, libelle }) => (
          <li key={id}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                dialogue.current?.close()
                onChoisir(id)
              }}
            >
              {libelle}
            </button>
          </li>
        ))}
      </ul>
      <h3 className="arrivee-que-faire-touches">{t('arrivee.touchesTitre')}</h3>
      <p className="hint">{touches}</p>
      <button type="button" className="btn btn-small" onClick={() => dialogue.current?.close()}>
        {t('arrivee.fermerListe')}
      </button>
    </dialog>
  )
}
