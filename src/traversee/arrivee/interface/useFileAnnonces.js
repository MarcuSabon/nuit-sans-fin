// File d'attente des annonces de l'arrivée (conducteur, frontière) : une seule à la fois,
// chacune pendant sa durée. Tant que `bloque` est vrai (conversation ouverte, carte
// d'événement affichée), rien ne s'affiche ; une annonce interrompue est rejouée en entier.
import { useCallback, useEffect, useState } from 'react'

/**
 * const { courant, enAttente, ajouter } = useFileAnnonces(bloque)
 * ajouter({ cle, duree, ...contenu }) : une clé déjà en file est ignorée.
 */
export function useFileAnnonces(bloque) {
  const [file, setFile] = useState([])
  const ajouter = useCallback(
    (annonce) => setFile((f) => (f.some((a) => a.cle === annonce.cle) ? f : [...f, annonce])),
    [],
  )
  const courant = bloque ? null : (file[0] ?? null)
  const cle = courant?.cle
  const duree = courant?.duree

  useEffect(() => {
    if (!cle) return undefined
    const minuterie = setTimeout(() => setFile((f) => f.filter((a) => a.cle !== cle)), duree)
    return () => clearTimeout(minuterie)
  }, [cle, duree])

  return { courant, enAttente: file.length > 0, ajouter }
}
