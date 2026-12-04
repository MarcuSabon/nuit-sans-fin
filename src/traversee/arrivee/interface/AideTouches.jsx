// Aide des touches, en bas de l'écran : affichée au début de chaque phase (quai, wagon),
// puis effacée après quelques secondes d'affichage. Elle reste dans « Que faire ici ? ».
// `masquee` : autre chose occupe le bas de l'écran (conversation, annonce, carte) ; elle
// attend alors son tour, et ses secondes ne comptent qu'une fois affichée.
import { useEffect, useState } from 'react'

export const DUREE_TOUCHES = 8000 // ms

export default function AideTouches({ phase, texte, masquee }) {
  const [visible, setVisible] = useState(true)
  const [pour, setPour] = useState(phase)
  if (pour !== phase) {
    setPour(phase)
    setVisible(true)
  }

  useEffect(() => {
    if (!visible || masquee) return undefined
    const minuterie = setTimeout(() => setVisible(false), DUREE_TOUCHES)
    return () => clearTimeout(minuterie)
  }, [visible, masquee, pour])

  if (!visible || masquee) return null
  return <p className="arrivee-touches">{texte}</p>
}
