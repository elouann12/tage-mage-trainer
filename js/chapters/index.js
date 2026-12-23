// Ordre d'affichage du parcours (programme AST Prep).
// Pour ajouter un chapitre : crée un fichier dans ce dossier sur le modèle des autres,
// importe-le ici et place-le dans la liste à la bonne position.
// Les numéros (1, 2, 3…) sont attribués automatiquement d'après cette position ;
// un chapitre marqué bonus: true garde son propre repère (short, label) et n'est pas compté.
import divisibilite from './divisibilite.js';
import relatifs from './relatifs.js';
import calculMental from './calcul-mental.js';
import premiers from './premiers.js';
import carresCubes from './carres-cubes.js';
import racines from './racines.js';
import puissances from './puissances.js';
import fractions from './fractions.js';
import produitCroix from './produit-croix.js';
import pourcentages from './pourcentages.js';
import probabilites from './probabilites.js';
import vitesse from './vitesse.js';
import contenance from './contenance.js';
import suites from './suites.js';
import productivite from './productivite.js';
import rapports from './rapports.js';
import geometrie from './geometrie.js';
import pgcdPpcm from './pgcd-ppcm.js';
import denombrement from './denombrement.js';
import equations from './equations.js';
import systemes from './systemes.js';
import inequations from './inequations.js';
import secondDegre from './second-degre.js';
import alphabet from './alphabet.js';

// Le parcours est rangé en grandes parties thématiques (du plus automatique au plus élaboré).
// Les numéros des chapitres (1, 2, 3…) suivent cet ordre et sont attribués automatiquement ;
// un chapitre marqué bonus: true garde son propre repère et n'est pas compté.
export const PARTS = [
  { id: 'auto', title: 'Automatismes de calcul', sub: 'Les réflexes qui font gagner du temps sur toutes les autres questions.', list: [calculMental, relatifs, fractions, carresCubes, racines, puissances] },
  { id: 'arith', title: 'Nombres entiers', sub: 'Diviseurs, multiples et nombres premiers.', list: [divisibilite, premiers, pgcdPpcm] },
  { id: 'prop', title: 'Proportionnalité et pourcentages', sub: 'Produits en croix, évolutions, moyennes et barycentres.', list: [produitCroix, pourcentages, rapports] },
  { id: 'alg', title: 'Équations', sub: 'Traduire un énoncé en équation, puis la résoudre.', list: [equations, systemes, inequations, secondDegre] },
  { id: 'pb', title: 'Problèmes concrets', sub: 'Les grands classiques du TAGE MAGE : vitesses, mélanges, travail, suites.', list: [vitesse, contenance, productivite, suites] },
  { id: 'geo', title: 'Géométrie', sub: 'Figures planes, Pythagore, Thalès, cercles, solides.', list: [geometrie] },
  { id: 'proba', title: 'Dénombrement et probabilités', sub: 'Compter sans lister, puis calculer des chances.', list: [denombrement, probabilites] },
  { id: 'bonus', title: 'Bonus Logique', sub: 'Pour le sous-test Logique.', list: [alphabet] },
];
const LIST = PARTS.flatMap(pt => pt.list.map(c => Object.assign(c, { part: pt.id })));

let n = 0;
for (const c of LIST) if (!c.bonus) { n++; c.short = String(n); c.label = `Chapitre ${n}`; }
export const CHAPTERS = LIST;
