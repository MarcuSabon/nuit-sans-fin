// Machines actives du casino. Une ligne par machine (recette « Ajouter une machine », AGENTS.md §11).
// Positions occupées : x = -6.5, -2.4, 2.4, 6.5 (au fond) ; navette en [4.2, 0, 1.5]
// (emprise 1,6). L'entrée du visiteur est en [0, 6] : laisser le passage libre autour.
// Libres : le devant gauche de la salle (x < 0, z > 0). `emprise` (facultative) = rayon au sol
// pour les collisions de deplacement.js (0,9 par défaut).
import cartes from './cartes'
import jackpot from './jackpot'
import navette from './navette'
import roue from './roue'
import roulette from './roulette'

export const MACHINES = [jackpot, roulette, cartes, roue, navette]
