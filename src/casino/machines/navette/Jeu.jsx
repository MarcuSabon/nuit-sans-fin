// La Navette sous la Manche : la pause en famille de la traversée. Trois activités,
// toutes 100 % hors ligne (aucune requête réseau, sauf l'envoi des cartes postales
// quand le réseau revient).
import { useEffect, useRef, useState } from 'react'
import { useTraduction } from '../../../i18n/useTraduction'
import CartePostale from './CartePostale'
import Chasse from './Chasse'
import Jonction from './Jonction'
import { TEXTES } from './textes'

const ACTIVITES = [
  { id: 'jonction', symbole: '🚇', Composant: Jonction },
  { id: 'chasse', symbole: '🔎', Composant: Chasse },
  { id: 'carte', symbole: '✉️', Composant: CartePostale },
]

export default function Jeu() {
  const { t } = useTraduction(TEXTES)
  const [activite, setActivite] = useState(null)
  const derniere = useRef(null)
  const boutons = useRef({})

  // Retour au menu : le focus revient sur le bouton de l'activité quittée.
  useEffect(() => {
    if (activite === null && derniere.current) boutons.current[derniere.current]?.focus()
  }, [activite])

  function ouvrir(id) {
    derniere.current = id
    setActivite(id)
  }

  const courante = ACTIVITES.find((a) => a.id === activite)
  if (courante) {
    const { Composant } = courante
    return (
      <div className="navette">
        <button className="btn btn-secondary btn-small" onClick={() => setActivite(null)}>
          <span aria-hidden="true">←</span> {t('retour')}
        </button>
        <Composant allerVers={ouvrir} />
      </div>
    )
  }

  return (
    <div className="navette">
      <p>{t('menu.intro')}</p>
      <h3>{t('menu.titre')}</h3>
      <ul className="navette-menu">
        {ACTIVITES.map(({ id, symbole }) => (
          <li key={id}>
            <button
              ref={(el) => {
                boutons.current[id] = el
              }}
              className="carte-machine navette-activite"
              onClick={() => ouvrir(id)}
            >
              <span className="navette-symbole" aria-hidden="true">
                {symbole}
              </span>
              <span className="carte-machine-nom">{t(`menu.${id}`)}</span>
              <span>{t(`menu.${id}Aide`)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
