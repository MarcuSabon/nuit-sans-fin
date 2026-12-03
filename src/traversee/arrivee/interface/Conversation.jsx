// Conversation avec un personnage : une réplique à la fois (F ou « Suite »), lue par les
// lecteurs d'écran. La dernière réplique du douanier tamponne le passeport (Tampon.jsx).
import { useTraduction } from '../../../i18n/useTraduction'
import { REPLIQUES, TEXTES_ARRIVEE } from '../textes'
import { NOMS } from './useConversation'

export default function Conversation({ conversation, onSuivante }) {
  const { t, langue } = useTraduction(TEXTES_ARRIVEE)
  const repliques = conversation ? REPLIQUES[conversation.id] : null
  return (
    <div className="arrivee-conversation" aria-live="polite">
      {conversation && (
        <>
          <p className="arrivee-nom">{t(NOMS[conversation.id])}</p>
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
