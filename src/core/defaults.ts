import type { Category, Rule, RuleSign } from './types';

/** essential = réservé par le coach avant de calculer ce que tu peux dépenser librement. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'courses', name: 'Courses', icon: 'cart', color: '#D9962B', kind: 'expense', order: 1, essential: true },
  { id: 'restauration', name: 'Restauration', icon: 'utensils', color: '#E0714C', kind: 'expense', order: 2 },
  { id: 'transport', name: 'Transport', icon: 'train', color: '#3E7BFA', kind: 'expense', order: 3, essential: true },
  { id: 'logement', name: 'Logement', icon: 'home', color: '#8B6B4E', kind: 'expense', order: 4, essential: true },
  { id: 'abonnements', name: 'Abonnements', icon: 'repeat', color: '#9B5DE5', kind: 'expense', order: 5, essential: true },
  { id: 'loisirs', name: 'Loisirs', icon: 'gamepad', color: '#00A3A3', kind: 'expense', order: 6 },
  { id: 'sorties', name: 'Sorties', icon: 'party', color: '#E0559A', kind: 'expense', order: 7 },
  { id: 'sante', name: 'Santé', icon: 'heart', color: '#25A9B8', kind: 'expense', order: 8, essential: true },
  { id: 'etudes', name: 'Études', icon: 'graduation', color: '#4C5FD5', kind: 'expense', order: 9, essential: true },
  { id: 'shopping', name: 'Shopping', icon: 'bag', color: '#CF4476', kind: 'expense', order: 10 },
  { id: 'cadeaux', name: 'Cadeaux', icon: 'gift', color: '#B8527A', kind: 'expense', order: 11 },
  { id: 'amis', name: 'Amis & famille', icon: 'users', color: '#C2A14D', kind: 'expense', order: 12 },
  { id: 'divers', name: 'Divers', icon: 'package', color: '#7A7A88', kind: 'expense', order: 13 },
  { id: 'revenus', name: 'Revenus', icon: 'wallet', color: '#2E9E5B', kind: 'income', order: 14 },
  // un remboursement d'ami vient en déduction de tes dépenses (catégorie de dépense, montant positif)
  { id: 'remboursements', name: 'Remboursements', icon: 'handcoins', color: '#5BA37A', kind: 'expense', order: 15 },
  { id: 'epargne', name: 'Épargne', icon: 'piggy', color: '#2F9E8F', kind: 'transfer', order: 16 },
  { id: 'retraits', name: 'Retraits', icon: 'banknote', color: '#8C8270', kind: 'transfer', order: 17, essential: true },
];

const list = (cat: string, words: string[], sign?: RuleSign) => words.map((p) => [p, cat, sign] as [string, string, RuleSign?]);

/** Règles fournies : motif (début de mot, sur le libellé normalisé) → catégorie. */
const R: Array<[string, string, RuleSign?]> = [
  ...list('courses', ['CARREFOUR', 'AUCHAN', 'LECLERC', 'INTERMARCHE', 'MONOPRIX', 'FRANPRIX', 'LIDL', 'ALDI', 'CASINO', 'SUPER U', 'HYPER U', 'U EXPRESS', 'GRAND FRAIS', 'PICARD', 'NETTO', 'SPAR', 'BIOCOOP', 'NATURALIA', 'BOULANGER', 'PATISSER', 'PRIMEUR', 'BOUCHER', 'EPICERIE', 'SUPERMARCHE', 'SUPERETTE', 'PROXI', 'COCCINELLE', 'MARCHE U', 'MARCHE', 'MARCH', 'LA VIE CLAIRE', 'CORA', 'GEANT', 'G20', 'VIVAL', 'DIA', 'LEADER PRICE', 'MATCH', 'COLRUYT', 'THIRIET', 'FROMAGER', 'MAISON DU PAIN', 'FOURNIL', 'MIE CALINE', 'ANGE']),
  ...list('restauration', ['UBER EATS', 'DELIVEROO', 'JUST EAT', 'BURGER KING', 'MCDONALD', 'KFC', 'FIVE GUYS', 'TACOS', 'PIZZA', 'PIZZERIA', 'SUSHI', 'KEBAB', 'STARBUCKS', 'RESTAURANT', 'RESTO', 'BRASSERIE', 'CROUS', 'SUBWAY', 'POKE', 'BURGER', 'QUICK', 'DOMINOS', 'POPEYES', 'BAGEL', 'CREPERIE', 'SANDWICH', 'SNACK', 'GRILL', 'FOOD', 'CAFE', 'COFFEE', 'BISTRO', 'TRAITEUR', 'WOK', 'NOODLE', 'RAMEN', 'BOWL', 'CANTINE', 'O TACOS', 'BUFFALO', 'COURTEPAILLE', 'HIPPOPOTAMUS', 'LEON', 'PAUL', 'BRIOCHE DOREE', 'COLUMBUS', 'SELECTA']),
  ...list('transport', ['SNCF', 'RATP', 'RTM', 'LE PILOTE', 'BLABLACAR', 'FLIXBUS', 'UBER', 'BOLT', 'HEETCH', 'PEAGE', 'AUTOROUTE', 'TOTALENERGIES', 'TOTAL', 'ESSO', 'SHELL', 'AVIA', 'STATION', 'RELAIS', 'CARBURANT', 'PARKING', 'INDIGO', 'NAVIGO', 'TRANSDEV', 'KEOLIS', 'LIME', 'DOTT', 'TIER', 'VELIB', 'TCL', 'TAN', 'TISSEO', 'OUIGO', 'TER', 'TGV', 'RYANAIR', 'EASYJET', 'TRANSAVIA', 'AIR FRANCE', 'VUELTA', 'GARAGE', 'NORAUTO', 'MIDAS', 'SPEEDY', 'LAVAGE', 'AUTO ECOLE', 'ORNIKAR']),
  ...list('abonnements', ['NETFLIX', 'SPOTIFY', 'DEEZER', 'DISNEY', 'CANAL', 'AMAZON PRIME', 'PRIME VIDEO', 'UBER ONE', 'FREE MOBILE', 'FREE', 'ORANGE', 'SOSH', 'SFR', 'RED BY', 'BOUYGUES', 'B AND YOU', 'BASIC FIT', 'FITNESS PARK', 'ON AIR', 'ICLOUD', 'APPLE.COM', 'ITUNES', 'GOOGLE', 'YOUTUBE', 'CHATGPT', 'OPENAI', 'CRUNCHYROLL', 'MAX ', 'PARAMOUNT', 'DAZN', 'TWITCH', 'XBOX GAME PASS', 'PLAYSTATION PLUS', 'NORDVPN']),
  ...list('loisirs', ['PLAYSTATION', 'STEAM', 'NINTENDO', 'XBOX', 'MICROSOFT', 'EPIC GAMES', 'RIOT', 'INSTANT GAMING', 'BETCLIC', 'WINAMAX', 'UNIBET', 'PMU', 'FDJ', 'PARIONS', 'CINEMA', 'PATHE', 'GAUMONT', 'UGC', 'MK2', 'FNAC', 'CULTURA', 'HELLOASSO', 'HELLO ASSO', 'ASSOCIATION', 'CLUB', 'FEDERATION', 'LICENCE', 'MUSEE', 'PISCINE', 'ESCALADE', 'KARTING', 'LASER', 'ESCAPE', 'DECATHLON SPORT']),
  ...list('sorties', ['BAR', 'PUB', 'DISCOTHEQUE', 'CLUB BAR', 'BOWLING', 'SHOTGUN', 'BILLETWEB', 'WEEZEVENT', 'TICKETMASTER', 'FNAC SPECTACLES', 'SEE TICKETS', 'DICE', 'CONCERT', 'FESTIVAL', 'NIGHT', 'LOUNGE', 'CHICHA', 'BRASSERIE BAR']),
  ...list('sante', ['PHARMA', 'DOCTOLIB', 'TELECONSULT', 'MEDECIN', 'DOCTEUR', 'DR ', 'DENTIST', 'OPTIC', 'OPTIQUE', 'LABORATOIRE', 'LABO', 'MUTUELLE', 'KINE', 'OSTEO', 'CLINIQUE', 'HOPITAL', 'CABINET', 'PSY', 'ORTHO', 'RADIOLOG', 'AMELI']),
  ...list('etudes', ['LIBRAIRIE', 'GIBERT', 'UNIVERSITE', 'UNIV', 'CVEC', 'PAPETERIE', 'BUREAU VALLEE', 'COPIE', 'IMPRIM', 'ECOLE', 'SCOLARITE', 'INSCRIPTION', 'CAMPUS', 'COURSERA', 'UDEMY']),
  ...list('shopping', ['AMAZON', 'AMZN', 'ZARA', 'H&M', 'H M', 'PRIMARK', 'FOOT LOCKER', 'SHEIN', 'TEMU', 'ALIEXPRESS', 'VINTED', 'DECATHLON', 'ACTION', 'IKEA', 'SEPHORA', 'NOCIBE', 'MARIONNAUD', 'NIKE', 'ADIDAS', 'JD SPORTS', 'COURIR', 'SNIPES', 'ZALANDO', 'KIABI', 'CELIO', 'JULES', 'BERSHKA', 'PULL', 'UNIQLO', 'DARTY', 'BOULANGER', 'LDLC', 'APPLE STORE', 'MICROMANIA', 'GIFI', 'NORMAL', 'HEMA', 'MAISONS DU MONDE', 'LEROY MERLIN', 'CASTORAMA', 'BRICO', 'COIFF', 'BARBER', 'BARBIER', 'TABAC', 'PRESSE', 'KIOSQUE', 'RELAY', 'LA POSTE', 'CDISCOUNT', 'LEBONCOIN', 'BACK MARKET', 'ETSY', 'WISH', 'ASOS']),
  ...list('cadeaux', ['FLEURISTE', 'INTERFLORA', 'CADEAU', 'NATURE ET DECOUVERTES']),
  ...list('logement', ['LOYER', 'EDF', 'ENGIE', 'TOTALENERGIES ELECTRICITE', 'ASSURANCE HABITATION', 'CROUS LOGEMENT', 'FONCIA', 'NEXITY', 'AGENCE IMMO', 'EAU ', 'VEOLIA', 'SUEZ', 'LOGEMENT', 'RESIDENCE'], 'debit'),
  ...list('revenus', ['CAF', 'BOURSE', 'DDFIP', 'DRFIP', 'SALAIRE', 'PAIE', 'APL', 'FRANCE TRAVAIL', 'POLE EMPLOI', 'CPAM', 'ASSURANCE MALADIE', 'AMELI', 'MSA', 'URSSAF', 'TRESOR PUBLIC', 'IMPOTS', 'DGFIP', 'PRIME', 'INDEMNITE'], 'credit'),
  ...list('divers', ['FRAIS', 'COMMISSION', 'COTISATION', 'AGIOS', 'INCIDENT', 'COMMISSION INTERVENTION'], 'debit'),
  ['RETRAIT', 'retraits'],
  ['DAB', 'retraits'],
];

export const DEFAULT_RULES: Rule[] = R.map(([pattern, categoryId, sign = 'any'], i) => ({
  id: `default-${i}`,
  pattern,
  categoryId,
  sign,
  origin: 'default',
  createdAt: 0,
}));

/** Marchands de livraison de repas (récap des économies). */
export const DELIVERY = ['Uber Eats', 'Deliveroo', 'Just Eat'];
/** Jeux d'argent (récap des économies). */
export const GAMBLING = ['Betclic', 'Winamax', 'Unibet', 'PMU', 'FDJ'];
