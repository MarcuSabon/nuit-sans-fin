import { creerGenerateur } from '../src/casino/machines/navette/questions.js'
import { CATEGORIES, INVENTIONS, formaterAnnee, getInvention } from '../src/data/inventions.js'
import { tirerInventions } from '../src/ia/index.js'

const intitule = (inv) => `${inv.nom}${inv.fiction ? ' — Souvenir du futur (fiction)' : ''}`
const nom = (inv) => `${intitule(inv)} (${formaterAnnee(inv.annee, inv.environ)})`
const choisir = (liste) => liste[Math.floor(Math.random() * liste.length)]
const quiz = (lignes, libelles, bonne, explication, souvenirs) => ({
  lignes,
  choix: libelles.map((libelle, i) => [String(i + 1), libelle]),
  bonne: String(bonne + 1),
  explication,
  souvenirs,
})

const epoques = [
  ['Patrimoine · avant 2006', (inv) => inv.annee < 2006],
  ['Réussites · de 2006 à 2026', (inv) => inv.annee >= 2006 && inv.annee <= 2026],
  ['Souvenirs fictifs · après 2026', (inv) => inv.annee > 2026],
]

const JEUX = {
  jackpot: {
    regle: 'Tirez trois rouleaux et trouvez l’invention la plus ancienne.',
    question() {
      const tirage = tirerInventions(3).map(getInvention)
      const bonne = tirage.findIndex((inv) => inv.annee === Math.min(...tirage.map((i) => i.annee)))
      const jeu = quiz(
        ['Laquelle est la plus ancienne ?'],
        tirage.map(intitule),
        bonne,
        tirage.map(nom).join(' · '),
        [tirage[bonne].id],
      )
      jeu.reponseJuste = tirage
        .filter((inv) => inv.annee === tirage[bonne].annee)
        .map((inv) => inv.id)
      jeu.tirage = tirage.map((inv) => inv.id)
      return jeu
    },
  },
  cartes: {
    regle: 'Devinez si la deuxième carte est plus ancienne ou plus récente.',
    question() {
      const [reference] = tirerInventions(1).map(getInvention)
      const cible = choisir(INVENTIONS.filter((inv) => inv.annee !== reference.annee))
      return quiz(
        [`Carte visible : ${nom(reference)}`, `Carte à dater : ${intitule(cible)}`],
        ['Plus ancienne', 'Plus récente'],
        Number(cible.annee > reference.annee),
        nom(cible),
        [cible.id],
      )
    },
  },
  roulette: {
    regle: 'La bille choisit une invention. Retrouvez dans quelle époque elle tombe.',
    question() {
      const cases = epoques
        .map(([libelle, filtre]) => ({ libelle, inventions: INVENTIONS.filter(filtre) }))
        .filter(({ inventions }) => inventions.length)
      const caseRoulette = choisir(cases)
      const cible = choisir(caseRoulette.inventions)
      return quiz(
        [`Invention tirée : ${intitule(cible)}`],
        cases.map(({ libelle }) => libelle),
        cases.indexOf(caseRoulette),
        nom(cible),
        [cible.id],
      )
    },
  },
  roue: {
    regle: 'Tournez la roue pour découvrir un thème et une invention du musée.',
    question() {
      const themes = Object.entries(CATEGORIES).filter(([id]) =>
        INVENTIONS.some((inv) => inv.categorie === id),
      )
      const [id, categorie] = choisir(themes)
      const cible = choisir(INVENTIONS.filter((inv) => inv.categorie === id))
      const autres = INVENTIONS.filter((inv) => inv.categorie !== id)
      const premier = choisir(autres)
      const cartes = [premier, choisir(autres.filter((inv) => inv !== premier)), cible]
      const decalage = Math.floor(Math.random() * cartes.length)
      const choix = [...cartes.slice(decalage), ...cartes.slice(0, decalage)]
      return quiz(
        [`Thème : ${categorie.nom}`, 'Quelle invention correspond à ce thème ?'],
        choix.map(intitule),
        choix.indexOf(cible),
        nom(cible),
        [cible.id],
      )
    },
  },
  navette: {
    regle: 'La Jonction. Alternez les équipes et creusez 12 segments en répondant aux questions.',
    question(partie) {
      partie.generateur ??= creerGenerateur('petits')
      let question = partie.generateur.suivante()
      if (!question) {
        partie.generateur = creerGenerateur('petits')
        question = partie.generateur.suivante()
      }
      const langue = partie.tour % 2 === 0 ? 'en' : 'fr'
      partie.tour++
      return quiz(
        [
          langue === 'en' ? 'Équipe France · English challenge' : 'Team UK · Défi en français',
          question.question[langue],
        ],
        question.choix.map((item) => item[langue]),
        question.bonne,
        question.savais[langue],
        question.inventions ?? [],
      )
    },
  },
}

export function creerJeux(souvenirs) {
  const parties = Object.fromEntries(
    Object.keys(JEUX).map((id) => [id, { manche: 0, segments: 0, tour: 0 }]),
  )
  return function consulter(id, formulaire) {
    const jeu = Object.hasOwn(JEUX, id) ? JEUX[id] : null
    if (!jeu) return null
    const partie = parties[id]
    let statut = 200
    if (formulaire) {
      const action = formulaire.get('action')
      if (formulaire.get('manche') !== String(partie.manche)) statut = 409
      else if (action === 'jouer' && !partie.question) {
        if (partie.segments === 12) partie.segments = 0
        partie.question = jeu.question(partie)
        partie.resultat = null
        partie.manche++
      } else if (partie.question?.choix.some(([valeur]) => valeur === action)) {
        const q = partie.question
        const selection = q.tirage?.[Number(action) - 1]
        const juste = q.reponseJuste ? q.reponseJuste.includes(selection) : q.bonne === action
        if (juste) {
          if (id === 'navette') partie.segments++
          for (const souvenir of selection ? [selection] : q.souvenirs) souvenirs.add(souvenir)
        }
        partie.resultat = [
          `Résultat · ${juste ? 'Bonne réponse !' : 'Raté cette fois.'}`,
          q.explication,
        ]
        if (partie.segments === 12)
          partie.resultat.push('Jonction réussie ! Les deux équipes se rejoignent.')
        partie.question = null
        partie.manche++
      } else statut = 400
    }
    return {
      statut,
      manche: partie.manche,
      choix: partie.question?.choix ?? [
        ['jouer', partie.resultat ? 'Rejouer / continuer' : 'Jouer'],
      ],
      lignes: [
        jeu.regle,
        '',
        ...(id === 'navette'
          ? [`France [${'='.repeat(partie.segments)}${'.'.repeat(12 - partie.segments)}] UK`, '']
          : []),
        ...(statut === 409 ? ['La manche a changé. Relisez cet écran avant de jouer.', ''] : []),
        ...(statut === 400 ? ['Action indisponible.', ''] : []),
        ...(partie.question?.lignes ?? partie.resultat ?? []),
      ],
    }
  }
}
