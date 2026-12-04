// État d'une conversation avec un personnage de l'arrivée (affichée par Conversation.jsx).
import { useState } from 'react'
import { REPLIQUES } from '../textes'

export const NOMS = {
  agent: 'perso.agent',
  douanier: 'perso.douanier',
  enfant: 'perso.enfant',
  'enfant-train': 'perso.enfant-train',
  passager: 'perso.passager',
}

/** État d'une conversation : { conversation, tampon, parler(id), suivante(), fermer() }. */
export function useConversation() {
  const [conversation, setConversation] = useState(null) // { id, i }
  const [tampon, setTampon] = useState(0) // augmente à chaque tampon du douanier

  function suivante() {
    if (!conversation) return
    const { id, i } = conversation
    if (i + 1 >= REPLIQUES[id].length) {
      setConversation(null)
      return
    }
    setConversation({ id, i: i + 1 })
    if (id === 'douanier' && i + 1 === REPLIQUES.douanier.length - 1) setTampon((n) => n + 1)
  }

  function parler(id) {
    if (conversation?.id === id) suivante()
    else setConversation({ id, i: 0 })
  }

  return { conversation, tampon, parler, suivante, fermer: () => setConversation(null) }
}
