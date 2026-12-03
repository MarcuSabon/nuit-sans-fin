// Le jeu, en HTML : il doit marcher au clavier et au lecteur d'écran (AGENTS.md §6).
// Exemple complet : machines/jackpot/Jeu.jsx
import { useState } from 'react'
import { getInvention } from '../../../data/inventions'
import { useProgression } from '../../../hooks/useProgression'
import { tirerInventions } from '../../../ia'

export default function Jeu() {
  const { jetons, decouvertes, depenserJetons, gagnerJetons, enregistrer } = useProgression()
  const [invention, setInvention] = useState(null)
  const [message, setMessage] = useState('')

  function jouer() {
    if (!depenserJetons(1)) {
      setMessage('Plus de jetons !')
      return
    }
    const [id] = tirerInventions(1, decouvertes) // l'IA choisit selon la progression
    enregistrer(id, 'vu')
    setInvention(getInvention(id))
    gagnerJetons(1)
    setMessage('+1 jeton pour cette découverte.')
  }

  return (
    <div>
      <button className="btn" onClick={jouer} disabled={jetons < 1}>
        Jouer (1 jeton)
      </button>
      {invention && <p>{invention.nom}</p>}
      <p role="status">{message}</p>
    </div>
  )
}
