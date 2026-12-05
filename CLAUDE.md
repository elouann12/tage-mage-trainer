# Consignes pour Claude

Site statique (HTML/CSS/JS en modules ES, sans build) publié sur GitHub Pages depuis `main`, à la racine.
Propriétaire : Elouann, qui prépare le TAGE MAGE avec le programme AST Prep. Il demande des évolutions au fil de l'eau.

- Langue du site et des réponses : français, tutoiement.
- Les cours sont rédigés avec nos propres mots : ne jamais recopier les supports AST Prep ou d'un manuel (le dépôt est public).
- Un chapitre = un fichier dans `js/chapters/`, ajouté dans `js/chapters/index.js` dans l'ordre du programme AST Prep. Le format est décrit dans le README.
- Chaque générateur doit produire une explication (`x`) juste et calculée, pas écrite en dur quand elle dépend des nombres.
- Avant de pousser : lancer un test de tous les générateurs (chaque question a `q`, `t`, `v`, `a` ; aucun `undefined`/`NaN` ; pour `qcm`, `v` est dans `c` et les choix sont uniques ; pour `num`, la réponse affichée passe `check`).
- Ne pas changer la clé de stockage `tmt-v1` ni la forme des données de `store.js` sans migration : Elouann perdrait sa progression.
- Pas d'`eval`/`Function`, pas de ressources externes autres que Google Fonts.
