// Machines actives du casino. Une ligne par machine (recette « Ajouter une machine », AGENTS.md §11).
// Positions occupées : x = -6.5, -2.4, 2.4, 6.5 (au fond). Libres : le devant de la salle (z > 0).
import cartes from './cartes'
import jackpot from './jackpot'
import roue from './roue'
import roulette from './roulette'

export const MACHINES = [jackpot, roulette, cartes, roue]
