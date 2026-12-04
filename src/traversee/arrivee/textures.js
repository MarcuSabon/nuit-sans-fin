// Textures du quai et du wagon dessinées dans de petits canvas 2D (≤ 512 px) : aucun fichier image à
// télécharger, et toutes les couleurs viennent de la charte (couleurs passées en paramètre).
// Chaque fonction renvoie une CanvasTexture neuve ; le composant qui la crée la libère.
import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace } from 'three'

/** Couleur éclaircie (k > 0) ou assombrie (k < 0), en #rrggbb. */
export function nuance(couleur, k) {
  const c = new Color(couleur)
  return `#${(k >= 0 ? c.lerp(new Color('#ffffff'), k) : c.lerp(new Color('#000000'), -k)).getHexString()}`
}

/** Mélange de deux couleurs (t = 0 : a, t = 1 : b), en #rrggbb. */
export function melange(a, b, t) {
  return `#${new Color(a).lerp(new Color(b), t).getHexString()}`
}

export function toile(largeur, hauteur) {
  const canvas = document.createElement('canvas')
  canvas.width = largeur
  canvas.height = hauteur
  return { canvas, ctx: canvas.getContext('2d') }
}

export function texture(canvas, { repetition } = {}) {
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  if (repetition) {
    t.wrapS = RepeatWrapping
    t.wrapT = RepeatWrapping
    t.repeat.set(...repetition)
  }
  return t
}

// Petit générateur pseudo-aléatoire : le même décor à chaque visite.
export function hasard(graine) {
  let s = graine
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export const police = (graisse, taille) =>
  `${graisse} ${taille}px ${getComputedStyle(document.body).fontFamily}`

/** Carrelage discret du quai : 4 × 4 dalles de 50 cm par motif (2 m). */
export function textureCarrelage(base, repetition) {
  const { canvas, ctx } = toile(256, 256)
  const r = hasard(7)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      ctx.fillStyle = nuance(base, (r() - 0.5) * 0.08)
      ctx.fillRect(i * 64, j * 64, 64, 64)
    }
  }
  ctx.strokeStyle = nuance(base, -0.25)
  ctx.lineWidth = 2
  for (let k = 0; k <= 4; k++) {
    ctx.beginPath()
    ctx.moveTo(k * 64, 0)
    ctx.lineTo(k * 64, 256)
    ctx.moveTo(0, k * 64)
    ctx.lineTo(256, k * 64)
    ctx.stroke()
  }
  return texture(canvas, { repetition })
}

/** Bande podotactile : plots en relief sur fond jaune. */
export function texturePodotactile(jaune, repetition) {
  const { canvas, ctx } = toile(64, 64)
  ctx.fillStyle = jaune
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = nuance(jaune, -0.22)
  for (const [x, y] of [
    [16, 16],
    [48, 16],
    [16, 48],
    [48, 48],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, 9, 0, Math.PI * 2)
    ctx.fill()
  }
  return texture(canvas, { repetition })
}

/** Briques de la façade (un motif = 2 m × 1 m). */
export function textureBriques(brique, joint, repetition) {
  const { canvas, ctx } = toile(256, 128)
  const r = hasard(11)
  ctx.fillStyle = joint
  ctx.fillRect(0, 0, 256, 128)
  const hauteur = 16
  const longueur = 64
  for (let rang = 0; rang < 128 / hauteur; rang++) {
    const decalage = rang % 2 ? longueur / 2 : 0
    for (let x = -decalage; x < 256; x += longueur) {
      ctx.fillStyle = nuance(brique, (r() - 0.5) * 0.25)
      ctx.fillRect(x + 2, rang * hauteur + 2, longueur - 4, hauteur - 3)
    }
  }
  return texture(canvas, { repetition })
}

/** Ciel du soir : nuit en haut, couchant à l'horizon, collines sombres en bas. */
export function textureCiel({ ciel, couchant, fond, colline }) {
  const { canvas, ctx } = toile(4, 256)
  const degrade = ctx.createLinearGradient(0, 0, 0, 256)
  degrade.addColorStop(0, melange(ciel, fond, 0.55))
  degrade.addColorStop(0.3, ciel)
  degrade.addColorStop(0.44, melange(ciel, couchant, 0.55))
  degrade.addColorStop(0.5, couchant)
  degrade.addColorStop(0.52, melange(couchant, colline, 0.6))
  degrade.addColorStop(1, fond)
  ctx.fillStyle = degrade
  ctx.fillRect(0, 0, 4, 256)
  return texture(canvas)
}

/** Halo rond, blanc au centre, transparent au bord (flaques de lumière). */
export function textureHalo() {
  const { canvas, ctx } = toile(128, 128)
  const degrade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  degrade.addColorStop(0, 'rgba(255,255,255,1)')
  degrade.addColorStop(0.45, 'rgba(255,255,255,0.45)')
  degrade.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = degrade
  ctx.fillRect(0, 0, 128, 128)
  const t = new CanvasTexture(canvas)
  return t
}

/** Grandes lettres de la gare, dorées sur fond transparent. */
export function textureNom(texte, couleur, ombre) {
  const { canvas, ctx } = toile(512, 80)
  ctx.font = police(800, 60)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.letterSpacing = '10px'
  ctx.fillStyle = ombre
  ctx.fillText(texte, 258, 44)
  ctx.fillStyle = couleur
  ctx.fillText(texte, 256, 42)
  return texture(canvas)
}

/** Inscription sur la caisse de la navette. */
export function textureInscription(texte, couleur) {
  const { canvas, ctx } = toile(512, 64)
  ctx.font = police('italic 700', 38)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = couleur
  ctx.fillText(texte, 8, 34, 496)
  return texture(canvas)
}

/** Cadran de l'horloge : fond crème, 12 repères, cercle doré. */
export function textureCadran({ creme, fond, or }) {
  const { canvas, ctx } = toile(256, 256)
  ctx.fillStyle = creme
  ctx.beginPath()
  ctx.arc(128, 128, 126, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = or
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.arc(128, 128, 120, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = fond
  for (let h = 0; h < 12; h++) {
    ctx.save()
    ctx.translate(128, 128)
    ctx.rotate((h * Math.PI) / 6)
    const fort = h % 3 === 0
    ctx.fillRect(fort ? -5 : -3, -108, fort ? 10 : 6, fort ? 26 : 16)
    ctx.restore()
  }
  return texture(canvas)
}

/** Tableau des départs, façon palettes : un fond noir, des cases, des lettres crème. */
export function textureTableau({ fond, creme, or, lignes, titre }) {
  const { canvas, ctx } = toile(512, 192)
  ctx.fillStyle = fond
  ctx.fillRect(0, 0, 512, 192)
  ctx.fillStyle = or
  ctx.font = police(800, 26)
  ctx.textBaseline = 'middle'
  ctx.fillText(titre, 18, 26)
  lignes.forEach((ligne, i) => {
    const y = 74 + i * 58
    ctx.font = police(700, 26)
    let x = 14
    for (const { texte, largeur, couleur } of ligne) {
      // Une case par cellule, coupée au milieu comme une palette.
      ctx.fillStyle = nuance(fond, 0.12)
      ctx.fillRect(x, y - 22, largeur, 44)
      ctx.fillStyle = fond
      ctx.fillRect(x, y - 1, largeur, 2)
      ctx.fillStyle = couleur ?? creme
      ctx.fillText(texte, x + 8, y + 1, largeur - 14)
      x += largeur + 8
    }
  })
  return texture(canvas)
}

/** Affiche du Casino des Inventions pour une invention (titre traduit). */
export function textureAffiche({ fond, or, creme, rouge }, { entete, nom, annee, mention }) {
  const { canvas, ctx } = toile(256, 360)
  ctx.fillStyle = fond
  ctx.fillRect(0, 0, 256, 360)
  ctx.strokeStyle = or
  ctx.lineWidth = 6
  ctx.strokeRect(8, 8, 240, 344)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = or
  ctx.font = police(800, 19)
  ctx.fillText(entete, 128, 36, 224)
  // Un jeton du casino
  ctx.fillStyle = rouge
  ctx.beginPath()
  ctx.arc(128, 112, 46, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = creme
  ctx.setLineDash([12, 10])
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.arc(128, 112, 38, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = creme
  ctx.font = police(800, 30)
  ctx.fillText(annee, 128, 114)
  // Le titre, sur trois lignes au plus
  ctx.font = police(700, 24)
  const mots = nom.split(' ')
  const lignes = []
  let ligne = ''
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width > 216 && ligne) {
      lignes.push(ligne)
      ligne = mot
    } else ligne = essai
  }
  lignes.push(ligne)
  lignes.slice(0, 3).forEach((l, i) => ctx.fillText(l, 128, 200 + i * 30, 224))
  if (mention) {
    ctx.fillStyle = or
    ctx.font = police('italic 700', 17)
    ctx.fillText(mention, 128, 318, 224)
  }
  return texture(canvas)
}

/** Façade lumineuse du distributeur de boissons : rangées de bouteilles. */
export function textureDistributeur({ fond, or, rouge, creme, violet }) {
  const { canvas, ctx } = toile(128, 192)
  ctx.fillStyle = nuance(or, 0.55)
  ctx.fillRect(0, 0, 128, 192)
  const couleurs = [rouge, violet, or, creme]
  for (let rang = 0; rang < 4; rang++) {
    ctx.fillStyle = nuance(fond, 0.3)
    ctx.fillRect(6, 40 + rang * 40, 116, 4)
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = couleurs[(i + rang) % couleurs.length]
      ctx.fillRect(12 + i * 22, 14 + rang * 40, 12, 26)
    }
  }
  return texture(canvas)
}

// --- Wagon ---

/** Tissu des sièges : trame serrée et petits losanges dorés (motif de 128 px, répété). */
export function textureTissu(base, motif, repetition) {
  const { canvas, ctx } = toile(128, 128)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 128, 128)
  const r = hasard(11)
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = nuance(base, (r() - 0.5) * 0.18)
    ctx.fillRect(0, y, 128, 1)
  }
  ctx.fillStyle = motif
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = 16 + i * 32 + (j % 2) * 16
      const y = 16 + j * 32
      ctx.beginPath()
      ctx.moveTo(x, y - 4)
      ctx.lineTo(x + 4, y)
      ctx.lineTo(x, y + 4)
      ctx.lineTo(x - 4, y)
      ctx.fill()
    }
  }
  return texture(canvas, { repetition })
}

/** Moquette de l'allée : fond rouge, liseré doré sur les bords, petits jetons. */
export function textureMoquette(rouge, or, repetition) {
  const { canvas, ctx } = toile(128, 128)
  ctx.fillStyle = nuance(rouge, -0.2)
  ctx.fillRect(0, 0, 128, 128)
  const r = hasard(5)
  for (let k = 0; k < 400; k++) {
    ctx.fillStyle = nuance(rouge, (r() - 0.5) * 0.3)
    ctx.fillRect(r() * 128, r() * 128, 2, 2)
  }
  ctx.fillStyle = or
  ctx.fillRect(0, 0, 128, 8)
  ctx.fillRect(0, 120, 128, 8)
  ctx.strokeStyle = nuance(or, -0.2)
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(64, 64, 18, 0, Math.PI * 2)
  ctx.stroke()
  return texture(canvas, { repetition })
}

/** Plaque au-dessus de la porte du casino : deux lignes, FR et EN, avec une flèche. */
export function texturePlaque({ fond, or, creme }, lignes) {
  const { canvas, ctx } = toile(512, 160)
  ctx.fillStyle = fond
  ctx.fillRect(0, 0, 512, 160)
  ctx.strokeStyle = or
  ctx.lineWidth = 6
  ctx.strokeRect(6, 6, 500, 148)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = or
  ctx.font = police(800, 40)
  ctx.fillText(lignes[0], 256, 58, 470)
  ctx.fillStyle = creme
  ctx.font = police('italic 600', 32)
  ctx.fillText(lignes[1], 256, 112, 470)
  return texture(canvas)
}

/** Plateau du jeu de la table familiale : un tunnel en cases, de la France à l'Angleterre. */
export function texturePlateau({ creme, or, rouge, violet, mer, fond }) {
  const { canvas, ctx } = toile(256, 256)
  ctx.fillStyle = creme
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = mer
  ctx.fillRect(16, 16, 224, 224)
  ctx.strokeStyle = or
  ctx.lineWidth = 6
  ctx.strokeRect(16, 16, 224, 224)
  // Chemin en spirale carrée : 12 cases.
  const cases = [
    [40, 200],
    [80, 200],
    [120, 200],
    [160, 200],
    [200, 200],
    [200, 160],
    [200, 120],
    [200, 80],
    [200, 40],
    [160, 40],
    [120, 40],
    [80, 40],
  ]
  cases.forEach(([x, y], i) => {
    ctx.fillStyle = i < 6 ? rouge : violet
    ctx.fillRect(x - 16, y - 16, 32, 32)
    ctx.fillStyle = creme
    ctx.font = police(700, 16)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(i + 1), x, y + 1)
  })
  ctx.fillStyle = fond
  ctx.font = police(800, 22)
  ctx.fillText('FR ⇄ UK', 120, 120)
  return texture(canvas)
}

/** Découpe un texte en lignes d'au plus `largeur` pixels (police déjà choisie). */
function couper(ctx, texte, largeur) {
  const lignes = []
  let ligne = ''
  for (const mot of texte.split(' ')) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width > largeur && ligne) {
      lignes.push(ligne)
      ligne = mot
    } else ligne = essai
  }
  lignes.push(ligne)
  return lignes
}

/** Cartel d'une vitrine du wagon-musée : symbole, année, nom, résumé, mention. */
export function textureCartel(
  { fond, or, creme },
  { symbole, annee, nom, resume, mention, fiction },
) {
  const { canvas, ctx } = toile(320, 420)
  ctx.fillStyle = fond
  ctx.fillRect(0, 0, 320, 420)
  ctx.strokeStyle = or
  ctx.lineWidth = 5
  ctx.strokeRect(8, 8, 304, 404)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = police(400, 60)
  ctx.fillText(symbole, 160, 62)
  ctx.fillStyle = or
  ctx.font = police(800, 34)
  ctx.fillText(annee, 160, 126)
  ctx.fillStyle = creme
  ctx.font = police(700, 24)
  const titre = couper(ctx, nom, 280).slice(0, 3)
  titre.forEach((l, i) => ctx.fillText(l, 160, 170 + i * 28, 290))
  ctx.font = police(400, 17)
  const y = 186 + titre.length * 28
  couper(ctx, resume, 280)
    .slice(0, 6)
    .forEach((l, i) => ctx.fillText(l, 160, y + i * 22, 290))
  if (mention) {
    ctx.fillStyle = fiction ? or : creme
    ctx.font = police('italic 700', 17)
    ctx.fillText(mention, 160, 390, 290)
  }
  return texture(canvas)
}
