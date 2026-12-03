import { useSyncExternalStore } from 'react'
import {
  abonner,
  depenserJetons,
  enregistrer,
  gagnerJetons,
  lireProgression,
  reinitialiser,
} from '../lib/progression'

/**
 * Jetons et inventions découvertes du visiteur (contrat : AGENTS.md §5).
 * const { jetons, decouvertes, gagnerJetons, depenserJetons, enregistrer } = useProgression()
 * depenserJetons(n) renvoie false si le solde est insuffisant.
 */
export function useProgression() {
  const etat = useSyncExternalStore(abonner, lireProgression)
  return { ...etat, gagnerJetons, depenserJetons, enregistrer, reinitialiser }
}
