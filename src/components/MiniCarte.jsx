// Mini-carte du casino (en haut à droite) : zones, tapis rouge, murs, machines jouables et
// position du visiteur. Le nom du lieu actuel est annoncé aux lecteurs d'écran.
import { useEffect, useRef } from 'react'
import { MACHINES } from '../casino/machines/registre'
import { ENCEINTE, MURS, TAPIS_ROUGE, ZONES } from '../casino/plan'
import { useCouleursCasino } from '../casino/useCouleursCasino'
import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'

const LARGEUR = 160
const HAUTEUR = Math.round((LARGEUR * (ENCEINTE.z2 - ENCEINTE.z1)) / (ENCEINTE.x2 - ENCEINTE.x1))
const echelle = LARGEUR / (ENCEINTE.x2 - ENCEINTE.x1)
const px = (x) => (x - ENCEINTE.x1) * echelle
const pz = (z) => (z - ENCEINTE.z1) * echelle

export default function MiniCarte({ zone, suiviRef }) {
  const toile = useRef(null)
  const c = useCouleursCasino()
  const { lieu } = useContenus()

  useEffect(() => {
    const ctx = toile.current.getContext('2d')

    function dessiner(x, z, cap) {
      ctx.clearRect(0, 0, LARGEUR, HAUTEUR)
      ctx.fillStyle = c.sol
      ctx.fillRect(0, 0, LARGEUR, HAUTEUR)
      for (const r of ZONES) {
        ctx.fillStyle = c[`sol-${r.id}`]
        ctx.fillRect(px(r.x1), pz(r.z1), (r.x2 - r.x1) * echelle, (r.z2 - r.z1) * echelle)
      }
      // Tapis rouge
      ctx.beginPath()
      TAPIS_ROUGE.forEach((p, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, px(p.x), pz(p.z)))
      ctx.strokeStyle = c['tapis-rouge']
      ctx.lineWidth = 3
      ctx.lineJoin = 'round'
      ctx.stroke()
      // Murs
      ctx.fillStyle = c.metal
      for (const m of MURS) {
        const l = Math.max(1.5, (m.x2 - m.x1) * echelle)
        const h = Math.max(1.5, (m.z2 - m.z1) * echelle)
        ctx.fillRect(px(m.x1), pz(m.z1), l, h)
      }
      // Machines jouables
      ctx.fillStyle = c.or
      for (const { position } of MACHINES) {
        ctx.beginPath()
        ctx.arc(px(position[0]), pz(position[2]), 3, 0, Math.PI * 2)
        ctx.fill()
      }
      // Visiteur : un point et la direction du regard
      if (x === undefined) return
      ctx.beginPath()
      ctx.moveTo(px(x), pz(z))
      ctx.lineTo(px(x) + Math.sin(cap) * 9, pz(z) + Math.cos(cap) * 9)
      ctx.strokeStyle = c.creme
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(px(x), pz(z), 4, 0, Math.PI * 2)
      ctx.fillStyle = c.creme
      ctx.fill()
      ctx.strokeStyle = c.rouge
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    dessiner()
    suiviRef.current = dessiner
    return () => {
      suiviRef.current = null
    }
  }, [c, suiviRef])

  return (
    <div className="mini-carte">
      <canvas ref={toile} width={LARGEUR} height={HAUTEUR} aria-hidden="true" />
      <p className="mini-carte-zone" aria-live="polite">
        <Traduit className="mini-carte-titre" valeur={lieu('Le Grand Palais')} />
        {zone && <Traduit valeur={lieu(zone)} />}
      </p>
    </div>
  )
}
