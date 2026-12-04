// Les époques du tapis de la roulette, calculées depuis le catalogue (fonction pure) :
// les inventions triées par année, coupées en `n` parts égales. Le catalogue peut changer
// (période 2006–2046) : les bornes suivent toutes seules.

/** [{ debut, fin, ids: Set }] : époques contiguës, de la plus ancienne à la plus récente. */
export function decouperEpoques(inventions, n = 4) {
  const triees = [...inventions].sort((a, b) => a.annee - b.annee)
  const parts = Math.max(1, Math.min(n, triees.length))
  return Array.from({ length: parts }, (_, i) => {
    const groupe = triees.slice(
      Math.round((i * triees.length) / parts),
      Math.round(((i + 1) * triees.length) / parts),
    )
    return {
      debut: groupe[0].annee,
      fin: groupe.at(-1).annee,
      ids: new Set(groupe.map((inv) => inv.id)),
    }
  })
}

/** Index de l'époque qui contient l'invention `id` (-1 si aucune). */
export const epoqueDe = (epoques, id) => epoques.findIndex((e) => e.ids.has(id))
