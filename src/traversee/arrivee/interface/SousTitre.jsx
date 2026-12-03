// Annonce du conducteur : affichée et lue par les lecteurs d'écran.
export default function SousTitre({ texte }) {
  return (
    <p className="arrivee-sous-titre" aria-live="polite">
      {texte && (
        <>
          <span aria-hidden="true">📢 </span>
          {texte}
        </>
      )}
    </p>
  )
}
