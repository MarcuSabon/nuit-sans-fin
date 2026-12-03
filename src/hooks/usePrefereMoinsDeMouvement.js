import { useSyncExternalStore } from 'react'

const requete =
  typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

function abonner(prevenir) {
  requete?.addEventListener('change', prevenir)
  return () => requete?.removeEventListener('change', prevenir)
}

/**
 * true si le visiteur a demandé à son système de réduire les animations.
 * Dans ce cas : pas d'animation de caméra, de rouleaux, etc. (AGENTS.md §6)
 */
export function usePrefereMoinsDeMouvement() {
  return useSyncExternalStore(abonner, () => requete?.matches ?? false)
}
