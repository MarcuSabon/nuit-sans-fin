import { INVENTIONS } from '../src/data/inventions.js'

const ACCUEIL = `Le Casino des Inventions

De retour de 2046, vous tentez de retrouver vos souvenirs.
Le croupier vous ouvre les portes d'un musée de ${INVENTIONS.length} inventions.
Explorez le casino et jouez pour redécouvrir les réussites de l'humanité.

Commandes disponibles
  curl -sL --max-time 10 URL_DU_SITE   Afficher cet accueil
`

function accueilTerminal(req, res, next) {
  if (req.url?.split('?', 1)[0] !== '/' || !['GET', 'HEAD'].includes(req.method)) return next()

  res.setHeader('Vary', 'Accept, User-Agent')

  const accept = new Map(
    (req.headers.accept ?? '*/*')
      .toLowerCase()
      .split(',')
      .map((plage) => {
        const [type, ...parametres] = plage.split(';').map((partie) => partie.trim())
        const qualite = parametres.find((parametre) => parametre.startsWith('q='))?.slice(2)
        return [type, qualite === undefined || Number(qualite) > 0]
      }),
  )
  const curl = /^curl(?:\/|\s|$)/i.test(req.headers['user-agent'] ?? '')
  const texte = accept.get('text/plain') ?? (curl && (accept.get('text/*') ?? accept.get('*/*')))
  if (accept.get('text/html') || !texte) return next()

  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end(req.method === 'HEAD' ? undefined : ACCUEIL)
}

function installerAccueilTerminal(server) {
  server.middlewares.use(accueilTerminal)
}

export default {
  name: 'accueil-terminal',
  configureServer: installerAccueilTerminal,
  configurePreviewServer: installerAccueilTerminal,
}
