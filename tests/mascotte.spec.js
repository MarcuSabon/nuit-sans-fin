import { test, expect } from '@playwright/test'
import { INVENTIONS } from '../src/data/inventions.js'
import AxeBuilder from '@axe-core/playwright'

/** Ouvre le casino en passant le quai de Coquelles si l'arrivée 3D s'affiche. */
async function ouvrirCasino(page, chemin = '/') {
  await page.goto(chemin)
  const depart = page.locator('.arrivee-passer, .casino-menu, .casino-sans3d').first()
  await depart.waitFor({ state: 'visible', timeout: 15_000 })
  const passer = page.locator('.arrivee-passer')
  if (await passer.isVisible()) {
    await passer.click()
    await page.locator('.casino-menu, .casino-sans3d').first().waitFor({ state: 'visible' })
  }
}

test.beforeEach(async ({ page, baseURL }) => {
  const erreurs = []
  const origine = new URL(baseURL).origin
  page.on('request', (requete) => {
    if (/^https?:/.test(requete.url()) && new URL(requete.url()).origin !== origine)
      erreurs.push(`Requête extérieure inattendue : ${requete.url()}`)
  })
  page.on('pageerror', (erreur) => erreurs.push(erreur.message))
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text())
  })
  await page.exposeFunction('erreursDeRecette', () => erreurs)
})

test.afterEach(async ({ page }) => {
  if (!page.isClosed()) expect(await page.evaluate(() => window.erreursDeRecette())).toEqual([])
})

test('Mémo aide au clavier dans le menu et le dialogue natif', async ({ page }) => {
  const erreurs = []
  page.on('pageerror', (erreur) => erreurs.push(erreur.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ouvrirCasino(page)
  await expect(page.locator('.memo-conseil')).toContainText('Je suis Mémo')
  await expect(page.getByRole('complementary', { name: 'Mémo, ton guide' })).toHaveCount(1)
  const aide = page.getByRole('button', { name: 'Aide de Mémo', exact: true })
  await aide.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.memo-conseil')).toBeFocused()
  await page.getByRole('button', { name: 'Découvrir le Jackpot' }).click()
  const dialogue = page.locator('dialog.panneau-machine[open]')
  await expect(dialogue).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Le Jackpot des époques' })).toBeFocused()
  await expect(page.getByRole('complementary', { name: 'Mémo, ton guide' })).toHaveCount(1)
  await aide.click()
  await expect(page.locator('.memo-conseil')).toContainText('Tire le levier')
  await page.keyboard.press('Escape')
  await expect(page.locator('.memo-conseil')).toHaveCount(0)
  await expect(dialogue).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialogue).toHaveCount(0)
  await expect(page.locator('.casino-menu')).toBeVisible()
  expect(erreurs).toEqual([])
})

test('sans WebGL et sans stockage, les jeux et le contrôle de Mémo restent accessibles', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const contexte = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...argumentsContexte) {
      return type.startsWith('webgl') ? null : contexte.call(this, type, ...argumentsContexte)
    }
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Stockage refusé', 'SecurityError')
      },
    })
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new DOMException('Stockage refusé', 'SecurityError')
      },
    })
  })
  await page.goto('/')
  await expect(page.getByText(/3D n'est pas disponible/)).toBeVisible()
  await page.getByRole('button', { name: 'Faire taire Mémo', exact: true }).click()
  await page.getByRole('button', { name: 'Le Jackpot des époques', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Réactiver les suggestions' })).toBeVisible()
  await expect(page.locator('.memo-conseil')).toHaveCount(0)
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(page.locator('.memo-conseil')).toBeVisible()
  await page.getByRole('button', { name: /Retour (au musée|dans la salle)/ }).click()
  await page.getByRole('button', { name: 'La Roue de la fortune', exact: true }).click()
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(page.locator('.memo-conseil')).toContainText('visite guidée')
})

test('roue : visite guidée gratuite, parts affichées et aucune dépense', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?machine=roue')
  const dialogue = page.locator('dialog.panneau-machine[open]')
  await expect(dialogue).toBeVisible()
  const jetonsAvant = Number((await page.locator('.compteur-jetons').textContent()).match(/\d+/)[0])
  await expect(dialogue.locator('.roue-legende li').first()).toContainText('%')
  await dialogue.getByRole('button', { name: 'Tourner la roue' }).click()
  await expect(dialogue.locator('.roue-souvenir')).toBeVisible()
  const jetonsApres = Number((await page.locator('.compteur-jetons').textContent()).match(/\d+/)[0])
  expect(jetonsApres).toBeGreaterThanOrEqual(jetonsAvant)
  await dialogue.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(dialogue.locator('.memo-conseil')).toContainText('Tourne la roue')
})

test('la suggestion de résultat respecte le temps, le focus et le silence pendant la question', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('casino-inventions:mascotte:v1', JSON.stringify({ frequence: 'bavarde' }))
  })
  await page.clock.install()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ouvrirCasino(page)
  await page.getByRole('button', { name: 'Découvrir le Jackpot' }).click()
  await page.clock.fastForward(20_000)
  await page.getByRole('button', { name: 'Tirer le levier (1 jeton)' }).click()
  const quiz = page.getByRole('group', { name: /Laquelle est la plus ancienne/ })
  await expect(page.locator('.memo-conseil')).toHaveCount(0)
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(page.locator('.memo-conseil')).toContainText('aucune limite de temps')
  await page.getByRole('button', { name: 'Fermer le conseil' }).click()
  const noms = await quiz.getByRole('button').allTextContents()
  const inventions = noms.map((nom) => INVENTIONS.find((inv) => inv.nom === nom.trim()))
  const bonne = inventions.reduce((avant, inv) => (inv.annee < avant.annee ? inv : avant))
  await quiz.getByRole('button', { name: bonne.nom, exact: true }).click()
  await expect(page.locator('.memo-conseil')).toContainText('Bien joué')
  await expect(page.getByRole('button', { name: 'Tirer le levier (1 jeton)' })).toBeFocused()
  await expect(page.locator('.memo [role="status"]')).toBeEmpty()
})

test('mobile, zoom et mouvement réduit : les commandes restent dans le panneau', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?machine=jackpot')
  const dialogue = page.locator('dialog.panneau-machine[open]')
  await expect(dialogue).toBeVisible()
  await dialogue.getByRole('button', { name: 'Réglages de Mémo', exact: true }).click()
  await expect(dialogue.locator('.memo')).toHaveAttribute('data-mouvement-reduit', 'true')
  expect(
    await dialogue
      .locator('.memo-visage')
      .evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe('0s')
  const verifier = async () => {
    const erreurs = await dialogue.evaluate((elDialogue) => {
      const limite = elDialogue.getBoundingClientRect()
      return [...elDialogue.querySelectorAll('button, select')]
        .filter((el) => {
          const boite = el.getBoundingClientRect()
          return (
            boite.width > 0 &&
            (boite.left < limite.left || boite.right > limite.right + 1 || boite.height < 44)
          )
        })
        .map((el) => el.textContent)
    })
    expect(erreurs).toEqual([])
  }
  await verifier()
  await page.screenshot({ path: 'resultats-tests/memo-mobile.png', fullPage: true })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2'
  })
  await verifier()
  await page.screenshot({ path: 'resultats-tests/memo-zoom-200.png', fullPage: true })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(dialogue.locator('.memo')).toHaveAttribute('data-mouvement-reduit', 'false')
})

for (const [colorScheme, libelle] of [
  ['light', 'thème clair'],
  ['dark', 'thème sombre'],
]) {
  test(`audit WCAG du menu, du dialogue et des réglages (${libelle})`, async ({ page }) => {
    test.setTimeout(60_000)
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await ouvrirCasino(page)
    await expect(page.getByRole('complementary', { name: 'Mémo, ton guide' })).toBeVisible()
    const menu = await new AxeBuilder({ page })
      .exclude('.casino-canvas')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(menu.violations).toEqual([])
    await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
    await page.getByRole('button', { name: 'Découvrir le Jackpot' }).click()
    await page.getByRole('button', { name: 'Réglages de Mémo', exact: true }).click()
    const jeu = await new AxeBuilder({ page })
      .exclude('.casino-canvas')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(jeu.violations).toEqual([])
  })
}

test('la visite 3D, la fée Mémo et le menu restent accessibles après l’arrivée', async ({
  page,
}) => {
  await ouvrirCasino(page)
  const toile = page.locator('.casino-canvas canvas')
  await expect(toile).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Entrer dans le casino', exact: true }).click()
  await expect(page.locator('.casino-viseur')).toBeVisible()
  await page.keyboard.press('KeyM')
  await expect(page.locator('.casino-annonce')).toContainText('Mémo')
  await page.keyboard.press('KeyM')
  const panneauFee = page.locator('dialog.panneau-fee[open]')
  await expect(panneauFee).toBeVisible()
  await expect(panneauFee.getByRole('heading', { name: 'Mémo' })).toBeVisible()
  await panneauFee.getByRole('button', { name: /Retour dans la salle/ }).click()
  await expect(panneauFee).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Reprendre la visite' })).toBeVisible()
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(page.locator('.memo-conseil')).toBeFocused()
  expect(await page.evaluate(() => Boolean(document.pointerLockElement))).toBe(false)
})

test('le blocage de solde déclenche un conseil automatique sans voler le focus', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'casino-inventions:progression:v1',
      JSON.stringify({ jetons: 0, decouvertes: {} }),
    )
    sessionStorage.setItem('casino-inventions:mascotte:session:v1', 'presente')
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?machine=jackpot')
  await expect(page.locator('.memo-conseil')).toContainText('Plus de jetons')
  await expect(page.getByRole('heading', { name: 'Le Jackpot des époques' })).toBeFocused()
})

test('le mode de comparaison se coupe immédiatement et la réinitialisation préserve les jetons', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ouvrirCasino(page)
  await page.getByRole('button', { name: 'Réglages de Mémo', exact: true }).click()
  await page.getByLabel('Mode Clippy', { exact: false }).check()
  await page.getByRole('button', { name: 'Fermer les réglages' }).click()
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(page.locator('.memo-conseil')).toContainText('Hé, écoute')
  await page.getByRole('button', { name: 'Réglages de Mémo', exact: true }).click()
  await page.getByRole('button', { name: 'Réinitialiser mes réglages' }).click()
  await expect(page.getByLabel('Mode Clippy', { exact: false })).not.toBeChecked()
  await expect(page.getByLabel('Fréquence des suggestions')).toHaveValue('discrete')
  await expect(
    page.getByRole('status').filter({ hasText: 'Réglages de Mémo réinitialisés.' }),
  ).toBeVisible()
  expect(await page.locator('.compteur-jetons').textContent()).toContain('10')
})

test('réglages persistants, réduction, silence et restauration du focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ouvrirCasino(page)
  const reglages = page.getByRole('button', { name: 'Réglages de Mémo', exact: true })
  await reglages.click()
  await expect(page.getByLabel('Fréquence des suggestions')).toBeFocused()
  await page.getByLabel('Fréquence des suggestions').selectOption('bavarde')
  await page.getByLabel('Faire taire les suggestions automatiques').check()
  await page.getByRole('button', { name: 'Fermer les réglages' }).click()
  await expect(reglages).toBeFocused()
  await page.getByRole('button', { name: 'Réduire Mémo', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Déployer Mémo' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Réactiver les suggestions' })).toBeVisible()
  await expect(page.locator('.memo-conseil')).toHaveCount(0)
  await reglages.click()
  await expect(page.getByLabel('Fréquence des suggestions')).toHaveValue('bavarde')
  await page.getByRole('button', { name: 'Fermer les réglages' }).click()
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(page.locator('.memo-conseil')).toBeVisible()
})

test('secours : le conseil déplace le focus, seul le vrai bouton crédite trois jetons', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'casino-inventions:progression:v1',
      JSON.stringify({ jetons: 0, decouvertes: {} }),
    )
    localStorage.setItem('casino-inventions:mascotte:v1', JSON.stringify({ frequence: 'demande' }))
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?machine=jackpot')
  await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await page.getByRole('button', { name: 'Aller aux jetons gratuits' }).click()
  const secours = page.getByRole('button', { name: 'Recevoir 3 jetons gratuits' })
  await expect(secours).toBeFocused()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('casino-inventions:progression:v1')).jetons,
    ),
  ).toBe(0)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Tirer le levier (1 jeton)' })).toBeFocused()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('casino-inventions:progression:v1')).jetons,
    ),
  ).toBe(3)
})

test('les réponses produisent un seul résultat, une aide adaptée et des fiches accessibles', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?machine=jackpot')
  for (const juste of [true, false]) {
    await page.getByRole('button', { name: 'Tirer le levier (1 jeton)' }).click()
    const quiz = page.getByRole('group', { name: /Laquelle est la plus ancienne/ })
    const noms = await quiz.getByRole('button').allTextContents()
    const inventions = noms.map((nom) => INVENTIONS.find((inv) => inv.nom === nom.trim()))
    const minimum = Math.min(...inventions.map((inv) => inv.annee))
    const choisie = inventions.find((inv) => (inv.annee === minimum) === juste)
    const avant = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('casino-inventions:progression:v1')),
    )
    await quiz.getByRole('button', { name: choisie.nom, exact: true }).click()
    await expect(quiz).toHaveCount(0)
    const apres = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('casino-inventions:progression:v1')),
    )
    expect(apres.jetons - avant.jetons).toBe(juste ? 2 : 0)
    for (const inv of inventions)
      expect(
        apres.decouvertes[inv.id][juste ? 'reussi' : 'rate'] -
          (avant.decouvertes[inv.id]?.[juste ? 'reussi' : 'rate'] ?? 0),
      ).toBe(1)
    await page.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
    await expect(page.locator('.memo-conseil')).toContainText(
      juste ? 'Bien joué' : 'La réponse est révélée',
    )
    await page.getByRole('button', { name: 'Relire les inventions' }).click()
    await expect(page.getByRole('list', { name: 'Inventions révélées' })).toBeFocused()
  }
})

test('parcours entièrement au clavier : Tab, retour arrière, Entrée, Espace et Échap', async ({
  page,
}) => {
  async function atteindre(nom) {
    const bouton = page.getByRole('button', { name: nom, exact: true })
    await expect(bouton).toBeVisible()
    for (let passage = 0; passage < 40; passage++) {
      if (await bouton.evaluate((el) => el === document.activeElement)) return
      await page.keyboard.press('Tab')
    }
    throw new Error(`Le clavier n’atteint pas « ${nom} ».`)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ouvrirCasino(page)
  await atteindre('Aide de Mémo')
  await page.keyboard.press('Enter')
  await expect(page.locator('.memo-conseil')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('button', { name: 'Faire taire Mémo', exact: true })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Réactiver les suggestions' })).toBeFocused()
  await page.keyboard.press('Space')
  await atteindre('Aide de Mémo')
  await page.keyboard.press('Enter')
  await expect(page.locator('.memo-conseil')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Découvrir le Jackpot' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Le Jackpot des époques' })).toBeFocused()
  await atteindre('Réglages de Mémo')
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Fréquence des suggestions')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByLabel('Fréquence des suggestions')).toHaveValue('bavarde')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Réglages de Mémo', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.panneau-machine[open]')).toHaveCount(0)
  await expect(page.locator('.casino-menu')).toBeVisible()
})

test('intégration : Cartes, Roulette, interface anglaise et lien direct préservés', async ({
  page,
}) => {
  test.setTimeout(60_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const dialogue = page.locator('dialog.panneau-machine[open]')
  await page.goto('/?machine=cartes')
  await expect(dialogue).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Plus tôt ou plus tard ?' })).toBeVisible()
  await dialogue.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(dialogue.locator('.memo-conseil')).toContainText('carte-invention')
  await page.goto('/?machine=roulette')
  await expect(dialogue).toBeVisible()
  await expect(page.getByRole('heading', { name: 'La Roulette du temps' })).toBeVisible()
  await dialogue.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(dialogue.locator('.memo-conseil')).toContainText('bille')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.goto('/?machine=jackpot')
  await expect(dialogue).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await dialogue.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(dialogue.locator('.memo')).toHaveAttribute('lang', 'fr')
  await expect(dialogue.locator('.memo-conseil')).toContainText('Tire le levier')
  expect(new URL(page.url()).searchParams.has('machine')).toBe(false)
})

test('Casse-site : jeu fonctionnel, mode tour par tour, aide Mémo et WCAG', async ({ page }) => {
  test.setTimeout(60_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?machine=casse-site')
  const dialogue = page.locator('dialog.panneau-machine[open]')
  await expect(dialogue).toBeVisible()
  await expect(dialogue.getByRole('heading', { name: 'Casse-site' })).toBeVisible()
  await expect(dialogue.getByRole('button', { name: 'Briser la plaque' })).toBeVisible()
  await dialogue.getByRole('button', { name: 'Briser la plaque' }).click()
  await expect(dialogue).toContainText(/plaque.*cassée.*sur 24/)
  await dialogue.getByRole('button', { name: 'Aide de Mémo', exact: true }).click()
  await expect(dialogue.locator('.memo-conseil')).toContainText('soleil')
  const audit = await new AxeBuilder({ page })
    .exclude('.casino-canvas')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(audit.violations).toEqual([])
})
