import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer as creerServeurHttp } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { stripVTControlCharacters } from 'node:util'
import { createServer } from 'vite'
import { INVENTIONS } from '../src/data/inventions.js'
import { creerHttpFirebase } from '../server/firebase-http.js'

test('accepte le formulaire déjà lu par le runtime Firebase', async (t) => {
  const traiter = creerHttpFirebase('<!doctype html><title>Le Casino des Inventions</title>')
  const serveur = creerServeurHttp(async (req, res) => {
    const blocs = []
    for await (const bloc of req) blocs.push(bloc)
    req.rawBody = Buffer.concat(blocs)
    traiter(req, res)
  })
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok))
  t.after(() => new Promise((ok) => serveur.close(ok)))
  const resultat = await fetch(`http://127.0.0.1:${serveur.address().port}/souvenirs`, {
    method: 'POST',
    body: new URLSearchParams({ id: 'webb' }),
  })
  assert.equal(resultat.status, 201)
  assert.match(await resultat.text(), /James Webb/)
  const origine = `http://127.0.0.1:${serveur.address().port}`
  const web = await fetch(origine, { headers: { Accept: 'text/html' } })
  assert.match(await web.text(), /<!doctype html>/)
  const terminal = await fetch(origine, { headers: { 'User-Agent': 'curl/8.14.1' } })
  assert.match(terminal.headers.get('content-type'), /^text\/plain/)
  assert.match(await terminal.text(), /Le Casino des Inventions/)
  const asset = await fetch(`${origine}/assets/absent.js`)
  assert.equal(asset.status, 404)
  await asset.text()
})

test('la racine sert le terminal à curl et le casino au navigateur', async (t) => {
  const cacheDir = await mkdtemp(join(tmpdir(), 'othila-vite-'))
  const server = await createServer({
    cacheDir,
    server: { host: '127.0.0.1', port: 0, hmr: false },
  })
  t.after(async () => {
    await server.close()
    await rm(cacheDir, { recursive: true, force: true })
  })
  await server.listen()
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`
  const curl = { 'User-Agent': 'curl/8.14.1', Accept: '*/*' }
  const navigateur = { 'User-Agent': 'Mozilla/5.0', Accept: 'text/html,*/*;q=0.8' }

  const terminal = await fetch(url, { headers: curl })
  assert.equal(terminal.status, 200)
  assert.equal(terminal.headers.get('content-type'), 'text/plain; charset=utf-8')
  assert.equal(terminal.headers.get('vary'), 'Accept, User-Agent')

  const texte = await terminal.text()
  assert.ok(texte.includes('\u001b['), 'L’accueil utilise des couleurs ANSI')
  const [salle, propos, commandes] = stripVTControlCharacters(texte).trimEnd().split('\n\n')
  assert.match(salle, /Le Casino des Inventions/)
  assert.match(salle, /Le Grand Palais/)
  assert.match(salle, /@/)
  for (const nom of ['BLACKJACK', 'ROULETTE', 'BAR LOUNGE', 'SALON VIP', 'HALL']) {
    assert.match(salle, new RegExp(nom))
  }
  assert.match(salle, /\+[-=]+\+/)
  assert.equal(propos.split('\n').length, 3)
  assert.match(commandes, /curl -sL --max-time 10/)
  assert.match(commandes, /\/palais/)
  assert.doesNotMatch(texte, /<[a-z!/][^>]*>/i)
  assert.ok(
    stripVTControlCharacters(texte)
      .split('\n')
      .every((ligne) => [...ligne].length <= 80),
  )

  for (const headers of [
    navigateur,
    { ...navigateur, Accept: '*/*' },
    { ...curl, Accept: 'text/html' },
    { ...curl, Accept: 'text/plain;q=0,*/*' },
  ]) {
    const web = await fetch(url, { headers })
    assert.equal(web.status, 200)
    assert.match(web.headers.get('content-type'), /^text\/html\b/)
    assert.equal(web.headers.get('vary'), 'Accept, User-Agent')
    assert.match(await web.text(), /<title>Le Casino des Inventions/)
  }

  const texteExplicite = await fetch(url, { headers: { ...navigateur, Accept: 'text/plain' } })
  assert.equal(await texteExplicite.text(), texte)

  const entete = await fetch(url, { method: 'HEAD', headers: curl })
  assert.equal(entete.headers.get('content-type'), 'text/plain; charset=utf-8')
  assert.equal(await entete.text(), '')

  const favicon = await fetch(new URL('favicon.svg', url), { headers: curl })
  assert.equal(favicon.status, 200)
  assert.match(favicon.headers.get('content-type'), /^image\/svg\+xml\b/)
  await favicon.arrayBuffer()

  for (const [chemin, attendu, illustration] of [
    ['inventions', /Le World Wide Web/, /VITRINE DU MUSÉE/],
    ['inventions/web', /Tim Berners-Lee/, /CARTEL DU MUSÉE/],
    ['souvenirs', /Aucun souvenir/, /ÉPINGLES/],
    ['palais', /Bar Lounge & Machines à sous/, /BAR LOUNGE/],
    ['palais/accueil', /Claire, hôtesse/, /RÉCEPTION/],
    ['palais/blackjack', /Cartes/, /\[A\].*\[K\]/],
    ['palais/roulette', /Roulette/, /\[0\].*\[32\]/],
    ['palais/bar', /Julian, barman/, /\[7\]\[7\]\[7\]/],
    ['palais/vip', /Roue de la fortune/, /ROUE DE LA FORTUNE.*COFFRE-FORT/],
  ]) {
    const ecran = await fetch(new URL(chemin, url), { headers: curl })
    assert.equal(ecran.status, 200)
    assert.equal(ecran.headers.get('content-type'), 'text/plain; charset=utf-8')
    const brut = await ecran.text()
    assert.ok(brut.includes('\u001b['))
    const contenu = stripVTControlCharacters(brut)
    assert.match(contenu, attendu)
    assert.match(contenu, illustration)
    assert.ok(contenu.split('\n').every((ligne) => [...ligne].length <= 80))
  }

  const zoneInconnue = await fetch(new URL('palais/inconnu', url), { headers: curl })
  assert.equal(zoneInconnue.status, 404)
  assert.match(await zoneInconnue.text(), /\/palais/)

  for (const [id, statut] of [
    ['inconnu', 404],
    ['web', 201],
    ['web', 200],
  ]) {
    const reponse = await fetch(new URL('souvenirs', url), {
      method: 'POST',
      headers: curl,
      body: new URLSearchParams({ id }),
    })
    assert.equal(reponse.status, statut)
    await reponse.text()
  }
  const mur = await fetch(new URL('souvenirs', url), { headers: curl })
  assert.match(await mur.text(), /Le World Wide Web/)
  const api = await fetch(new URL('api/souvenirs', url))
  assert.deepEqual(await api.json(), ['web'])

  for (const id of ['jackpot', 'cartes', 'roulette', 'roue', 'navette']) {
    const chemin = new URL(`jeux/${id}`, url)
    const entree = await fetch(chemin, { headers: curl })
    assert.equal(entree.status, 200)
    assert.match(await entree.text(), /action=jouer/)
    const partie = await fetch(chemin, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams({ action: 'jouer', manche: '0' }),
    })
    const enCours = await partie.json()
    assert.ok(enCours.choix.length >= 2)
    let [action] = enCours.choix[0]
    const invention =
      id === 'roulette' &&
      INVENTIONS.find((item) => enCours.lignes.includes(`Invention tirée : ${item.nom}`))
    if (invention) action = String(invention.annee < 2006 ? 1 : invention.annee <= 2026 ? 2 : 3)
    const reponse = await fetch(chemin, {
      method: 'POST',
      headers: curl,
      body: new URLSearchParams({ action, manche: String(enCours.manche) }),
    })
    assert.equal(reponse.status, 200)
    const rendu = stripVTControlCharacters(await reponse.text())
    assert.match(rendu, /Résultat/)
    assert.ok(rendu.split('\n').every((ligne) => [...ligne].length <= 80))
    if (invention) {
      assert.match(rendu, /Bonne réponse/)
      const partage = await fetch(new URL('api/souvenirs', url))
      assert.ok((await partage.json()).includes(invention.id))
    }
    const doublon = await fetch(chemin, {
      method: 'POST',
      headers: curl,
      body: new URLSearchParams({ action, manche: String(enCours.manche) }),
    })
    assert.equal(doublon.status, 409)
    await doublon.text()
  }
})
