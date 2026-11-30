import { describe, expect, test } from 'bun:test';
import { getSellerLots, sellerSummary, filterSellerLots, isDemoPostalCode, decisionIsValid, buildSellerEmail, sellerMobileUrl, SELLER_STATUS_CLASS } from '../src/lib/seller-demo';
describe('Objets confiés — démonstration', () => {
  const lots = getSellerLots('marchand');
  test('Six objets : deux vendus, un non vendu, deux programmés et un en attente', () => {
    expect(sellerSummary(lots)).toEqual({ total: 6, sold: 2, unsold: 1, scheduled: 2, waiting: 1, changes: 2, gross: 1630, collected: 1630, paid: 0 });
  });
  test('Chaque état possède une classe de cartouche littérale pour que Tailwind la conserve', () => {
    expect(SELLER_STATUS_CLASS).toEqual({
      depose: 'seller-status-depose', programme: 'seller-status-programme', vendu: 'seller-status-vendu',
      invendu: 'seller-status-invendu', regle: 'seller-status-regle',
    });
  });
  test('Les adjudications sont 1 450 € et 180 €, la réserve du lot 143 est 250 €', () => {
    expect(lots.filter(l => l.status === 'vendu').map(l => l.price)).toEqual([1450, 180]);
    expect(lots.find(l => l.number === 143)?.reserve).toBe(250);
  });
  test('Les adjudications encaissées suivent les encaissements acheteurs, indépendants du versement vendeur', () => {
    const example = lots.map(lot => lot.id === 'm1' ? { ...lot, buyerHammerCollected: 1000 } : { ...lot, buyerHammerCollected: 0 });
    const summary = sellerSummary(example);
    expect(summary.gross).toBe(1630);
    expect(summary.collected).toBe(1000);
    expect(summary.paid).toBe(0);
    expect(sellerSummary(example.map(({ buyerHammerCollected, ...lot }) => lot)).collected).toBe(0);
  });
  test('La succession compte 120 lots, sans données d’acheteurs', () => {
    const succession = getSellerLots('succession');
    expect(succession).toHaveLength(120);
    expect(new Set(succession.map(l => l.id)).size).toBe(120);
    expect(succession.some(l => 'buyer' in l || 'buyer_name' in l)).toBe(false);
  });
  test('La première ouverture exige le code postal 20000, sans mot de passe', () => {
    expect(isDemoPostalCode('20000')).toBe(true); expect(isDemoPostalCode('75000')).toBe(false); expect(isDemoPostalCode('')).toBe(false);
  });
  test('Le filtre nouveautés ne renvoie que les deux objets modifiés', () => expect(filterSellerLots(lots, '', 'tous', true).map(l => l.id)).toEqual(['m1', 'm4']));
  test('Recherche et état se combinent sur les 120 lots', () => expect(filterSellerLots(getSellerLots('succession'), '9106-065', 'programme', false).map(l => l.id)).toEqual(['s65']));
  test('Aucun montant de réserve ne peut être implicite', () => {
    expect(decisionIsValid('reserve', '', '')).toBe(false); expect(decisionIsValid('reserve', '175', '')).toBe(true); expect(decisionIsValid('reserve', '-1', '')).toBe(false);
  });
  test('La reprise exige une date saisie par le vendeur', () => { expect(decisionIsValid('reprendre', '', '')).toBe(false); expect(decisionIsValid('reprendre', '', '2026-01-08')).toBe(true); });
  test('Le courriel contient les références, la décision, la question, le nom et la date', () => {
    const lot = lots.find(l => l.number === 143); if (!lot) throw new Error('Lot absent');
    const email = buildSellerEmail(lot, 'reserve', '175', '', 'Quelle prochaine vente ?', 'Hélène Marchand', '3 janvier 2026', '8842');
    expect(email.subject).toBe('Réserve – réquisition 8842 – lot 143');
    expect(email.body).toContain('Ma décision : Je souhaite baisser la réserve à 175 €.');
    expect(email.body).toContain('Ma question : Quelle prochaine vente ?'); expect(email.body).toContain('Hélène Marchand\nDate : 3 janvier 2026');
  });
  test('Le QR code ouvre le même scénario, sans code postal ni donnée privée dans le lien', () => expect(sellerMobileUrl('https://sur-mesure-lmd.lovable.app', 'succession')).toBe('https://sur-mesure-lmd.lovable.app/vendre/suivre-mes-objets?exemple=succession'));
  test('Le lien téléphone reste sur le site consulté, y compris en aperçu', () => {
    expect(sellerMobileUrl('https://id-preview--094b38f1-ba25-434a-9583-d79f9dc77a22.lovable.app', 'marchand')).toBe('https://id-preview--094b38f1-ba25-434a-9583-d79f9dc77a22.lovable.app/vendre/suivre-mes-objets?exemple=marchand');
    expect(sellerMobileUrl('https://sur-mesure.lemarteaudigital.fr', 'succession')).toBe('https://sur-mesure.lemarteaudigital.fr/vendre/suivre-mes-objets?exemple=succession');
  });
});