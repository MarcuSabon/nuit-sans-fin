// Génère les règles de chaque outil IA à partir de AGENTS.md (source unique).
//   npm run agents:sync   → écrit les copies
//   npm run agents:check  → échoue si une copie n'est pas à jour (utilisé par la CI)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')
const lire = (fichier) => readFileSync(join(racine, fichier), 'utf8').replace(/\r\n/g, '\n')

const AVERTISSEMENT =
  '<!-- Fichier GÉNÉRÉ depuis AGENTS.md par `npm run agents:sync` : ne pas modifier à la main. -->\n\n'

// Outils qui ne lisent pas AGENTS.md tout seuls. (Cursor, Windsurf et Codex le lisent nativement,
// Claude Code l'importe via CLAUDE.md.)
const CIBLES = [
  { fichier: 'GEMINI.md' },
  { fichier: '.agent/rules/regles-projet.md', entete: '---\ntrigger: always_on\n---\n\n' },
  { fichier: '.github/copilot-instructions.md' },
]

const verifier = process.argv.includes('--check')
const source = lire('AGENTS.md')
let erreurs = 0

for (const { fichier, entete = '' } of CIBLES) {
  const attendu = entete + AVERTISSEMENT + source
  const actuel = existsSync(join(racine, fichier)) ? lire(fichier) : null
  if (actuel === attendu) continue
  if (verifier) {
    console.error(`✗ ${fichier} n'est pas à jour : lance « npm run agents:sync ».`)
    erreurs++
  } else {
    mkdirSync(dirname(join(racine, fichier)), { recursive: true })
    writeFileSync(join(racine, fichier), attendu)
    console.log(`✓ ${fichier} régénéré`)
  }
}

if (!/^@AGENTS\.md$/m.test(lire('CLAUDE.md'))) {
  console.error('✗ CLAUDE.md doit contenir la ligne « @AGENTS.md ».')
  erreurs++
}

if (erreurs) process.exit(1)
if (verifier) console.log('✓ Règles des agents à jour.')
