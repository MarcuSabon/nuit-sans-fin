// Liste accessible des machines du musée : de vrais boutons, utilisables au clavier et au
// lecteur d'écran. Ce n'est pas une vue 2D (la 3D est l'interface, règle 2 d'AGENTS.md) :
// un raccourci du menu Échap (au bout du lien d'évitement) et l'écran de secours quand la 3D
// est en panne.
import { useEffect, useRef } from 'react'
import { MACHINES } from '../casino/machines/registre'
import { useMachinesJouees } from '../hooks/useMachinesJouees'
import { useContenus } from '../i18n/contenus'
import Traduit from '../i18n/Traduit'
import { useTraduction } from '../i18n/useTraduction'

export const ID_LISTE_MACHINES = 'machines-du-musee'

/**
 * onChoisir(id) : la machine choisie.
 * focusDemande : nombre qui augmente à chaque demande de focus (lien d'évitement) ;
 * le titre de la liste reçoit alors le focus.
 * Titre : niveau de titre (h2 par défaut, h3 dans le menu).
 */
export default function ListeMachines({
  onChoisir,
  focusDemande = 0,
  Titre = 'h2',
  retourMachineId,
}) {
  const titre = useRef(null)
  const retour = useRef(null)
  const { t } = useTraduction()
  const { machine: traduire } = useContenus()
  const { jouees } = useMachinesJouees()

  useEffect(() => {
    if (focusDemande) titre.current?.focus()
  }, [focusDemande])

  useEffect(() => {
    if (retourMachineId && !focusDemande) retour.current?.focus()
  }, [retourMachineId, focusDemande])

  return (
    <nav
      id={ID_LISTE_MACHINES}
      className="liste-machines"
      aria-labelledby={`${ID_LISTE_MACHINES}-titre`}
    >
      <Titre
        ref={titre}
        id={`${ID_LISTE_MACHINES}-titre`}
        className="liste-machines-titre"
        tabIndex={-1}
      >
        {t('liste.titre')}
      </Titre>
      <ul>
        {MACHINES.map((m) => {
          const tm = traduire(m)
          const jouee = jouees.includes(m.id)
          return (
            <li key={m.id}>
              <button
                ref={m.id === retourMachineId ? retour : undefined}
                aria-label={tm.nom.texte}
                aria-describedby={`${m.id}-accroche${jouee ? ` ${m.id}-jouee` : ''}`}
                className="carte-machine"
                onClick={() => onChoisir(m.id)}
              >
                <Traduit valeur={tm.mecanique} className="carte-machine-mecanique" />
                <Traduit valeur={tm.nom} className="carte-machine-nom" />
                <Traduit
                  id={`${m.id}-accroche`}
                  valeur={tm.accroche}
                  className="carte-machine-accroche"
                />
                {jouee && (
                  <span id={`${m.id}-jouee`} className="carte-machine-jouee">
                    <span aria-hidden="true">✓</span> {t('liste.dejaJouee')}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
