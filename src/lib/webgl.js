// Détecte si l'appareil sait afficher de la 3D (WebGL). Sinon, le casino affiche un message.
let disponible

export function webglDisponible() {
  if (disponible !== undefined) return disponible
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    disponible = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext() // libère le contexte de test
  } catch {
    disponible = false
  }
  return disponible
}
