// Menu affiché à l'arrivée et à chaque Échap : rappelle les touches et relance la visite.
import { useEffect, useRef } from 'react'
import { useTraduction } from '../i18n/useTraduction'
import Mascotte from './mascotte/Mascotte.jsx'
import ListeMachines from './ListeMachines'
import { ouvrirRegie } from '../traversee/ouvertureRegie'

// Clés du dictionnaire (src/i18n/dictionnaire.js). Les lettres restent telles quelles :
// ZQSD est la position des touches sur un clavier AZERTY (WASD en QWERTY).
const TOUCHES = [
  { touches: { fr: ['Z', 'Q', 'S', 'D'], en: ['W', 'A', 'S', 'D'] }, action: 'menu.deplacer' },
  { touches: ['touche.souris'], action: 'menu.regarder' },
  { touches: ['touche.maj'], action: 'menu.courir' },
  { touches: ['touche.espace'], action: 'menu.sauter' },
  { touches: ['E'], action: 'menu.accroupir' },
  { touches: ['touche.clic', 'F'], action: 'menu.jouer' },
  { touches: ['M'], action: 'menu.fee' },
  { touches: ['touche.echap'], action: 'menu.ouvrir' },
]

/**
 * onArriver : à la première ouverture, propose l'arrivée en navette à côté de « Entrer ».
 * onRevoirArrivee : ensuite, propose de revoir l'arrivée.
 */
export default function MenuPause({
  premiereFois,
  onEntrer,
  onChoisir,
  versListe,
  focusListe,
  retourMachineId,
  onRevoirArrivee,
  onArriver,
}) {
  const bouton = useRef(null)
  const { t, langue } = useTraduction()
  // Une lettre seule s'affiche telle quelle ; un nom de touche est traduit.
  const libelle = (cle) => (cle.length === 1 ? cle : t(cle))

  // Sur Échap, le focus va sur « Reprendre » : Entrée ou Espace relance aussitôt la visite.
  // À l'arrivée, on ne le déplace pas : le premier Tab atteint les liens d'évitement.
  // Décidé une seule fois, à l'ouverture du menu.
  const focusSurBouton = useRef(!premiereFois && !versListe && !retourMachineId)
  useEffect(() => {
    if (focusSurBouton.current) bouton.current?.focus()
  }, [])

  return (
    <div
      className="casino-menu"
      // Un clic à côté du panneau relance aussi la visite.
      onClick={(e) => e.target === e.currentTarget && onEntrer()}
    >
      <section className="casino-menu-panneau" aria-labelledby="menu-titre">
        <h2 id="menu-titre">{premiereFois ? t('menu.bienvenue') : t('menu.pause')}</h2>
        <div className="row">
          <button ref={bouton} className="btn" onClick={onEntrer}>
            {premiereFois ? t('menu.entrer') : t('menu.reprendre')}
          </button>
          {onArriver && (
            <button
              className="btn btn-secondary"
              onClick={onArriver}
              aria-describedby="menu-arriver-aide"
            >
              <span aria-hidden="true">🚆</span> {t('menu.arriverNavette')}
            </button>
          )}
        </div>
        {onArriver && (
          <p id="menu-arriver-aide" className="hint">
            {t('menu.arriverAide')}
          </p>
        )}
        {onChoisir && (
          <ListeMachines
            Titre="h3"
            onChoisir={onChoisir}
            focusDemande={versListe ? focusListe : 0}
            retourMachineId={retourMachineId}
          />
        )}
        <Mascotte />
        <h3>{t('menu.traversee')}</h3>
        <div className="row">
          <button className="btn btn-secondary btn-small" onClick={ouvrirRegie}>
            <span aria-hidden="true">🚆</span> {t('menu.tableau')}
          </button>
          {onRevoirArrivee && !onArriver && (
            <button className="btn btn-secondary btn-small" onClick={onRevoirArrivee}>
              <span aria-hidden="true">🚉</span> {t('menu.revoirArrivee')}
            </button>
          )}
        </div>
        <h3>{t('menu.touches')}</h3>
        <dl className="casino-menu-touches">
          {TOUCHES.map(({ touches, action }) => (
            <div key={action}>
              <dt>
                {(touches[langue] ?? touches.fr ?? touches).map((cle) => (
                  <kbd key={cle}>{libelle(cle)}</kbd>
                ))}
              </dt>
              <dd>{t(action)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
