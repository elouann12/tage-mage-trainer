# Circuit TAGE MAGE

Plateforme d'entraînement aux automatismes du TAGE MAGE : un cours et des mini-jeux par chapitre, dans l'ordre du programme AST Prep, avec XP, niveaux, série de jours et trophées.

**En ligne :** https://elouann12.github.io/tage-mage-trainer/

## Ce qu'il y a dedans

- **Accueil** (`#accueil`) : le choix du sous-test, avec un code couleur (attribut `data-sub` sur `body`) : jaune pour le Calcul, rouge pour les Conditions minimales.
- **Conditions minimales** (`#conditions`, dossier `js/conditions/`) : chapitres dans l'ordre d'AST Prep, identifiants commençant par `cm-`. Jeux « Série A à E » et « Suffisant ou pas ? », fiches (`#conditions-fiches`), test de 15 questions (`#conditions-test`). `moteur.js` calcule la lettre à partir de toutes les situations possibles, puis rédige la correction avec de vrais contre-exemples. À lancer avant de pousser : `node tools/check-cm.mjs`, qui recalcule chaque réponse sur un ensemble de situations plus large.
- **Calcul** (`#calcul`) : tableau de bord et parcours. Tout ce qui suit concerne le Calcul.
- **Programme** (`#programme`, logique dans `js/programme.js`, affichage dans `js/programme-vue.js`) : 11 séances de 30 minutes qui couvrent tous les chapitres de calcul, en 3 tours (avec les signaux, sans les signaux, tout mélangé). Une séance = un rappel (3 énoncés du carnet ou des séances d'avant), les signaux du jour (« je lis… j'écris d'abord… », `SIG` dans `js/methodes.js`), 8 énoncés en deux temps (choisir la première ligne, puis faire le calcul) et 6 calculs directs. Les dates se recalculent à une séance par jour. Les erreurs vont dans le même carnet que la séance du jour (clés `meth:` et `cours:`). La séance en cours est gardée dans `S.prog.cur`, même d'un jour à l'autre.
- **Séance du jour** (`#jour`, logique dans `js/jour.js`) : environ 33 minutes en 3 étapes. 1) Cours appliqué : 6 calculs directs, un par chapitre du jour, avec un rappel du cours (l'essentiel du chapitre) si on bloque et la correction tout de suite. 2) Méthode puis calcul : 5 énoncés de `js/methodes.js` ; on choisit l'outil, puis on fait le calcul (5 choix, correction chiffrée). 3) Test type TAGE MAGE : 15 questions à 5 choix en 20 minutes, dont 11 problèmes rédigés (générateurs classés « pb » quand leurs énoncés font 70 caractères ou plus), calculs directs d'abord puis problèmes du plus court au plus long, avec un repère de rythme (1 min 20 par question). Les chapitres tournent par groupes de 5 (tout le programme en 5 séances), les 2 points faibles s'ajoutent (maîtrise, erreurs, révision due, vitesse). Carnet d'erreurs : une question ratée (ou réussie avec le rappel) revient le lendemain puis 3 jours après, avec d'autres nombres (9 au plus par séance). La séance est gardée si on quitte ; le chrono du test continue. Date d'examen facultative dans les Réglages (compte à rebours).
- **Parcours** : 7 grandes parties définies dans `js/chapters/index.js` (`PARTS`), chapitres numérotés automatiquement dans cet ordre : 1 Automatismes de calcul (calcul mental, relatifs, fractions, carrés & cubes, racines, puissances) ; 2 Nombres entiers (divisibilité, premiers, PGCD & PPCM) ; 3 Proportionnalité et pourcentages (produit en croix, pourcentages, rapports) ; 4 Équations (1er degré, systèmes, inéquations, second degré) ; 5 Problèmes concrets (vitesse, contenance, productivité, suites) ; 6 Géométrie ; 7 Dénombrement et probabilités ; bonus Alphabet.
- **Cours** : règles, astuces, pièges et « Teste-toi » à révéler.
- **Jeux** : Quiz (10 questions corrigées), Contre-la-montre (60 s), Vrai ou faux (45 s), Paires, Trouve l'intrus, Mise en équation (traduire un problème écrit), Quelle méthode ? (reconnaître l'outil sans calculer, banque d'énoncés dans `js/methodes.js`).
- **Révision espacée** : chaque chapitre joué est replanifié (1, 3, 7, 14, 30, 60 jours si réussi à 80 % ou plus, le lendemain sous 60 %). La page Calcul propose la « Révision espacée ».
- **Test chronométré** (`#test`) : 15 questions à 5 choix en 20 minutes, navigation libre, correction à la fin. Barème : celui du site officiel (page « Comprendre son score », vérifiée le 23/12/2026) qui n'applique pas de pénalité aux mauvaises réponses ; le score affiché est le nombre de bonnes réponses.
- **Progrès** (`#progres`) : tableau de vitesse (temps médian des 40 dernières réponses par chapitre), planning de révision, trophées.
- **Révision express** : l’essentiel et les pièges de tous les chapitres sur une page imprimable, un quiz de 20 questions qui fait tourner tous les chapitres, et 5 questions rapides par chapitre.
- **Révision des erreurs** (chaque type de question raté revient jusqu'à ce qu'on y réponde juste).
- **Progression** dans le navigateur (localStorage, clé `tmt-v1`), avec export / import par code dans les Réglages. Les champs `srs`, `spd`, `tests` et `daily` ont été ajoutés avec une valeur par défaut : une ancienne sauvegarde se charge sans perte.

## Structure

```
index.html            coquille de la page
css/style.css         tout le style
js/app.js             routeur, écrans, moteur des jeux
js/jour.js            séance du jour : rotation, cartes de cours, carnet d'erreurs
js/store.js           XP, niveaux, séries, erreurs, records, trophées
js/lib.js             outils (formatage français, vérification des réponses…)
js/chapters/index.js  ordre des chapitres
js/chapters/*.js      un fichier par chapitre : cours + générateurs de questions
```

Aucun outil de build : ce sont des fichiers statiques servis tels quels par GitHub Pages.

## Ajouter un chapitre

1. Copier un fichier de `js/chapters/` (par exemple `puissances.js`) et le renommer.
2. Remplir `id`, `tag`, `title`, `intro`, puis `essentiel` (liste de `[notion, règle ou exemple]`) et `pieges` (liste de phrases) pour la page Révision.
3. Écrire le cours dans `lesson` : chaque bloc peut avoir `h`, `p`, `rules` (`[étiquette, règle, exemple]`), `html`, `tip`, `trap`, `check` (`{ q, a }`).
4. Écrire les générateurs dans `gens`. Chaque générateur renvoie une question :

| champ | rôle |
|---|---|
| `q` | l'énoncé |
| `t` | `num` (nombre tapé), `let` (lettre), `yn` (oui / non), `qcm` (choix) |
| `v` | la bonne valeur (nombre, lettre, booléen ou texte du bon choix) |
| `a` | la réponse affichée dans la correction |
| `x` | l'explication |
| `c` | les choix (pour `qcm`) |
| `d` | des mauvaises réponses plausibles (pour vrai / faux) |
| `s` | la réponse courte (paires, vrai / faux), si `a` est long |
| `tol` | tolérance pour les valeurs approchées |
| `neg` | `true` si la réponse peut être négative (affiche le bouton ±) |
| `pct` | `true` si la réponse est un pourcentage : « 25 » et « 25 % » sont alors acceptés |
| `vf` | l'affirmation à juger pour une question `yn` en vrai / faux |

5. Optionnel : `w` (poids des générateurs), `intrus()` (active le jeu Trouve l'intrus), `mise()` (active le jeu Mise en équation), `noPairs: true` (masque les paires).
   Pour les problèmes écrits, `problemSet(modèles)` (dans `lib.js`) fabrique à la fois `pb` (résoudre) et `mise` (traduire) à partir des mêmes modèles.
6. Importer le fichier dans `js/chapters/index.js` et le placer dans la liste.

## Ajouter une méthode (« Quelle méthode ? » et programme)

Dans `js/methodes.js` : une entrée dans `M` (`id`, `ch`, `grp`, `label`, `why`, `q`), où `q()` renvoie l'énoncé, `l` (la bonne première ligne, puis au moins 3 fausses), `...opts(…)` (les 5 choix du calcul), `x` (la correction) et, si besoin, `def` (ce que représente x). Ajouter aussi son signal dans `SIG`, puis son `id` dans une séance de `js/programme.js`. `tools/check.mjs` signale tout oubli.

## Vérifier avant de publier

```
node tools/check.mjs
```
Génère des milliers de questions de chaque type et signale toute réponse incohérente.

## Tester en local

```
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000.

---
Projet personnel d'entraînement. Cours rédigés pour la révision ; exercices générés automatiquement, pas des questions officielles. TAGE MAGE est une marque de la FNEGE ; site non affilié à AST Prep.
