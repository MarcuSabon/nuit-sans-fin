// Passage de la frontière vécu dans le train : au lieu du tableau à palettes plein écran,
// l'écran d'information du wagon bascule ses lettres FR → EN (ou EN → FR), la langue de
// l'interface change à mi-chemin, et une annonce bilingue est affichée et lue (aria-live).
// Renvoie { palettes (pour l'écran 3D) | null, annonce: { vers, n } | null }.
import { useEffect, useMemo, useState } from 'react'
import { changerLangue } from '../../i18n/langue'
import { occuper } from '../aleatoires'
import { LIGNES } from '../lignesPalettes'
import { palettesTraitees, useTraversee } from '../moteur'
import { preparerPalettes } from './wagon/ecranInfo'

const PAUSE = 1500 // ms : les mots traduits restent affichés avant le retour à la carte
const DUREE_ANNONCE = 7000

export function useFrontiereDuTrain(actif) {
  const { palettes: demande } = useTraversee()
  const enCours = actif && demande && !demande.traite ? demande : null
  const [annonce, setAnnonce] = useState(null)
  const n = enCours?.n
  const vers = enCours?.vers
  const debut = enCours?.quand
  const prepa = useMemo(() => (vers ? preparerPalettes(LIGNES[vers]) : null), [vers])

  // Déroulé : la langue change à mi-chemin, puis la demande est réglée (palettes → carte).
  useEffect(() => {
    if (!n || !prepa) return undefined
    occuper('palettes', true) // pas de surprise de la traversée pendant ce temps
    const reste = (ms) => Math.max(0, debut + ms - Date.now())
    const minuteries = [
      setTimeout(
        () => {
          changerLangue(vers)
          setAnnonce({ vers, n })
        },
        reste(prepa.fin / 2),
      ),
      setTimeout(
        () => {
          changerLangue(vers)
          palettesTraitees()
        },
        reste(prepa.fin + PAUSE),
      ),
    ]
    return () => {
      minuteries.forEach(clearTimeout)
      occuper('palettes', false)
    }
  }, [n, vers, debut, prepa])

  // L'annonce s'efface d'elle-même.
  useEffect(() => {
    if (!annonce) return undefined
    const minuterie = setTimeout(() => setAnnonce(null), DUREE_ANNONCE)
    return () => clearTimeout(minuterie)
  }, [annonce])

  const palettes = useMemo(() => (n && prepa ? { prepa, debut } : null), [n, prepa, debut])
  return { palettes, annonce }
}
