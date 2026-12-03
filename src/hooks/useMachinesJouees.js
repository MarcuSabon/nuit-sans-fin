import { useSyncExternalStore } from 'react'
import {
  abonnerMachinesJouees,
  lireMachinesJouees,
  marquerMachineJouee,
} from '../lib/machinesJouees'

/**
 * Identifiants des machines déjà ouvertes par le visiteur.
 * const { jouees, marquerJouee } = useMachinesJouees() ; jouees.includes('jackpot')
 */
export function useMachinesJouees() {
  const jouees = useSyncExternalStore(abonnerMachinesJouees, lireMachinesJouees)
  return { jouees, marquerJouee: marquerMachineJouee }
}
