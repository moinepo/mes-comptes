import type { Category, Rule, RuleSign } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'courses', name: 'Courses', icon: 'cart', color: '#D9962B', kind: 'expense', order: 1 },
  { id: 'restauration', name: 'Restauration', icon: 'utensils', color: '#E0714C', kind: 'expense', order: 2 },
  { id: 'transport', name: 'Transport', icon: 'train', color: '#3E7BFA', kind: 'expense', order: 3 },
  { id: 'logement', name: 'Logement', icon: 'home', color: '#8B6B4E', kind: 'expense', order: 4 },
  { id: 'abonnements', name: 'Abonnements', icon: 'repeat', color: '#9B5DE5', kind: 'expense', order: 5 },
  { id: 'loisirs', name: 'Loisirs', icon: 'gamepad', color: '#00A3A3', kind: 'expense', order: 6 },
  { id: 'sorties', name: 'Sorties', icon: 'party', color: '#E0559A', kind: 'expense', order: 7 },
  { id: 'sante', name: 'Santé', icon: 'heart', color: '#25A9B8', kind: 'expense', order: 8 },
  { id: 'etudes', name: 'Études', icon: 'graduation', color: '#4C5FD5', kind: 'expense', order: 9 },
  { id: 'shopping', name: 'Shopping', icon: 'bag', color: '#CF4476', kind: 'expense', order: 10 },
  { id: 'cadeaux', name: 'Cadeaux', icon: 'gift', color: '#B8527A', kind: 'expense', order: 11 },
  { id: 'divers', name: 'Divers', icon: 'package', color: '#7A7A88', kind: 'expense', order: 12 },
  { id: 'revenus', name: 'Revenus', icon: 'wallet', color: '#2E9E5B', kind: 'income', order: 13 },
  { id: 'epargne', name: 'Épargne', icon: 'piggy', color: '#2F9E8F', kind: 'transfer', order: 14 },
  { id: 'retraits', name: 'Retraits', icon: 'banknote', color: '#8C8270', kind: 'transfer', order: 15 },
];

/** Règles fournies : [motif, catégorie, sens] — motif comparé au libellé normalisé. */
const R: Array<[string, string, RuleSign?]> = [
  // Courses
  ...['CARREFOUR', 'AUCHAN', 'LECLERC', 'INTERMARCHE', 'MONOPRIX', 'FRANPRIX', 'LIDL', 'ALDI', 'CASINO', 'SUPER U', 'HYPER U', 'GRAND FRAIS', 'PICARD', 'NETTO', 'SPAR', 'BIOCOOP', 'NATURALIA', 'BOULANGERIE', 'PRIMEUR', 'MARCHE U']
    .map((p) => [p, 'courses'] as [string, string]),
  // Restauration
  ...['UBER EATS', 'DELIVEROO', 'JUST EAT', 'BURGER KING', 'MCDONALD', 'KFC', 'FIVE GUYS', 'TACOS', 'PIZZA', 'SUSHI', 'KEBAB', 'STARBUCKS', 'RESTAURANT', 'BRASSERIE', 'CROUS', 'BOULANGERIE PAUL', 'SUBWAY', 'POKE', 'BURGER']
    .map((p) => [p, 'restauration'] as [string, string]),
  // Transport
  ...['SNCF', 'RATP', 'RTM', 'LE PILOTE', 'BLABLACAR', 'FLIXBUS', 'UBER', 'BOLT', 'PEAGE', 'TOTALENERGIES', 'ESSO', 'STATION', 'RELAIS', 'CARBURANT', 'PARKING', 'NAVIGO', 'TRANSDEV', 'LIME']
    .map((p) => [p, 'transport'] as [string, string]),
  // Abonnements
  ...['NETFLIX', 'SPOTIFY', 'DEEZER', 'DISNEY', 'CANAL', 'AMAZON PRIME', 'UBER ONE', 'FREE MOBILE', 'ORANGE', 'SFR', 'BOUYGUES', 'BASIC FIT', 'FITNESS PARK', 'ICLOUD', 'APPLE.COM', 'ITUNES', 'GOOGLE']
    .map((p) => [p, 'abonnements'] as [string, string]),
  // Loisirs
  ...['PLAYSTATION', 'STEAM', 'NINTENDO', 'XBOX', 'MICROSOFT', 'BETCLIC', 'WINAMAX', 'UNIBET', 'FDJ', 'CINEMA', 'FNAC', 'CULTURA']
    .map((p) => [p, 'loisirs'] as [string, string]),
  // Sorties
  ...['BAR ', 'PUB ', 'DISCOTHEQUE', 'BOWLING', 'SHOTGUN', 'BILLETWEB', 'WEEZEVENT', 'TICKETMASTER']
    .map((p) => [p, 'sorties'] as [string, string]),
  // Santé
  ...['PHARMACIE', 'DOCTOLIB', 'TELECONSULT', 'MEDECIN', 'DENTISTE', 'OPTIC', 'LABORATOIRE', 'MUTUELLE']
    .map((p) => [p, 'sante'] as [string, string]),
  // Études
  ...['LIBRAIRIE', 'GIBERT', 'UNIVERSITE', 'CVEC', 'PAPETERIE', 'BUREAU VALLEE']
    .map((p) => [p, 'etudes'] as [string, string]),
  // Shopping
  ...['AMAZON', 'ZARA', 'H&M', 'PRIMARK', 'FOOT LOCKER', 'SHEIN', 'VINTED', 'DECATHLON', 'ACTION', 'IKEA', 'SEPHORA', 'NIKE', 'ADIDAS', 'JD SPORTS', 'ZALANDO', 'KIABI', 'DARTY', 'BOULANGER']
    .map((p) => [p, 'shopping'] as [string, string]),
  // Logement
  ...['LOYER', 'EDF', 'ENGIE', 'ASSURANCE HABITATION', 'CROUS LOGEMENT', 'TOTALENERGIES ELECTRICITE']
    .map((p) => [p, 'logement', 'debit'] as [string, string, RuleSign]),
  // Revenus
  ...['CAF', 'BOURSE', 'SALAIRE', 'APL', 'ASSURANCE MALADIE', 'REMBOURSEMENT']
    .map((p) => [p, 'revenus', 'credit'] as [string, string, RuleSign]),
  // Retraits
  ['RETRAIT', 'retraits'],
];

export const DEFAULT_RULES: Rule[] = R.map(([pattern, categoryId, sign = 'any'], i) => ({
  id: `default-${i}`,
  pattern,
  categoryId,
  sign,
  origin: 'default',
  createdAt: 0,
}));
