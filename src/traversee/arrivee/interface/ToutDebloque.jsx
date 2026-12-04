// Pop-up de fin du wagon-musée : tous les souvenirs du futur sont débloqués. Un <dialog>
// modal (titre, Échap ou le bouton le ferment, le focus revient à la scène), lu par les
// lecteurs d'écran à l'ouverture.
import { useEffect, useRef } from 'react'
import { useTraduction } from '../../../i18n/useTraduction'
import { A_DEBLOQUER } from '../musee/deblocages'
import { TEXTES_ARRIVEE } from '../textes'

export default function ToutDebloque({ ouvert, onFermer }) {
  const dialogue = useRef(null)
  const bouton = useRef(null)
  const { t } = useTraduction(TEXTES_ARRIVEE)
  useEffect(() => {
    const d = dialogue.current
    if (ouvert && !d.open) {
      d.showModal()
      bouton.current?.focus()
    } else if (!ouvert && d.open) d.close()
  }, [ouvert])

  return (
    <dialog
      ref={dialogue}
      className="arrivee-que-faire arrivee-tout-debloque"
      aria-labelledby="tout-debloque-titre"
      aria-describedby="tout-debloque-texte"
      onClose={onFermer}
    >
      <p className="arrivee-tout-debloque-symbole" aria-hidden="true">
        🏆
      </p>
      <h2 id="tout-debloque-titre">{t('musee.toutTitre')}</h2>
      <p id="tout-debloque-texte">{t('musee.toutTexte', { n: A_DEBLOQUER.length })}</p>
      <button ref={bouton} type="button" className="btn" onClick={() => dialogue.current?.close()}>
        {t('musee.toutFermer')}
      </button>
    </dialog>
  )
}
