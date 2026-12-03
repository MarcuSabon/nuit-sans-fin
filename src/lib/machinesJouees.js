// Machines déjà jouées par le visiteur (ouvertes au moins une fois), gardées dans le navigateur.
// Les découvertes (useProgression) sont rangées par invention : elles ne disent pas quelle
// machine a été jouée. Les composants passent par le hook useMachinesJouees().
import { ecrireJSON, lireJSON } from './stockageLocal'

const CLE = 'casino-inventions:machines-jouees:v1'

function normaliser(donnees) {
  return Array.isArray(donnees) ? donnees.filter((id) => typeof id === 'string') : []
}

let jouees = normaliser(lireJSON(CLE, []))
const abonnes = new Set()

export const lireMachinesJouees = () => jouees

export function abonnerMachinesJouees(prevenir) {
  abonnes.add(prevenir)
  return () => abonnes.delete(prevenir)
}

export function marquerMachineJouee(id) {
  if (!id || jouees.includes(id)) return
  jouees = [...jouees, id]
  ecrireJSON(CLE, jouees)
  abonnes.forEach((prevenir) => prevenir())
}

// Garde les onglets ouverts synchronisés.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLE) return
    jouees = normaliser(lireJSON(CLE, []))
    abonnes.forEach((prevenir) => prevenir())
  })
}
