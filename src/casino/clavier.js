// Quand une touche ne doit PAS piloter la visite (déplacement, F pour jouer, Échap pour le menu).
// Partagé par Visiteur.jsx (ZQSD, E, Espace…) et la page Casino (F, Entrée, Échap).

const CHAMPS = 'input, textarea, select, [contenteditable]'
// Zones qui gardent leur clavier : un <dialog> (jeu, tableau de bord de la traversée),
// une annonce de la traversée, un menu déroulant ou autre fenêtre ARIA hors du menu de pause.
const ZONES =
  'dialog, [data-mascotte], [role="dialog"]:not(.casino-menu-panneau), [role="alertdialog"], .annonce-traversee, [popover]'

/** Vrai si l'on écrit dans un champ (noms d'équipes, carte postale…). */
export function estChampDeSaisie(cible) {
  return cible instanceof Element && Boolean(cible.closest(CHAMPS))
}

/**
 * Vrai si la touche appartient à autre chose que la visite : un champ de saisie, un <dialog>
 * ouvert (même si le focus est ailleurs : la page dessous est alors inerte), une annonce.
 */
export function toucheHorsVisite(e) {
  if (e.defaultPrevented || document.querySelector('dialog[open]')) return true
  const cible = e.target
  return cible instanceof Element && Boolean(cible.closest(`${CHAMPS}, ${ZONES}`))
}
