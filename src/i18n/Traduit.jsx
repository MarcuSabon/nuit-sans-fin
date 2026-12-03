// Affiche un texte traduit { texte, lang } en posant l'attribut lang s'il n'est pas traduit.
export default function Traduit({ valeur, as: Balise = 'span', ...props }) {
  return (
    <Balise lang={valeur?.lang} {...props}>
      {valeur?.texte}
    </Balise>
  )
}
