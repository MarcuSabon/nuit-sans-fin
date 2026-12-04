// Conversation avec un personnage (ou lecture d'un cartel du wagon-musée) : une page à la
// fois (F ou « Suite »), lue par les lecteurs d'écran. La dernière réplique du douanier
// tamponne le passeport (Tampon.jsx).
import { useTraduction } from '../../../i18n/useTraduction'
import { TEXTES_ARRIVEE } from '../textes'
import { nomDe, repliquesDe } from './useConversation'

export default function Conversation({ conversation, onSuivante }) {
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const repliques = conversation ? repliquesDe(conversation.id) : null
  return (
    <div className="arrivee-conversation" aria-live="polite">
      {conversation && (
        <>
          <p className="arrivee-nom">{nomDe(conversation.id, t, langue)}</p>
          <p key={`${conversation.id}-${conversation.i}`}>
            {repliques[conversation.i][langue === 'en' ? 1 : 0]}
          </p>
          <div className="row">
            <button type="button" className="btn btn-small" onClick={onSuivante}>
              {conversation.i + 1 < repliques.length ? t('arrivee.suivant') : t('arrivee.fermer')}{' '}
              <kbd>F</kbd>
            </button>
          </div>
        </>
      )}
    </div>
  )
}
