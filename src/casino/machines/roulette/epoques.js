// Les époques du tapis de la roulette, calculées depuis le catalogue (fonction pure) :
// les inventions triées par année, coupées en `n` parts à peu près égales. Le catalogue peut changer
// (période 2006–2046) : les bornes suivent toutes seules.

/**
 * [{ debut, fin, ids: Set }] : époques contiguës, de la plus ancienne à la plus récente, à peu
 * près égales. Une même année n'est jamais coupée entre deux époques (pas de chevauchement).
 */
export function decouperEpoques(inventions, n = 4) {
  const triees = [...inventions].sort((a, b) => a.annee - b.annee)
  const parts = Math.max(1, Math.min(n, triees.length))
  const coupes = [0]
  for (let i = 1; i < parts; i += 1) {
    let c = Math.max(coupes.at(-1) + 1, Math.round((i * triees.length) / parts))
    while (c < triees.length && triees[c].annee === triees[c - 1].annee) c += 1
    if (c < triees.length) coupes.push(c)
  }
  coupes.push(triees.length)
  return coupes.slice(0, -1).map((debut, i) => {
    const groupe = triees.slice(debut, coupes[i + 1])
    return {
      debut: groupe[0].annee,
      fin: groupe.at(-1).annee,
      ids: new Set(groupe.map((inv) => inv.id)),
    }
  })
}

/** Index de l'époque qui contient l'invention `id` (-1 si aucune). */
export const epoqueDe = (epoques, id) => epoques.findIndex((e) => e.ids.has(id))
