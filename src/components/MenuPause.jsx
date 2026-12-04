// Menu affiché à l'arrivée et à chaque Échap : rappelle les touches et relance la visite.
// onQuai (facultatif) : l'arrivée en navette a été sautée (mouvement réduit) ; le menu propose
// de la jouer quand même.
import { useEffect, useRef } from 'react'
import { useTraduction } from '../i18n/useTraduction'
import Mascotte from './mascotte/Mascotte.jsx'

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

export default function MenuPause({ premiereFois, onEntrer, onQuai }) {
  const bouton = useRef(null)
  const { t, langue } = useTraduction()
  // Une lettre seule s'affiche telle quelle ; un nom de touche est traduit.
  const libelle = (cle) => (cle.length === 1 ? cle : t(cle))

  // Sur Échap, le focus va sur « Reprendre » : Entrée ou Espace relance aussitôt la visite.
  // À l'arrivée, on ne le déplace pas : le premier Tab atteint les liens d'évitement.
  // Décidé une seule fois, à l'ouverture du menu.
  const focusSurBouton = useRef(!premiereFois)
  useEffect(() => {
    if (focusSurBouton.current) bouton.current?.focus()
  }, [])

  return (
    <div
      className="casino-menu"
      // Un clic à côté du panneau relance aussi la visite.
      onClick={(e) => e.target === e.currentTarget && onEntrer()}
    >
      <section className="casino-menu-panneau" role="dialog" aria-labelledby="menu-titre">
        <h2 id="menu-titre">{premiereFois ? t('menu.bienvenue') : t('menu.pause')}</h2>
        <div className="row">
          <button ref={bouton} className="btn btn-casino" onClick={onEntrer}>
            {premiereFois ? t('menu.entrer') : t('menu.reprendre')}
          </button>
          {onQuai && (
            <button className="btn btn-quai" onClick={onQuai}>
              {t('menu.quai')}
            </button>
          )}
        </div>
        {onQuai && <p className="hint">{t('menu.quaiAide')}</p>}
        <Mascotte />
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
