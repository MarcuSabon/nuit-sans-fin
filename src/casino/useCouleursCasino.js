import { useMemo } from 'react'

const NOMS = [
  'fond',
  'tapis',
  'bois',
  'or',
  'rouge',
  'creme',
  'metal',
  'neon',
  'sol',
  'sol-accueil',
  'sol-blackjack',
  'sol-roulette',
  'sol-bar',
  'sol-vip',
  'tapis-rouge',
  'violet',
]

/**
 * Couleurs de la 3D lues dans les variables --casino-* de theme.css (AGENTS.md §5) :
 * la charte reste la seule source des couleurs, même en 3D.
 * const c = useCouleursCasino() ; <meshStandardMaterial color={c.or} />
 */
export function useCouleursCasino() {
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    return Object.fromEntries(
      NOMS.map((nom) => [nom, style.getPropertyValue(`--casino-${nom}`).trim() || '#808080']),
    )
  }, [])
}
