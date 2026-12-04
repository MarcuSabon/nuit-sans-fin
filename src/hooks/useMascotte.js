import { useContext, useSyncExternalStore } from 'react'
import { ContexteMascotte } from '../components/mascotte/contexte.js'

export function useMascotte() {
  const controleur = useContext(ContexteMascotte)
  if (!controleur) throw new Error('Mémo doit être utilisé dans son fournisseur de contexte.')
  const etat = useSyncExternalStore(controleur.abonner, controleur.lire)
  return { ...etat, controleur }
}
