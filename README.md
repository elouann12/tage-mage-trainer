# Circuit TAGE MAGE

Plateforme d'entraînement aux automatismes du TAGE MAGE : un cours et des mini-jeux par chapitre, dans l'ordre du programme AST Prep, avec XP, niveaux, série de jours et trophées.

**En ligne :** https://elouann12.github.io/tage-mage-trainer/

## Ce qu'il y a dedans

- **Parcours** : un checkpoint par chapitre (4 Divisibilité, 5 Relatifs, Calcul mental, 6 Premiers, 7 Carrés & cubes, 8 Racines, 9 Puissances, 10 Fractions, 11 Produits en croix, Pourcentages et intérêts (dont bases 100), Probabilités, Vitesse, Contenance, Suites, Productivité, Rapports (moyennes, barycentres, proportionnalités multiples), Géométrie des quadrilatères, 12 Équations, 13 Deux inconnues, 14 Inéquations, 15 Second degré, bonus Alphabet).
- **Cours** : règles, astuces, pièges et « Teste-toi » à révéler.
- **Jeux** : Quiz (10 questions corrigées), Contre-la-montre (60 s), Vrai ou faux (45 s), Paires, Trouve l'intrus, Mise en équation (traduire un problème écrit).
- **Révision express** : l’essentiel et les pièges de tous les chapitres sur une page imprimable, un quiz de 20 questions qui fait tourner tous les chapitres, et 5 questions rapides par chapitre.
- **Défi du jour** (XP doublés une fois par jour) et **Révision des erreurs** (chaque type de question raté revient jusqu'à ce qu'on y réponde juste).
- **Progression** dans le navigateur (localStorage), avec export / import par code dans les Réglages.

## Structure

```
index.html            coquille de la page
css/style.css         tout le style
js/app.js             routeur, écrans, moteur des jeux
js/store.js           XP, niveaux, séries, erreurs, records, trophées
js/lib.js             outils (formatage français, vérification des réponses…)
js/chapters/index.js  ordre des chapitres
js/chapters/*.js      un fichier par chapitre : cours + générateurs de questions
```

Aucun outil de build : ce sont des fichiers statiques servis tels quels par GitHub Pages.

## Ajouter un chapitre

1. Copier un fichier de `js/chapters/` (par exemple `puissances.js`) et le renommer.
2. Remplir `id`, `short` (le numéro affiché), `label`, `tag`, `title`, `intro`, puis `essentiel` (liste de `[notion, règle ou exemple]`) et `pieges` (liste de phrases) pour la page Révision.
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
