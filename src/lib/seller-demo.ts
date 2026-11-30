import catalogue from './seller-catalogue.json';

export type SellerStatus = 'depose' | 'programme' | 'vendu' | 'invendu' | 'regle';
export type SellerScenario = 'marchand' | 'succession';
export interface SellerLot {
  id: string; reference: string; number: number | null; title: string; description: string;
  image: string; sale: string; status: SellerStatus; low: number; high: number;
  buyerHammerCollected?: number;
  price: number | null; reserve: number | null; changed: boolean; update: string;
}
export const SELLER_PATH = '/vendre/suivre-mes-objets';
export const SELLER_EMAIL = 'echange-vendeur@douzepages.example';
export const SELLER_STATUSES: Record<SellerStatus, string> = {
  depose: 'Déposé', programme: 'Programmé', vendu: 'Vendu', invendu: 'Non vendu', regle: 'Réglé',
};
// Les noms de classes doivent rester littéraux pour que Tailwind les conserve dans le CSS livré.
export const SELLER_STATUS_CLASS: Record<SellerStatus, string> = {
  depose: 'seller-status-depose', programme: 'seller-status-programme', vendu: 'seller-status-vendu',
  invendu: 'seller-status-invendu', regle: 'seller-status-regle',
};
export const SELLER_SALES = [
  { id: 'noel', title: 'Vente de Noël', date: '13 décembre 2025', payment: 'Vers le 12 janvier 2026' },
  { id: 'bijoux', title: 'Bijoux, montres & accessoires de luxe', date: '17 janvier 2026', payment: null },
  { id: 'attente', title: 'En attente de vente', date: null, payment: null },
];
const source = (index: number) => {
  const lot = catalogue[index];
  if (!lot) throw new Error('Lot de démonstration manquant');
  return { title: lot.title, description: lot.description, image: lot.image, low: lot.estimate_low, high: lot.estimate_high };
};
export function getSellerLots(scenario: SellerScenario): SellerLot[] {
  const base: SellerLot[] = [
    { ...source(0), id: 'm1', reference: '8842-01', number: 141, sale: 'noel', status: 'vendu', price: 1450, buyerHammerCollected: 1450, reserve: null, changed: true, update: 'Acheteur encaissé · règlement en préparation' },
    { ...source(12), id: 'm2', reference: '8842-02', number: 142, sale: 'noel', status: 'vendu', price: 180, buyerHammerCollected: 180, reserve: null, changed: false, update: 'Acheteur encaissé · règlement en préparation' },
    { title: 'Sculpture Art Déco en porcelaine', description: 'Femme agenouillée en porcelaine polychrome, sur une base à décor floral.', image: '/images/sales/2024-06-22-prestige-sculpture.jpg', low: 250, high: 400, id: 'm3', reference: '8842-03', number: 143, sale: 'noel', status: 'invendu', price: null, reserve: 250, changed: false, update: 'Dans l’attente de vos instructions' },
    { title: 'Montre de poche', description: 'Montre de poche à cadran émaillé et chiffres romains.', image: '/images/sales/668645-montre.jpg', low: 800, high: 1200, id: 'm4', reference: '8842-04', number: 51, sale: 'bijoux', status: 'programme', price: null, reserve: null, changed: true, update: 'Votre objet a rejoint le catalogue du 17 janvier' },
    { title: 'Montre ROLEX Submariner', description: 'Montre de plongée en acier, cadran noir et bracelet Oyster.', image: '', low: 8000, high: 12000, id: 'm5', reference: '8842-05', number: 52, sale: 'bijoux', status: 'programme', price: null, reserve: null, changed: false, update: 'Catalogue en préparation' },
    { ...source(2), id: 'm6', reference: '8842-06', number: null, sale: 'attente', status: 'depose', price: null, reserve: null, changed: false, update: 'Conservé à l’étude · date de vente à confirmer' },
  ];
  if (scenario === 'marchand') return base;
  return Array.from({ length: 120 }, (_, index) => {
    const status: SellerStatus = index < 52 ? 'vendu' : index < 64 ? 'invendu' : index < 100 ? 'programme' : 'depose';
    const sale = index < 64 ? 'noel' : index < 100 ? 'bijoux' : 'attente';
    const object = source(index % catalogue.length);
    return { ...object, id: `s${index + 1}`, reference: `9106-${String(index + 1).padStart(3, '0')}`,
      number: status === 'depose' ? null : index + 1, sale, status,
      price: status === 'vendu' ? Math.round(object.low * 0.85) : null,
      buyerHammerCollected: status === 'vendu' ? Math.round(object.low * 0.85) : 0,
      reserve: status === 'invendu' ? object.low : null, changed: [0, 64].includes(index),
      update: status === 'vendu' ? 'Acheteur encaissé · règlement en préparation' : status === 'invendu' ? 'Dans l’attente de vos instructions' : status === 'programme' ? 'Votre objet est inscrit à la vente' : 'Date de vente à confirmer',
    };
  });
}
export function sellerSummary(lots: SellerLot[]) {
  return { total: lots.length, sold: lots.filter(l => l.status === 'vendu' || l.status === 'regle').length,
    unsold: lots.filter(l => l.status === 'invendu').length, scheduled: lots.filter(l => l.status === 'programme').length,
    waiting: lots.filter(l => l.status === 'depose').length, changes: lots.filter(l => l.changed).length,
    collected: lots.reduce((sum, l) => sum + (l.buyerHammerCollected ?? 0), 0),
    gross: lots.reduce((sum, l) => sum + (l.price ?? 0), 0),
    paid: lots.filter(l => l.status === 'regle').reduce((sum, l) => sum + (l.price ?? 0), 0) };
}
export function filterSellerLots(lots: SellerLot[], query: string, status: string, changesOnly: boolean) {
  const normalized = query.trim().toLocaleLowerCase('fr');
  return lots.filter(l => (!changesOnly || l.changed) && (status === 'tous' || l.status === status) &&
    `${l.title} ${l.reference} ${l.number ?? ''}`.toLocaleLowerCase('fr').includes(normalized));
}
export function isDemoPostalCode(value: string) { return value.trim() === '20000'; }
export type SellerDecision = 'representer' | 'reserve' | 'reprendre';
export function decisionIsValid(choice: SellerDecision | '', amount: string, date: string) {
  if (choice === 'representer') return true;
  if (choice === 'reserve') return /^\d+(?:[.,]\d{1,2})?$/.test(amount) && Number(amount.replace(',', '.')) > 0;
  if (choice === 'reprendre') return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  return false;
}
export function buildSellerEmail(lot: SellerLot, decision: SellerDecision, amount: string, date: string, question: string, name: string, today: string, requisition: string) {
  const decisions = { representer: 'Je souhaite représenter cet objet à une autre vente.', reserve: `Je souhaite baisser la réserve à ${amount.replace(',', '.')} €.`, reprendre: `Je souhaite reprendre cet objet le ${date}.` };
  const subject = `Réserve – réquisition ${requisition} – lot ${lot.number}`;
  const body = [`Bonjour,`, '', `Réquisition ${requisition} · lot ${lot.number} · référence ${lot.reference}`, lot.title, '', `Ma décision : ${decisions[decision]}`, ...(question.trim() ? [`Ma question : ${question.trim()}`] : []), '', name, `Date : ${today}`].join('\n');
  return { subject, body, href: `mailto:${SELLER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
export function sellerMobileUrl(origin: string, scenario: SellerScenario) {
  return `${origin}${SELLER_PATH}?exemple=${scenario}`;
}