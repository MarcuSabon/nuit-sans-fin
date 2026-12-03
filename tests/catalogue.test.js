import test from 'node:test'
import assert from 'node:assert/strict'
import { INVENTIONS, CATEGORIES, getInvention } from '../src/data/inventions.js'
import { probabilitesThemes, tirerVisite } from '../src/casino/machines/roue/tirage.js'
import { poidsDeDecouverte } from '../src/ia/index.js'

test('le musée distingue les faits sourcés de 2006–2026 et les fictions de 2027–2046', () => {
  assert.equal(new Set(INVENTIONS.map((inv) => inv.id)).size, INVENTIONS.length)
  assert.equal(new Set(INVENTIONS.map((inv) => inv.annee)).size, INVENTIONS.length)
  assert.equal(Math.min(...INVENTIONS.map((inv) => inv.annee)), 2006)
  assert.equal(Math.max(...INVENTIONS.map((inv) => inv.annee)), 2046)
  for (const inv of INVENTIONS) {
    assert.ok(CATEGORIES[inv.categorie])
    assert.ok(inv.nom && inv.resume && inv.inventeur && inv.lieu)
    if (inv.annee <= 2026) {
      assert.ok(inv.source.startsWith('https://'))
      assert.notEqual(inv.fiction, true)
    } else {
      assert.equal(inv.fiction, true)
      assert.equal(inv.source, null)
    }
  }
})

test('la roue conserve une distribution complète et favorise les souvenirs à découvrir', () => {
  const normal = probabilitesThemes()
  assert.ok(Math.abs(normal.reduce((somme, theme) => somme + theme.probabilite, 0) - 1) < 1e-12)
  const decouvertes = Object.fromEntries(
    INVENTIONS.filter((inv) => inv.categorie !== 'transport').map((inv) => [
      inv.id,
      { reussi: 1, rate: 0 },
    ]),
  )
  const adaptee = probabilitesThemes(decouvertes)
  assert.ok(
    adaptee.find((t) => t.id === 'transport').probabilite >
      normal.find((t) => t.id === 'transport').probabilite,
  )
  assert.equal(poidsDeDecouverte(decouvertes).get('tram-reparable'), 3)
})

test('les bornes du tirage donnent trois souvenirs distincts et au moins un du thème', () => {
  for (const hasard of [() => 0, () => 0.5, () => 0.999999999]) {
    const visite = tirerVisite({}, hasard)
    assert.equal(new Set(visite.ids).size, 3)
    assert.ok(visite.ids.some((id) => getInvention(id).categorie === visite.theme))
  }
})
