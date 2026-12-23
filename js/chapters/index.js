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

const LIST = [divisibilite, relatifs, calculMental, premiers, carresCubes, racines, puissances, fractions, produitCroix, pourcentages, probabilites, vitesse, contenance, suites, productivite, rapports, geometrie, pgcdPpcm, denombrement, equations, systemes, inequations, secondDegre, alphabet];

let n = 0;
for (const c of LIST) if (!c.bonus) { n++; c.short = String(n); c.label = `Chapitre ${n}`; }
export const CHAPTERS = LIST;
