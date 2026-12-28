// Chapitres du sous-test Conditions minimales, dans l'ordre du programme AST Prep.
// Pour ajouter un chapitre : crée un fichier sur le modèle des autres (identifiant commençant par « cm- ») et place-le dans la liste.
import presentation from './presentation.js';
import equations from './equations.js';
import pourcentages from './pourcentages.js';
import interets from './interets.js';
import probabilites from './probabilites.js';
import vitesse from './vitesse.js';

export const CM = [presentation, equations, pourcentages, interets, probabilites, vitesse].map((c, i) => Object.assign(c, { cm: true, short: `CM${i + 1}`, label: `Chapitre ${i + 1}` }));
