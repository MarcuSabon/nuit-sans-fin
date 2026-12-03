import { Link } from 'react-router'

// Bonus casino : une 404 thématisée.
export default function NotFound() {
  return (
    <section className="container page-404">
      <p className="page-404-bille" aria-hidden="true">
        00
      </p>
      <h1>Rien ne va plus !</h1>
      <p>La bille est tombée sur une case qui n'existe pas : cette page est introuvable.</p>
      <Link className="btn" to="/">
        Retourner au casino
      </Link>
    </section>
  )
}
