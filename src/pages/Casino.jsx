// Page principale : le musée est un casino. Vue 3D (si possible) ou vue 2D, au choix du visiteur.
// La liste des machines est toujours présente : c'est elle qui rend le casino accessible.
import { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import BarreCasino from '../components/BarreCasino'
import ErreurBoundary from '../components/ErreurBoundary'
import ListeMachines from '../components/ListeMachines'
import PanneauMachine from '../components/PanneauMachine'
import { MACHINES } from '../casino/machines/registre'
import { useModeAffichage } from '../hooks/useModeAffichage'
import { usePrefereMoinsDeMouvement } from '../hooks/usePrefereMoinsDeMouvement'
import { useTraduction } from '../i18n/useTraduction'

// La 3D (three.js) n'est téléchargée que si on l'affiche.
const Casino3D = lazy(() => import('../casino/Casino'))

export default function Casino() {
  const { mode, basculer, forcer2D, webgl } = useModeAffichage()
  const mouvementReduit = usePrefereMoinsDeMouvement()
  const { t } = useTraduction()
  const [focus, setFocus] = useState(null) // machine regardée par la caméra
  const [ouvert, setOuvert] = useState(false) // panneau de jeu ouvert

  const machine = MACHINES.find((m) => m.id === focus) ?? null

  function choisir(id) {
    setFocus(id)
    setOuvert(Boolean(id))
  }

  // Lien direct vers une machine : /?machine=<id> l'ouvre, puis le paramètre est retiré
  // (ex. « Jouer en famille » pendant la traversée → /?machine=navette).
  const [parametres, setParametres] = useSearchParams()
  const demandee = parametres.get('machine')
  const [traitee, setTraitee] = useState(null)
  if (demandee !== traitee) {
    setTraitee(demandee)
    if (MACHINES.some((m) => m.id === demandee)) choisir(demandee)
  }
  useEffect(() => {
    if (!demandee) return
    setParametres(
      (p) => {
        p.delete('machine')
        return p
      },
      { replace: true },
    )
  }, [demandee, setParametres])

  // Bonus casino : « Faites vos jeux » envoie vers une machine au hasard.
  function auHasard() {
    choisir(MACHINES[Math.floor(Math.random() * MACHINES.length)].id)
  }

  return (
    <div className={`casino casino-${mode}`}>
      <BarreCasino
        mode={mode}
        webgl={webgl}
        onBasculer={basculer}
        onAleatoire={auHasard}
        onVueEnsemble={mode === '3d' && focus ? () => choisir(null) : null}
      />

      <div className="casino-scene">
        {mode === '3d' && (
          <ErreurBoundary onErreur={forcer2D}>
            <Suspense fallback={<p className="casino-chargement">{t('casino.ouverture')}</p>}>
              <Casino3D focus={focus} onSelection={choisir} mouvementReduit={mouvementReduit} />
            </Suspense>
          </ErreurBoundary>
        )}
        {mode === '2d' && <p className="casino-intro">{t('casino.intro')}</p>}
        <ListeMachines
          machines={MACHINES}
          focus={focus}
          onChoisir={choisir}
          variante={mode === '3d' ? 'laterale' : 'grille'}
        />
      </div>

      <PanneauMachine machine={machine} ouvert={ouvert} onFermer={() => setOuvert(false)} />
    </div>
  )
}
