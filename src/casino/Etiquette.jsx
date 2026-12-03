// Étiquette 3D toujours tournée vers la caméra, dessinée dans un petit canvas 2D :
// aucune police à télécharger, aucun élément HTML par-dessus la 3D.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, SRGBColorSpace, Vector3 } from 'three'
import { useCouleursCasino } from './useCouleursCasino'

const TAILLE_POLICE = 48
const MARGE = 26

const point = new Vector3()

/**
 * Étiquette qui s'efface quand on s'en approche (elle ne cache pas ce qu'on regarde) :
 * pleinement visible au-delà de `distanceVisible`, invisible en deçà de `distanceCachee`.
 */
export default function Etiquette({
  texte,
  position,
  hauteur = 0.3,
  distanceCachee = 2.6,
  distanceVisible = 4.2,
}) {
  const sprite = useRef(null)
  const c = useCouleursCasino()

  const { texture, ratio } = useMemo(() => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const police = `700 ${TAILLE_POLICE}px ${getComputedStyle(document.body).fontFamily}`
    ctx.font = police
    canvas.width = Math.ceil(ctx.measureText(texte).width + MARGE * 2)
    canvas.height = TAILLE_POLICE + MARGE

    // Redimensionner le canvas efface son état : on redéfinit la police ensuite.
    ctx.font = police
    ctx.fillStyle = c.fond
    ctx.strokeStyle = c.or
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(2, 2, canvas.width - 4, canvas.height - 4, canvas.height / 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = c.or
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(texte, canvas.width / 2, canvas.height / 2 + 2)

    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    return { texture: t, ratio: canvas.width / canvas.height }
  }, [texte, c])

  useEffect(() => () => texture.dispose(), [texture])

  // Rien à animer : on recalcule seulement quand la scène est redessinée (le visiteur bouge).
  useFrame(({ camera }) => {
    const s = sprite.current
    const distance = camera.position.distanceTo(s.getWorldPosition(point))
    const t = (distance - distanceCachee) / (distanceVisible - distanceCachee)
    const opacite = Math.min(1, Math.max(0, t))
    s.material.opacity = opacite
    s.visible = opacite > 0.01
  })

  return (
    <sprite ref={sprite} position={position} scale={[hauteur * ratio, hauteur, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  )
}
