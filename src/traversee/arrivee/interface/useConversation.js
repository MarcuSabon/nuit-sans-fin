// État d'une conversation de l'arrivée (affichée par Conversation.jsx) : un personnage qui
// parle, ou un cartel du wagon-musée qu'on lit (une vitrine, ou tous les cartels d'un coup
// depuis « Que faire ici ? »). Chaque page est une paire [français, anglais].
import { useState } from 'react'
import { inventionTraduite } from '../../../i18n/contenus'
import { EXPOSITION } from '../plan'
import { REPLIQUES } from '../textes'

export const NOMS = {
  agent: 'perso.agent',
  douanier: 'perso.douanier',
  enfant: 'perso.enfant',
  'enfant-train': 'perso.enfant-train',
  passager: 'perso.passager',
  cartels: 'arrivee.musee',
}

const EXPOSEES = new Map(EXPOSITION.map(({ inv }) => [`expo-${inv.id}`, inv]))
const MENTION_FUTUR = ['Souvenir du futur', 'Memory from the future']

/** Le cartel d'une invention, dans les deux langues. */
function cartel(inv) {
  return ['fr', 'en'].map((langue, i) => {
    const { annee, nom, resume } = inventionTraduite(inv, langue)
    const futur = inv.fiction ? ` (${MENTION_FUTUR[i]})` : ''
    return `${annee} — ${nom.texte}${futur}. ${resume.texte}`
  })
}

/** Les pages d'une conversation : répliques d'un personnage ou cartels du musée. */
export function repliquesDe(id) {
  if (REPLIQUES[id]) return REPLIQUES[id]
  if (id === 'cartels') return EXPOSITION.map(({ inv }) => cartel(inv))
  const inv = EXPOSEES.get(id)
  return inv ? [cartel(inv)] : []
}

/** Le titre d'une conversation : nom du personnage, ou nom de l'invention exposée. */
export function nomDe(id, t, langue) {
  if (NOMS[id]) return t(NOMS[id])
  const inv = EXPOSEES.get(id)
  return inv ? inventionTraduite(inv, langue).nom.texte : ''
}

/** État d'une conversation : { conversation, tampon, parler(id), suivante(), fermer() }. */
export function useConversation() {
  const [conversation, setConversation] = useState(null) // { id, i }
  const [tampon, setTampon] = useState(0) // augmente à chaque tampon du douanier

  function suivante() {
    if (!conversation) return
    const { id, i } = conversation
    if (i + 1 >= repliquesDe(id).length) {
      setConversation(null)
      return
    }
    setConversation({ id, i: i + 1 })
    if (id === 'douanier' && i + 1 === REPLIQUES.douanier.length - 1) setTampon((n) => n + 1)
  }

  function parler(id) {
    if (conversation?.id === id) suivante()
    else if (repliquesDe(id).length) setConversation({ id, i: 0 })
  }

  return { conversation, tampon, parler, suivante, fermer: () => setConversation(null) }
}
