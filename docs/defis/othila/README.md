# Défi Othila Academy — « curl-moi ça »

Le terminal est l'entrée texte du Casino des Inventions. À la même adresse, le navigateur ouvre
le casino 3D et `curl` reçoit un accueil en texte (UTF-8, 80 colonnes, couleurs ANSI) : le plan
du Grand Palais en ASCII, le catalogue, les fiches, le mur des souvenirs et les machines.

**État** : fonctionne en local (`npm run dev` et `npm run preview`). Le site public
(Firebase Hosting) ne sert que des fichiers statiques : `curl` sur l'adresse en ligne reçoit
pour l'instant la page HTML. Le mur partagé est gardé en mémoire et se vide au redémarrage.

## Essayer

```bash
npm install
npm run dev        # http://localhost:5173
```

Dans un deuxième terminal :

```bash
URL=http://localhost:5173
curl -sL --max-time 10 "$URL/"                     # accueil : le Grand Palais en ASCII
curl -sL --max-time 10 "$URL/palais/vip"           # une salle et ses personnages
curl -sL --max-time 10 "$URL/inventions"           # le catalogue
curl -sL --max-time 10 "$URL/inventions/images-webb"      # une fiche
curl -sL --max-time 10 -d 'id=images-webb' "$URL/souvenirs"   # épingler un souvenir
curl -sL --max-time 10 "$URL/souvenirs"            # le mur des souvenirs
curl -sL --max-time 10 "$URL/jeux"                 # les machines jouables
```

Pour visiter au clavier (flèches, Entrée, PgUp et PgDn, Q pour quitter) :

```bash
npm run terminal
```

## Ce qui est partagé avec le navigateur

- **Le même catalogue** que le casino (`src/data/inventions.js`) ; les souvenirs du futur sont
  signalés « Souvenir du futur (fiction) ».
- **Le même mur** : un souvenir épinglé avec `curl` ou au clavier apparaît dans la page
  `/souvenirs` du navigateur, sans recharger.
- **Les mêmes machines** : Jackpot, Cartes, Roulette, Roue, jouables avec `curl` (en recopiant
  les commandes affichées) ou au clavier. Une bonne réponse peut épingler l'invention au mur.

## Où est le code

| Partie                            | Fichier                         |
| --------------------------------- | ------------------------------- |
| Accueil, plan, fiches, mur        | `server/accueil-terminal.js`    |
| Machines en mode texte            | `server/jeux-terminal.js`       |
| Visite au clavier                 | `scripts/visiter-terminal.js`   |
| Test HTTP (en-têtes, 80 colonnes) | `test/accueil-terminal.test.js` |

Suivi détaillé : [TODO.md](../../../TODO.md).
