@AGENTS.md

# Spécifique à Claude Code

- Les agents de `.claude/agents/` correspondent aux rôles de AGENTS.md (§4) : `machine`, `scene3d`,
  `ia`, `contenu`, `data`, `designer`, `frontend`, `reviewer`.
  Exemple : « Utilise l'agent machine pour créer la machine roulette ».
- Un hook formate automatiquement avec Prettier chaque fichier que tu modifies.
- Ne modifie jamais `GEMINI.md`, `.agent/` ni `.github/copilot-instructions.md` : ils sont générés
  depuis AGENTS.md par `npm run agents:sync`.
