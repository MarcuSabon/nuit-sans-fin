// Machines actives du casino. Une ligne par machine (recette « Ajouter une machine », AGENTS.md §11).
// Emplacements (voir le plan dans ../plan.js) : jackpot dans l'îlot face à l'entrée, roue au fond
// du hall, cartes dans la salle du Blackjack, roulette dans la salle de la Roulette.
// Pour une nouvelle machine à sous jouable : retirer une machine de décor de MACHINES_DECOR
// (plan.js) et mettre la machine jouable à sa place.
import cartes from './cartes'
import jackpot from './jackpot'
import roue from './roue'
import roulette from './roulette'

export const MACHINES = [jackpot, roulette, cartes, roue]
