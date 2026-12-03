// Indicateur de réseau discret, dans l'en-tête : 4 barres (en ligne), 2 barres (faible),
// 0 barre et ✕ (hors ligne). Jamais la couleur seule : le nombre de barres, le ✕ et le nom
// complet du bouton disent l'état.
// Au clic, une petite fenêtre (popover natif : non modale, fermée par Échap ou un clic
// ailleurs) dit l'état en une phrase, ce qui marche encore, les cartes postales en attente,
// et ouvre le tableau de bord de la traversée (démo jury).
import { useEffect, useId, useRef, useState } from 'react'
import { useTraduction } from '../i18n/useTraduction'
import { useBoiteEnvoi } from './boiteEnvoi'
import { useTraversee } from './moteur'
import { ouvrirRegie } from './ouvertureRegie'
import { useReseau } from './reseau'
import { TEXTES_TRAVERSEE } from './textes'

const BARRES = { 'en-ligne': 4, faible: 2, 'hors-ligne': 0 }

export default function IndicateurReseau() {
  const reseau = useReseau()
  const traversee = useTraversee()
  const { attente } = useBoiteEnvoi()
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  const fenetre = useRef(null)
  const bouton = useRef(null)
  const id = useId()
  const [ouverte, setOuverte] = useState(false)
  const simule = reseau.cause === 'simulation'
  const allumees = BARRES[reseau.etat]

  // Le popover natif prévient quand il s'ouvre ou se ferme (Échap, clic ailleurs).
  useEffect(() => {
    const f = fenetre.current
    const quandBascule = (e) => {
      const ouvert = e.newState === 'open'
      setOuverte(ouvert)
      // Fermée par Échap : le focus revient sur le bouton (pas perdu dans la page).
      if (!ouvert && f.contains(document.activeElement)) bouton.current?.focus()
    }
    f.addEventListener('toggle', quandBascule)
    return () => f.removeEventListener('toggle', quandBascule)
  }, [])

  function basculer() {
    const f = fenetre.current
    if (!f.showPopover) return // navigateur trop ancien : l'état reste dans le nom du bouton
    if (f.matches(':popover-open')) f.hidePopover()
    else f.showPopover()
  }

  function tableauDeBord() {
    fenetre.current?.hidePopover?.()
    ouvrirRegie()
  }

  const etat = t(`indicateur.etat.${reseau.etat}`)
  const nom = t('indicateur.nom', {
    etat,
    simule: simule ? ` ${t('reseau.simule')}` : '',
    marche: t(`indicateur.marche.${reseau.etat}`),
  })

  return (
    <>
      <button
        ref={bouton}
        type="button"
        className={`indicateur-reseau indicateur-${reseau.etat}`}
        aria-label={nom}
        title={nom}
        aria-expanded={ouverte}
        aria-controls={id}
        onClick={basculer}
      >
        <span className="indicateur-barres" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={n <= allumees ? 'barre allumee' : 'barre'} />
          ))}
          {reseau.etat === 'hors-ligne' && <span className="indicateur-croix">✕</span>}
        </span>
        {attente > 0 && (
          <span className="indicateur-cartes" aria-hidden="true">
            ✉️{attente}
          </span>
        )}
      </button>
      {/* Seule une panne RÉELLE est annoncée ici : les changements simulés le sont déjà par
          les cartes de la traversée (pas de double lecture). */}
      <p className="visually-hidden" role="status">
        {reseau.cause === 'reel' && reseau.etat !== 'en-ligne' ? t(`reseau.${reseau.etat}`) : ''}
      </p>
      <div
        ref={fenetre}
        id={id}
        className="fenetre-reseau"
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-titre`}
      >
        <h2 id={`${id}-titre`} className="fenetre-reseau-titre">
          <span aria-hidden="true">{reseau.etat === 'hors-ligne' ? '📵' : '📶'}</span>{' '}
          {t('fenetre.titre', { etat })}
          {simule && <span className="fenetre-simule"> {t('reseau.simule')}</span>}
        </h2>
        <p>{t(`fenetre.phrase.${reseau.etat}`)}</p>
        <p>{t(`marche.${reseau.etat}`)}</p>
        <p>
          <span aria-hidden="true">✉️</span>{' '}
          {attente > 0 ? t('cartes.attente', { n: attente }) : t('cartes.aucune')}
        </p>
        {traversee.active && <p className="hint">{t('fenetre.enTraversee')}</p>}
        <div className="row">
          <button type="button" className="btn btn-small" onClick={tableauDeBord}>
            <span aria-hidden="true">🚆</span> {t('fenetre.tableau')}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => fenetre.current?.hidePopover?.()}
          >
            {t('regie.fermer')}
          </button>
        </div>
      </div>
    </>
  )
}
