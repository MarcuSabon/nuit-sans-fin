// Machines actives du casino. Une ligne par machine (recette « Ajouter une machine », AGENTS.md §11).
// Emplacements : PLACES dans ../plan.js (plan « Le Grand Palais »). Jackpot dans la rangée de
// machines à sous ouest, Roue dans le salon VIP, cartes à la table de Blackjack, roulette à la
// table de Roulette, Navette dans le hall d'entrée (`emprise` 1,6 : rayon au sol pour les
// collisions, 1 par défaut). Nouvelle machine à sous jouable : retirer un emplacement de
// MACHINES_DECOR (plan.js) et l'ajouter à PLACES.
import cartes from './cartes'
import casseSite from './casse-site'
import jackpot from './jackpot'
import navette from './navette'
import roue from './roue'
import roulette from './roulette'

export const MACHINES = [jackpot, roulette, cartes, roue, navette, casseSite]
