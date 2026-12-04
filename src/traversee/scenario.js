// La traversée sous la Manche, découpée en événements placés en fraction du trajet (0 → 1).
// Démo : 90 s par trajet et 10 s d'escale (le jury voit tout en 1 min 30).
// Temps réel : 35 min par trajet, comme une vraie navette.

export const VITESSES = {
  demo: { trajet: 90_000, escale: 10_000 },
  reelle: { trajet: 35 * 60_000, escale: 10 * 60_000 },
}

export const DUREE_REELLE_MIN = 35

// Parcours par défaut : l'aller-retour (arrivée à Folkestone, escale, puis retour).
export const PARCOURS_DEFAUT = 'aller-retour'

export const PARCOURS = {
  aller: ['aller'],
  retour: ['retour'],
  'aller-retour': ['aller', 'retour'],
}

// Gares de départ et d'arrivée de chaque trajet.
export const TRAJETS = {
  aller: { depart: 'coquelles', arrivee: 'folkestone' },
  retour: { depart: 'folkestone', arrivee: 'coquelles' },
}

// Les contrôles britanniques ont lieu à Coquelles AVANT l'embarquement (contrôles
// juxtaposés). L'interface passe en anglais au passage de la frontière, au milieu du tunnel
// (frontiere-uk), et revient au français au même endroit au retour (retour-fr). Au retour,
// ce sont les contrôles français qui ont lieu à Folkestone.
const ETAPES = {
  aller: [
    ['embarquement', 0],
    ['controle-uk', 0.05],
    ['entree-tunnel', 0.14],
    ['coupure', 0.22],
    ['remous', 0.32],
    ['pause-famille', 0.42],
    ['frontiere-uk', 0.53],
    ['remous', 0.68],
    ['sortie-tunnel', 0.86],
    ['reseau-retrouve', 0.91],
    ['arrivee-uk', 1],
  ],
  retour: [
    ['embarquement-retour', 0],
    ['controle-fr', 0.05],
    ['entree-tunnel', 0.14],
    ['coupure', 0.22],
    ['remous', 0.32],
    ['pause-famille', 0.42],
    ['retour-fr', 0.53],
    ['remous', 0.68],
    ['sortie-tunnel', 0.86],
    ['reseau-retrouve', 0.91],
    ['arrivee-fr', 1],
  ],
}

// Fraction du trajet où se trouve la frontière (milieu du tunnel sous la mer).
export const FRONTIERE = 0.53

/**
 * Chronologie complète d'un parcours : [{ id, t (ms depuis le départ), trajet, fraction }].
 * Les événements sont triés ; l'escale sépare l'aller du retour.
 */
export function chronologie(parcours, vitesse) {
  const { trajet: duree, escale } = VITESSES[vitesse] ?? VITESSES.demo
  return (PARCOURS[parcours] ?? PARCOURS.aller).flatMap((trajet, i) =>
    ETAPES[trajet].map(([id, fraction]) => ({
      id,
      trajet,
      fraction,
      t: Math.round(i * (duree + escale) + fraction * duree),
    })),
  )
}

export function dureeTotale(parcours, vitesse) {
  const { trajet: duree, escale } = VITESSES[vitesse] ?? VITESSES.demo
  const n = (PARCOURS[parcours] ?? PARCOURS.aller).length
  return n * duree + (n - 1) * escale
}

/**
 * Où en est le train à un instant donné (ms écoulées) :
 * { trajet, fraction (0 → 1), enEscale, restantMs (avant l'arrivée du trajet en cours) }.
 */
export function position(parcours, vitesse, ecoule) {
  const { trajet: duree, escale } = VITESSES[vitesse] ?? VITESSES.demo
  const trajets = PARCOURS[parcours] ?? PARCOURS.aller
  for (let i = 0; i < trajets.length; i += 1) {
    const debut = i * (duree + escale)
    const fin = debut + duree
    if (ecoule < fin || i === trajets.length - 1) {
      const fraction = Math.min(1, Math.max(0, (ecoule - debut) / duree))
      return { trajet: trajets[i], fraction, enEscale: false, restantMs: Math.max(0, fin - ecoule) }
    }
    if (ecoule < fin + escale) {
      return {
        trajet: trajets[i],
        fraction: 1,
        enEscale: true,
        restantMs: fin + escale - ecoule,
        prochain: trajets[i + 1],
      }
    }
  }
  return { trajet: trajets[0], fraction: 0, enEscale: false, restantMs: 0 }
}
