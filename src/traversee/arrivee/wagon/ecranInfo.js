// Dessin de l'écran d'information du wagon dans un canvas 2D (aucune 3D ici) :
//  - en temps normal : la carte du trajet (terre, tunnel sous la mer, frontière), la navette
//    qui avance, l'heure d'arrivée et la dernière annonce ;
//  - à la frontière : le tableau à palettes, les mots basculent lettre par lettre FR → EN.
import { nuance, police } from '../textures'

export const LARGEUR_ECRAN = 1024
export const HAUTEUR_ECRAN = 332

// Fractions du trajet : entrée et sortie du tunnel, frontière (voir scenario.js).
const TUNNEL = [0.14, 0.86]

function fond(ctx, c) {
  ctx.fillStyle = c.fond
  ctx.fillRect(0, 0, LARGEUR_ECRAN, HAUTEUR_ECRAN)
  ctx.strokeStyle = c.or
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, LARGEUR_ECRAN - 8, HAUTEUR_ECRAN - 8)
}

/**
 * Carte du trajet. d : { depart, arrivee, fraction, frontiere, heure, message, enGare }
 * (textes déjà traduits). c : couleurs de la charte.
 */
export function dessinerCarte(ctx, c, d) {
  fond(ctx, c)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = c.or
  ctx.font = police(800, 40)
  ctx.textAlign = 'left'
  ctx.fillText(`${d.depart} → ${d.arrivee}`, 32, 46, 620)
  ctx.textAlign = 'right'
  ctx.fillStyle = c.creme
  ctx.font = police(700, 34)
  ctx.fillText(d.heure, LARGEUR_ECRAN - 32, 46, 340)

  // La ligne : terre, tunnel sous la mer, terre.
  const x0 = 70
  const x1 = LARGEUR_ECRAN - 70
  const y = 150
  const ax = (f) => x0 + (x1 - x0) * f
  ctx.lineCap = 'round'
  ctx.lineWidth = 16
  ctx.strokeStyle = c.colline
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  ctx.strokeStyle = c.mer
  ctx.beginPath()
  ctx.moveTo(ax(TUNNEL[0]), y)
  ctx.lineTo(ax(TUNNEL[1]), y)
  ctx.stroke()
  // Vagues au-dessus du tunnel.
  ctx.strokeStyle = nuance(c.mer, 0.35)
  ctx.lineWidth = 3
  for (let x = ax(TUNNEL[0]) + 10; x < ax(TUNNEL[1]) - 20; x += 36) {
    ctx.beginPath()
    ctx.arc(x + 9, y - 26, 9, Math.PI, 0)
    ctx.stroke()
  }
  // Frontière, pointillés.
  ctx.strokeStyle = c.creme
  ctx.setLineDash([8, 8])
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(ax(d.frontiere), y - 50)
  ctx.lineTo(ax(d.frontiere), y + 30)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.font = police(700, 22)
  ctx.textAlign = 'center'
  ctx.fillStyle = c.creme
  ctx.fillText('FR | UK', ax(d.frontiere), y + 48)
  // Gares.
  ctx.font = police(600, 24)
  ctx.textAlign = 'left'
  ctx.fillText(d.depart, x0 - 20, y + 48)
  ctx.textAlign = 'right'
  ctx.fillText(d.arrivee, x1 + 20, y + 48)
  // La navette.
  const nx = ax(d.fraction)
  ctx.fillStyle = c.or
  ctx.beginPath()
  ctx.roundRect(nx - 30, y - 16, 60, 32, 10)
  ctx.fill()
  ctx.fillStyle = c.fond
  ctx.fillRect(nx - 20, y - 8, 12, 10)
  ctx.fillRect(nx - 4, y - 8, 12, 10)
  ctx.fillRect(nx + 12, y - 8, 8, 10)

  // Dernière annonce.
  ctx.fillStyle = nuance(c.fond, 0.12)
  ctx.fillRect(24, 240, LARGEUR_ECRAN - 48, 68)
  ctx.fillStyle = c.creme
  ctx.font = police(600, 30)
  ctx.textAlign = 'left'
  ctx.fillText(d.message, 44, 275, LARGEUR_ECRAN - 88)
}

/**
 * Cases du tableau à palettes : lignes [avant, après] → [[{ avant, apres, delai }]].
 * Une case dont la lettre ne change pas a un délai null.
 */
export function preparerPalettes(lignes) {
  const largeur = Math.max(...lignes.flat().map((m) => m.length))
  const cases = lignes.map(([a, b], i) => {
    const avant = a.padEnd(largeur, ' ')
    const apres = b.padEnd(largeur, ' ')
    return [...avant].map((lettre, j) => ({
      avant: lettre,
      apres: apres[j],
      delai: lettre === apres[j] ? null : 300 + j * 45 + i * 110,
    }))
  })
  const fin = Math.max(0, ...cases.flat().map((x) => x.delai ?? 0)) + PALETTE
  return { cases, largeur, fin }
}

const PALETTE = 260 // ms pour qu'une palette bascule

/** Tableau à palettes, t ms après le début. */
export function dessinerPalettes(ctx, c, { cases, largeur }, t, titre) {
  fond(ctx, c)
  ctx.fillStyle = c.or
  ctx.font = police(800, 28)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(titre, LARGEUR_ECRAN / 2, 34)
  const marge = 24
  const l = (LARGEUR_ECRAN - 2 * marge) / largeur
  const h = Math.min(56, (HAUTEUR_ECRAN - 76) / cases.length)
  ctx.font = police(700, Math.round(h * 0.62))
  cases.forEach((ligne, i) => {
    const y = 64 + i * h
    ligne.forEach((x, j) => {
      const cx = marge + j * l
      ctx.fillStyle = nuance(c.fond, 0.14)
      ctx.fillRect(cx + 2, y + 2, l - 4, h - 4)
      let lettre = x.avant
      let echelle = 1
      if (x.delai !== null) {
        const p = (t - x.delai) / PALETTE
        if (p >= 1) lettre = x.apres
        else if (p > 0.5) {
          lettre = x.apres
          echelle = 2 * p - 1
        } else if (p > 0) echelle = 1 - 2 * p
      }
      ctx.save()
      ctx.translate(cx + l / 2, y + h / 2)
      ctx.scale(1, Math.max(0.05, echelle))
      ctx.fillStyle = c.creme
      ctx.fillText(lettre, 0, 2)
      ctx.restore()
      ctx.fillStyle = c.fond
      ctx.fillRect(cx + 2, y + h / 2 - 1, l - 4, 2)
    })
  })
}
