import { useMemo } from 'react'
import { useCouleursCasino } from '../../casino/useCouleursCasino'

const NOMS = [
  'mer',
  'craie',
  'terre',
  'tunnel',
  'train',
  'ciel',
  'couchant',
  'quai',
  'colline',
  'arbre',
  'maison',
]

/**
 * Couleurs de l'arrivée en 3D : les variables --traversee-* de theme.css, plus celles du
 * casino (or, rouge, crème…). La charte reste la seule source des couleurs (AGENTS.md §5).
 */
export function useCouleursArrivee() {
  const casino = useCouleursCasino()
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    const propres = Object.fromEntries(
      NOMS.map((nom) => [nom, style.getPropertyValue(`--traversee-${nom}`).trim() || '#808080']),
    )
    return { ...casino, ...propres }
  }, [casino])
}
