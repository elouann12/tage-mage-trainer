// « Quelle méthode ? » : on lit un énoncé et on choisit l'outil, sans calculer.
// Chaque méthode : id, chapitre, libellé (le choix affiché), famille (pour des leurres crédibles),
// pourquoi (correction) et un générateur d'énoncé à nombres aléatoires.
import { rnd, ri, g, fr, shuf } from './lib.js';

const M = [
  // Pourcentages
  { id: 'coef', ch: 'pourcentages', grp: 'pct', label: 'Multiplier les coefficients (1 + t)', why: 'Deux évolutions qui s’enchaînent : on multiplie les coefficients, on n’additionne jamais les pourcentages.',
    q: () => `Un prix augmente de ${rnd([10, 20, 25, 30])} %, puis baisse de ${rnd([10, 20, 25])} %. De combien a-t-il varié au total ?` },
  { id: 'recip', ch: 'pourcentages', grp: 'pct', label: 'Diviser par le coefficient pour remonter au départ', why: 'On connaît la valeur APRÈS l’évolution : on divise par le coefficient (et pas « moins t % »).',
    q: () => { const t = rnd([20, 25, 50]), b = rnd([24, 40, 60, 80, 120]); return `Après une hausse de ${t} %, un abonnement coûte ${fr(b * (1 + t / 100))} €. Combien coûtait-il avant ?`; } },
  { id: 'compose', ch: 'pourcentages', grp: 'pct', label: 'Intérêts composés : × (1 + t) à la puissance n', why: 'Les intérêts sont réinvestis : chaque année on multiplie par le même coefficient, d’où la puissance.',
    q: () => `Tu places ${g(rnd([1000, 2000, 5000]))} € à ${rnd([2, 3, 5])} % par an pendant ${ri(3, 6)} ans, intérêts réinvestis. Quelle somme à la fin ?` },
  // Probabilités
  { id: 'contraire', ch: 'probabilites', grp: 'proba', label: 'Passer par l’événement contraire (1 − P)', why: '« Au moins un » : il est plus rapide de calculer « aucun » puis de faire 1 − P.',
    q: () => rnd([`On lance ${ri(3, 5)} dés. Probabilité d’obtenir au moins un 6 ?`, `Une machine tombe en panne un jour sur ${ri(5, 12)}. Probabilité d’au moins une panne en ${ri(3, 6)} jours ?`]) },
  { id: 'produit', ch: 'probabilites', grp: 'proba', label: 'Multiplier les probabilités des tirages successifs', why: 'Plusieurs tirages qui doivent TOUS réussir : on multiplie les probabilités, en ajustant l’urne s’il n’y a pas de remise.',
    q: () => `Une urne contient ${ri(3, 7)} boules rouges et ${ri(3, 7)} bleues. On en tire 2 sans remise. Probabilité qu’elles soient toutes les deux rouges ?` },
  { id: 'cond', ch: 'probabilites', grp: 'proba', label: 'Probabilité conditionnelle : on réduit l’univers', why: '« Sachant que » : on ne garde que les cas où la condition est vraie, et on compte dedans.',
    q: () => rnd(['On tire une carte d’un jeu de 52. Sachant qu’elle est rouge, quelle est la probabilité que ce soit un cœur ?', `Dans une classe, ${ri(40, 70)} % des élèves font du sport. Parmi eux, ${ri(20, 50)} % font du foot. Un élève fait du sport : probabilité qu’il fasse du foot ?`]) },
  // Vitesse
  { id: 'croise', ch: 'vitesse', grp: 'vit', label: 'Croisement : additionner les vitesses', why: 'Deux mobiles qui vont l’un vers l’autre : la distance entre eux diminue de la somme des vitesses.',
    q: () => `Deux villes sont à ${ri(12, 40) * 10} km. Un train part de chaque ville à la même heure, l’un à ${ri(6, 12) * 10} km/h, l’autre à ${ri(6, 12) * 10} km/h. Quand se croisent-ils ?` },
  { id: 'rattrape', ch: 'vitesse', grp: 'vit', label: 'Rattrapage : soustraire les vitesses', why: 'Même sens : l’écart se réduit de la différence des vitesses.',
    q: () => `Un cycliste part à ${ri(15, 25)} km/h. ${ri(1, 2)} h plus tard, une voiture part du même endroit à ${ri(6, 9) * 10} km/h sur la même route. Quand le rattrape-t-elle ?` },
  { id: 'vmoy', ch: 'vitesse', grp: 'vit', label: 'Vitesse moyenne = distance totale ÷ temps total', why: 'Aller et retour à des vitesses différentes : la moyenne des vitesses est fausse, on repasse par les distances et les temps.',
    q: () => `Tu fais l’aller à ${ri(4, 8) * 10} km/h et le retour à ${ri(9, 12) * 10} km/h sur la même route. Quelle est ta vitesse moyenne ?` },
  // Contenance
  { id: 'conc', ch: 'contenance', grp: 'melange', label: 'Garder la quantité de produit, recalculer le total', why: 'Évaporation ou eau ajoutée : le produit ne change pas, seul le volume total bouge.',
    q: () => `Une cuve contient ${ri(4, 10) * 100} L d’eau salée à ${ri(2, 8)} %. On laisse s’évaporer ${ri(1, 3) * 100} L d’eau. Nouvelle concentration en sel ?` },
  { id: 'debit', ch: 'contenance', grp: 'flux', label: 'Débit net = entrée − sortie', why: 'Un robinet remplit pendant qu’une fuite vide : la cuve gagne la différence des deux débits.',
    q: () => `Un robinet verse ${ri(8, 20)} L/min dans un bac de ${ri(2, 6) * 100} L qui fuit de ${ri(2, 6)} L/min. En combien de temps est-il plein ?` },
  // Productivité
  { id: 'rythmes', ch: 'productivite', grp: 'flux', label: 'Additionner les rythmes : 1/T = 1/T₁ + 1/T₂', why: 'Deux personnes ou machines travaillent ensemble : ce sont les parts de travail par heure qui s’additionnent, pas les durées.',
    q: () => rnd([`Lina repeint une pièce en ${ri(3, 6)} h, Hugo en ${ri(4, 9)} h. Ensemble, combien de temps ?`, `Un robinet remplit une baignoire en ${ri(10, 20)} min, un autre en ${ri(20, 40)} min. Les deux ouverts ?`]) },
  { id: 'jh', ch: 'productivite', grp: 'prop', label: 'Jour-homme : personnes × jours reste constant', why: 'Même travail, équipe différente : le produit personnes × jours ne change pas (proportionnalité inverse).',
    q: () => `${ri(4, 9)} maçons construisent un mur en ${ri(6, 15)} jours. Combien de jours faudrait-il à ${ri(10, 18)} maçons ?` },
  // Rapports
  { id: 'bary', ch: 'rapports', grp: 'moy', label: 'Barycentre : la part se lit sur les écarts à la moyenne', why: 'Deux groupes, deux moyennes, une moyenne générale : (M − min) ÷ (max − min) donne la part du groupe à la moyenne la plus haute.',
    q: () => `Dans une entreprise, les femmes mesurent ${ri(160, 166)} cm en moyenne, les hommes ${ri(176, 182)} cm et l’ensemble ${ri(169, 174)} cm. Quelle est la proportion de femmes ?` },
  { id: 'total', ch: 'rapports', grp: 'moy', label: 'Raisonner en totaux : somme = moyenne × effectif', why: 'Une note manquante ou une personne qui arrive : on passe par les sommes, pas par les moyennes.',
    q: () => `Après ${ri(3, 6)} contrôles, ta moyenne est de ${ri(9, 13)}/20. Quelle note te faut-il au suivant pour avoir ${ri(12, 14)} de moyenne ?` },
  { id: 'pmult', ch: 'rapports', grp: 'prop', label: 'Proportionnalité multiple : appliquer chaque rapport', why: 'Le résultat dépend de plusieurs facteurs à la fois (machines ET heures) : on multiplie par chaque rapport, un par un.',
    q: () => `${ri(3, 6)} imprimantes impriment ${ri(4, 9) * 100} pages en ${ri(2, 5)} min. Combien de pages pour ${ri(7, 10)} imprimantes en ${ri(6, 9)} min ?` },
  { id: 'croix', ch: 'produit-croix', grp: 'prop', label: 'Produit en croix (proportionnalité simple)', why: 'Une seule grandeur proportionnelle à une autre : la règle de trois suffit.',
    q: () => `${ri(3, 7)} kg de pommes coûtent ${fr(ri(50, 150) / 10)} €. Combien coûtent ${ri(8, 12)} kg ?` },
  // Suites
  { id: 'sarith', ch: 'suites', grp: 'suite', label: 'Somme arithmétique : nb de termes × (1er + dernier) ÷ 2', why: 'On ajoute toujours le même montant : la somme se fait en une ligne avec le premier et le dernier terme.',
    q: () => `Tu ranges ${ri(2, 10)} € la 1re semaine, puis ${ri(2, 5)} € de plus chaque semaine. Combien as-tu rangé en tout au bout de ${ri(10, 20)} semaines ?` },
  { id: 'sgeo', ch: 'suites', grp: 'suite', label: 'Suite géométrique : × q à chaque étape', why: 'Ça double, triple ou se divise par deux à chaque étape : c’est une puissance, pas une addition.',
    q: () => `Une population de bactéries double toutes les ${ri(2, 4)} heures. Elle compte ${g(rnd([200, 500, 1000]))} bactéries. Combien dans ${ri(3, 6) * 4} heures ?` },
  { id: 'compte', ch: 'suites', grp: 'suite', label: 'Compter de A à B inclus : B − A + 1', why: 'On compte des éléments, pas des écarts : la soustraction oublie le premier.',
    q: () => { const a = ri(20, 120); return `Tu dois lire de la page ${a} à la page ${a + ri(20, 90)} incluses. Combien de pages ?`; } },
  // Équations
  { id: 'systeme', ch: 'systemes', grp: 'eq', label: 'Système de deux équations à deux inconnues', why: 'Deux inconnues et deux informations (un total ET une recette ou un poids) : on écrit deux équations.',
    q: () => { const n = ri(10, 30) * 10, p = ri(9, 12), r = ri(5, 8), k = ri(2, n / 10 - 1) * 10; return `Un cinéma vend ${n} billets, à ${p} € plein tarif et ${r} € tarif réduit, pour ${g(p * (n - k) + r * k)} € de recette. Combien de billets réduits ?`; } },
  { id: 'fracreste', ch: 'fractions', grp: 'eq', label: 'Fraction du reste : enchaîner les fractions', why: '« Puis 1/4 de ce qui reste » : la deuxième fraction porte sur le reste, pas sur le total.',
    q: () => `Tu dépenses ${rnd(['1/3', '1/4', '2/5'])} de ton budget en loyer, puis ${rnd(['1/2', '1/3', '1/4'])} de ce qui reste en courses. Quelle part du budget te reste-t-il ?` },
  // Géométrie
  { id: 'pyth', ch: 'geometrie', grp: 'geo', label: 'Pythagore (triangle rectangle)', why: 'Un angle droit (mur et sol, diagonale d’un rectangle) et deux côtés connus : Pythagore donne le troisième.',
    q: () => rnd([`Une échelle de ${rnd([5, 10, 13])} m est posée contre un mur, son pied à ${rnd([3, 5, 6])} m du mur. À quelle hauteur touche-t-elle le mur ?`, `Quelle est la diagonale d’un écran rectangulaire de ${rnd([60, 80, 120])} cm sur ${rnd([45, 60, 90])} cm ?`]) },
  { id: 'thales', ch: 'geometrie', grp: 'geo', label: 'Thalès (droites parallèles, mêmes rapports)', why: 'Des droites parallèles ou des ombres au même moment : les triangles ont les mêmes proportions.',
    q: () => `Un bâton de ${rnd([1, 1.5, 2]).toString().replace('.', ',')} m fait une ombre de ${ri(2, 4)} m. Au même moment, un immeuble fait une ombre de ${ri(20, 40)} m. Quelle est sa hauteur ?` },
  { id: 'secteur', ch: 'geometrie', grp: 'geo', label: 'Part de cercle : fraction n ÷ 360 de l’aire ou du périmètre', why: 'Un arc ou une part d’angle donné : c’est une fraction du cercle complet.',
    q: () => `Une pizza de ${ri(14, 18)} cm de rayon est coupée en parts de ${rnd([45, 60, 90])}°. Quelle est l’aire d’une part ?` },
  { id: 'soustr', ch: 'geometrie', grp: 'geo', label: 'Aire par soustraction (grande − petite)', why: 'Une zone hachurée entre deux figures : on calcule la grande, on retire la petite.',
    q: () => `Un carré de ${ri(4, 12)} cm de côté contient un cercle qui touche ses quatre côtés. Quelle est l’aire des coins hors du cercle ?` },
  { id: 'grille', ch: 'geometrie', grp: 'compte', label: 'Choisir 2 traits par direction (dénombrement)', why: 'Compter des rectangles : un rectangle = 2 traits verticaux et 2 horizontaux, on multiplie les deux choix.',
    q: () => `Combien de rectangles (carrés compris) peut-on voir dans une grille de ${ri(3, 5)} colonnes sur ${ri(2, 4)} lignes ?` },
  { id: 'segments', ch: 'denombrement', grp: 'compte', label: 'Paires : n(n − 1) ÷ 2', why: 'Relier des points deux à deux, des poignées de main : chaque paire est comptée une seule fois.',
    q: () => rnd([`${ri(6, 14)} personnes se serrent toutes la main une fois. Combien de poignées de main ?`, `Combien de segments relient ${ri(5, 12)} points dont jamais 3 ne sont alignés ?`]) },
  // Dénombrement
  { id: 'arr', ch: 'denombrement', grp: 'compte', label: 'Arrangement : l’ordre compte (n × (n − 1) × …)', why: 'Places ou rôles différents (podium, président/trésorier) : échanger deux personnes change le résultat, on ne divise pas.',
    q: () => rnd([`${ri(8, 15)} coureurs prennent le départ. Combien de podiums (or, argent, bronze) possibles ?`, `Parmi ${ri(8, 20)} membres, on élit un président, un trésorier et un secrétaire. Combien de bureaux possibles ?`]) },
  { id: 'comb', ch: 'denombrement', grp: 'compte', label: 'Combinaison : l’ordre ne compte pas (÷ p!)', why: 'Un simple groupe (délégués, main de cartes) : le même groupe rangé autrement ne compte pas, on divise par p!.',
    q: () => rnd([`On choisit ${ri(2, 4)} délégués parmi ${ri(20, 30)} élèves. Combien de groupes possibles ?`, `Combien de mains de ${ri(2, 5)} cartes avec un jeu de 32 cartes ?`]) },
  { id: 'rep', ch: 'denombrement', grp: 'compte', label: 'Avec répétition : n puissance p', why: 'Chaque position peut reprendre n’importe quelle valeur (code, plaque) : on multiplie n par lui-même p fois.',
    q: () => `Un cadenas a ${ri(3, 5)} molettes de 10 chiffres. Combien de combinaisons possibles ?` },
  { id: 'anag', ch: 'denombrement', grp: 'compte', label: 'Anagrammes : n! ÷ (répétitions)!', why: 'On range toutes les lettres, mais échanger deux lettres identiques ne crée rien : on divise par la factorielle de chaque répétition.',
    q: () => `Combien de « mots » différents peut-on écrire avec toutes les lettres de ${rnd(['BALLE', 'ANANAS', 'LETTRE', 'TENNIS', 'POMME'])} ?` },
  { id: 'elim', ch: 'denombrement', grp: 'compte', label: 'Élimination directe : N − 1 matchs', why: 'Chaque match élimine un joueur et il ne doit en rester qu’un.',
    q: () => `${rnd([16, 32, 64, 128])} joueurs disputent un tournoi à élimination directe. Combien de matchs en tout ?` },
  // PGCD et PPCM
  { id: 'pgcd', ch: 'pgcd-ppcm', grp: 'arith', label: 'PGCD (plus grand diviseur commun)', why: 'On découpe en lots identiques, les plus grands possibles : la réponse divise toutes les quantités.',
    q: () => rnd([`Avec ${ri(4, 12) * 12} croissants et ${ri(4, 12) * 8} pains au chocolat, on fait le plus possible de plateaux identiques. Combien de plateaux ?`, `On veut couvrir un sol de ${ri(3, 9) * 60} cm sur ${ri(2, 7) * 40} cm avec les plus grands carreaux carrés possibles, sans découpe. Quel côté ?`]) },
  { id: 'ppcm', ch: 'pgcd-ppcm', grp: 'arith', label: 'PPCM (plus petit multiple commun)', why: 'Deux cycles qui se retrouvent (bus, phares, rotations) : la réponse est un multiple commun, le plus petit.',
    q: () => rnd([`Un bus passe toutes les ${rnd([12, 15, 18, 20])} min, un autre toutes les ${rnd([24, 30, 45])} min. Partis ensemble à 8 h, quand repartent-ils ensemble ?`, `Deux roues dentées de ${ri(12, 24)} et ${ri(30, 40)} dents tournent ensemble. Après combien de dents les repères se réalignent-ils ?`]) },
];
export const METHODS = M;
const BY = Object.fromEntries(M.map(m => [m.id, m]));
export const methodsOf = ch => M.filter(m => m.ch === ch);

// Construit une question : 5 choix comme au TAGE MAGE, dont 2 de la même famille quand c'est possible.
// id : pour reposer une méthode précise (carnet d'erreurs de la séance du jour), avec un nouvel énoncé.
export function methodItem(only, id) {
  const pool = only ? M.filter(m => m.ch === only) : M, m = (id && BY[id]) || rnd(pool.length ? pool : M);
  const same = shuf(M.filter(x => x.grp === m.grp && x.id !== m.id)).slice(0, 2);
  const rest = shuf(M.filter(x => x.id !== m.id && !same.includes(x))).slice(0, 4 - same.length);
  const c = shuf([m, ...same, ...rest].map(x => x.label));
  return { q: m.q(), t: 'qcm', c, v: m.label, a: m.label, x: m.why, ch: m.ch, gk: 'methode', mid: m.id };
}
export const methodById = id => BY[id];
