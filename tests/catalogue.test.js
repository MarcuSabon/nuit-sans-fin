import test from 'node:test'
import assert from 'node:assert/strict'
import { INVENTIONS, CATEGORIES, getInvention } from '../src/data/inventions.js'
import { partsDeLaRoue, tirerPart, visiteGuidee } from '../src/casino/machines/roue/parts.js'
import { poidsDeDecouverte } from '../src/ia/index.js'

test('le musée distingue les faits sourcés de 2006–2026 et les fictions de 2027–2046', () => {
  assert.equal(new Set(INVENTIONS.map((inv) => inv.id)).size, INVENTIONS.length)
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

test('la roue conserve une distribution complète et agrandit les thèmes réussis', () => {
  const normal = partsDeLaRoue(INVENTIONS, CATEGORIES)
  assert.ok(Math.abs(normal.reduce((somme, theme) => somme + theme.part, 0) - 1) < 1e-12)
  const decouvertes = {
    crispr: { reussi: 1, rate: 0 },
    'cellules-reprogrammees': { reussi: 1, rate: 0 },
  }
  const adaptee = partsDeLaRoue(INVENTIONS, CATEGORIES, decouvertes)
  assert.ok(
    adaptee.find((t) => t.categorie === 'sante').part >
      normal.find((t) => t.categorie === 'sante').part,
  )
  assert.equal(poidsDeDecouverte(decouvertes).get('tram-reparable'), 3)
})

test('les bornes du tirage donnent des souvenirs distincts du thème choisi', () => {
  const parts = partsDeLaRoue(INVENTIONS, CATEGORIES)
  for (const hasard of [() => 0, () => 0.5, () => 0.999999999]) {
    const categorie = parts[tirerPart(parts, hasard)].categorie
    const visite = visiteGuidee(INVENTIONS, categorie, {}, 3, hasard)
    assert.ok(visite.length >= 1 && visite.length <= 3)
    assert.equal(new Set(visite).size, visite.length)
    assert.ok(visite.every((id) => getInvention(id).categorie === categorie))
  }
})
