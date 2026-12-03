// Bulle « … F » sous le viseur : ce qu'on vise, annoncé (la 3D est aria-hidden) et
// cliquable (souris libre, doigt, lecteur d'écran).
export default function BulleInteraction({ libelle, onActiver }) {
  return (
    <div className="arrivee-bulle" aria-live="polite">
      {libelle && (
        <button type="button" className="btn btn-small" onClick={onActiver}>
          {libelle} <kbd>F</kbd>
        </button>
      )}
    </div>
  )
}
