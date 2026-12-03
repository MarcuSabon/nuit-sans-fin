// Bandeau sous l'en-tête : où en est le train, l'état du réseau (icône + texte, jamais la
// couleur seule), ce qui marche encore, et les raccourcis (pause en famille, tableau de bord).
// Il apparaît pendant une traversée, et aussi sans traversée si le VRAI réseau tombe.
// Sur téléphone, il tient sur une ligne (réseau + minutes restantes) et se déplie à la demande,
// pour laisser la place à la salle.
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router'
import { useTraduction } from '../i18n/useTraduction'
import { useBoiteEnvoi } from './boiteEnvoi'
import CarteTrajet from './CarteTrajet'
import { ecoule, useTraversee } from './moteur'
import { useReseau } from './reseau'
import { DUREE_REELLE_MIN, FRONTIERE, position, TRAJETS, VITESSES } from './scenario'
import { TEXTES_TRAVERSEE } from './textes'

const ICONES = { 'en-ligne': '📶', faible: '🐢', 'hors-ligne': '📵' }

function lieu(trajet, fraction) {
  if (fraction < 0.14) return 'lieu.quai'
  if (fraction >= 0.86) return 'lieu.terre'
  const coteFrance = fraction < FRONTIERE ? trajet === 'aller' : trajet === 'retour'
  return coteFrance ? 'lieu.tunnelFr' : 'lieu.tunnelUk'
}

export default function BandeauTraversee({ onOuvrirRegie }) {
  const traversee = useTraversee()
  const reseau = useReseau()
  const { attente } = useBoiteEnvoi()
  const { t } = useTraduction(TEXTES_TRAVERSEE)
  const [maintenant, setMaintenant] = useState(Date.now)
  const [deplie, setDeplie] = useState(false) // détails dépliés (téléphone seulement)
  const idDetails = useId()

  // Rafraîchit le temps restant chaque seconde pendant une traversée.
  useEffect(() => {
    if (!traversee.active || traversee.pauseDepuis) return undefined
    const minuterie = setInterval(() => setMaintenant(Date.now()), 1000)
    return () => clearInterval(minuterie)
  }, [traversee.active, traversee.pauseDepuis])

  const visible =
    traversee.active || reseau.etat !== 'en-ligne' || traversee.reseau !== 'normal' || attente > 0
  if (!visible) return null

  const pos = traversee.active
    ? position(
        traversee.parcours,
        traversee.vitesse,
        // Après un saut d'événement, l'heure de la mise à jour est plus récente que le tic.
        ecoule(traversee, Math.max(maintenant, traversee.majLe ?? 0)),
      )
    : null
  const gare = (id) => t(`gare.${id}`)

  let progression = null
  let minutes = null
  if (pos) {
    const { depart, arrivee } = TRAJETS[pos.trajet]
    const dureeTrajet = VITESSES[traversee.vitesse].trajet
    const min = Math.max(1, Math.ceil((pos.restantMs / dureeTrajet) * DUREE_REELLE_MIN))
    const arrive = pos.fraction >= 1 && !pos.enEscale
    minutes = arrive ? null : min
    progression = {
      trajet: t('bandeau.trajet', { depart: gare(depart), arrivee: gare(arrivee) }),
      etat: pos.enEscale
        ? t('bandeau.escale', { min })
        : arrive
          ? t('bandeau.arrive', { gare: gare(arrivee) })
          : t('bandeau.arrivee', { min }),
      position: t('bandeau.position', {
        pourcent: Math.round(pos.fraction * 100),
        lieu: t(lieu(pos.trajet, pos.fraction)),
      }),
    }
  }

  const pastille = (
    <p className={`pastille-reseau pastille-${reseau.etat}`}>
      <span className="visually-hidden">{t('reseau.libelle')} </span>
      <span aria-hidden="true">{ICONES[reseau.etat]}</span> {t(`reseau.${reseau.etat}`)}
      {reseau.cause === 'simulation' && (
        <span className="bandeau-simule"> {t('reseau.simule')}</span>
      )}
    </p>
  )

  return (
    <section
      className={`bandeau-traversee${deplie ? ' bandeau-deplie' : ''}`}
      aria-labelledby="bandeau-traversee-titre"
    >
      <h2 id="bandeau-traversee-titre" className="visually-hidden">
        {t('bandeau.titre')}
      </h2>

      {/* Ligne compacte, affichée seulement sur téléphone (voir base.css). Une fois dépliée,
          réseau et minutes laissent la place aux détails : rien n'est lu deux fois. */}
      <div className="bandeau-compact">
        <div className="bandeau-compact-infos">
          {pastille}
          {minutes !== null && (
            <p className="bandeau-minutes">
              <span className="visually-hidden">
                {t(pos.enEscale ? 'bandeau.courtEscale' : 'bandeau.courtArrivee')}{' '}
              </span>
              <span aria-hidden="true">🕒</span> ~{minutes} min
            </p>
          )}
        </div>
        <button
          className="btn btn-secondary btn-small bandeau-deplier"
          aria-expanded={deplie}
          aria-controls={idDetails}
          onClick={() => setDeplie((d) => !d)}
        >
          {deplie ? t('bandeau.replier') : t('bandeau.details')}{' '}
          <span aria-hidden="true">{deplie ? '▴' : '▾'}</span>
        </button>
      </div>

      <div className="bandeau-details" id={idDetails}>
        {progression && (
          <div className="bandeau-trajet">
            <CarteTrajet trajet={pos.trajet} fraction={pos.fraction} />
            <p className="bandeau-texte">
              <strong>{progression.trajet}</strong> · {progression.etat}
              {traversee.vitesse === 'demo' && <> · {t('bandeau.demo')}</>}
              {traversee.pauseDepuis && <> · {t('bandeau.pause')}</>}
              <span className="visually-hidden"> {progression.position}</span>
            </p>
          </div>
        )}

        <div className="bandeau-reseau">
          {/* Les changements simulés sont déjà lus par l'annonce : seule une panne réelle
            est annoncée ici (pas de double lecture). */}
          <p className="visually-hidden" role="status">
            {reseau.cause === 'reel' && reseau.etat !== 'en-ligne'
              ? t(`reseau.${reseau.etat}`)
              : ''}
          </p>
          {pastille}
          <p className="bandeau-marche">{t(`marche.${reseau.etat}`)}</p>
          {attente > 0 && (
            <p className="bandeau-cartes">
              <span aria-hidden="true">✉️</span> {t('cartes.attente', { n: attente })}
            </p>
          )}
        </div>

        <div className="bandeau-actions">
          <Link className="btn btn-small" to="/?machine=navette">
            <span aria-hidden="true">🎲</span> {t('bandeau.famille')}
          </Link>
          <button className="btn btn-secondary btn-small" onClick={onOuvrirRegie}>
            <span aria-hidden="true">🚆</span> {t('bandeau.tableau')}
          </button>
        </div>
      </div>
    </section>
  )
}
