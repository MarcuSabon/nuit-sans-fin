import { creerAccueilTerminal } from './accueil-terminal.js'

export function creerHttpFirebase(index) {
  const traiter = creerAccueilTerminal()
  return (req, res) => {
    traiter(req, res, (erreur) => {
      res.setHeader('Cache-Control', 'no-store')
      if (erreur) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Erreur du serveur.\n')
        return
      }
      const chemin = req.url.split('?', 1)[0]
      const page = chemin === '/index.html' || !chemin.split('/').at(-1).includes('.')
      if (['GET', 'HEAD'].includes(req.method) && page) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(req.method === 'HEAD' ? undefined : index)
        return
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Ressource introuvable.\n')
    })
  }
}
