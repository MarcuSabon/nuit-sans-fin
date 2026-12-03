import { useCallback, useState } from 'react'
import { ecrireJSON, lireJSON } from '../lib/stockageLocal'
import { webglDisponible } from '../lib/webgl'

const CLE = 'casino-inventions:mode'

/**
 * Vue '3d' ou '2d' du casino. Sans WebGL, on reste en 2D. Le choix du visiteur est retenu.
 * const { mode, basculer, forcer2D, webgl } = useModeAffichage()
 */
export function useModeAffichage() {
  const [webgl] = useState(webglDisponible)
  const [mode, setMode] = useState(() => (webgl && lireJSON(CLE, '3d') !== '2d' ? '3d' : '2d'))

  const basculer = useCallback(() => {
    setMode((actuel) => {
      const suivant = actuel === '3d' || !webgl ? '2d' : '3d'
      ecrireJSON(CLE, suivant)
      return suivant
    })
  }, [webgl])

  const forcer2D = useCallback(() => setMode('2d'), [])

  return { mode, basculer, forcer2D, webgl }
}
