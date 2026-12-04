// Ce qui est ouvert à l'écran, pour placer les cartes et le tableau à palettes au bon endroit :
//  - modal : le <dialog> modal ouvert (tout le reste de la page est alors inerte), ou null ;
//  - jeu : le panneau de jeu (ou de conversation) ouvert, ou null.
// Suivi par un MutationObserver sur l'attribut open des <dialog>.
import { useEffect, useState } from 'react'

const JEU_OUVERT = 'dialog.panneau-machine[open]'

function dialogModalOuvert() {
  try {
    return document.querySelector('dialog:modal')
  } catch {
    return document.querySelector('dialog[open]')
  }
}

function lireEcran() {
  return { modal: dialogModalOuvert(), jeu: document.querySelector(JEU_OUVERT) }
}

/** const { modal, jeu } = useEcran() */
export function useEcran() {
  const [ecran, setEcran] = useState(lireEcran)
  useEffect(() => {
    const relire = () => {
      const suivant = lireEcran()
      setEcran((avant) =>
        avant.modal === suivant.modal && avant.jeu === suivant.jeu ? avant : suivant,
      )
    }
    const observateur = new MutationObserver(relire)
    observateur.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    relire() // un jeu a pu s'ouvrir avant l'observateur (lien /?machine=…)
    return () => observateur.disconnect()
  }, [])
  return ecran
}
