// Jeu provisoire des machines pas encore construites.
export default function JeuEnConstruction({ idee }) {
  return (
    <div className="en-construction">
      <p>
        <strong>Machine en construction.</strong> {idee}
      </p>
      <p className="hint">Pour la construire : recette « Ajouter une machine » dans AGENTS.md.</p>
    </div>
  )
}
