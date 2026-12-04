import { useState } from 'react'
import { creerControleurMascotte } from '../../lib/controleurMascotte.js'
import {
  lireAccueilPresente,
  lirePreferencesMascotte,
  memoriserAccueil,
  sauverPreferencesMascotte,
} from '../../lib/preferencesMascotte.js'
import { ContexteMascotte } from './contexte.js'

export default function FournisseurMascotte({ children }) {
  const [controleur] = useState(() =>
    creerControleurMascotte({
      preferences: lirePreferencesMascotte(),
      sauver: sauverPreferencesMascotte,
      accueilPresente: lireAccueilPresente(),
      memoriserAccueil,
    }),
  )
  return <ContexteMascotte value={controleur}>{children}</ContexteMascotte>
}
