import { jsPDF } from 'jspdf';
import { SELLER_SALES, SELLER_STATUSES, type SellerLot } from './seller-demo';

export function downloadSellerStatement(lots: SellerLot[], name: string, requisition: string, saleId: string) {
  const sale = SELLER_SALES.find(s => s.id === saleId);
  if (!sale) return;
  const doc = new jsPDF();
  let y = 22;
  const line = (text: string, size = 11) => {
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(text, 170);
    const height = wrapped.length * 6;
    if (y + height > 275) { doc.addPage(); y = 22; }
    doc.text(wrapped, 20, y); y += height + 3;
  };
  line('Le Marteau Digital', 18);
  line('DEMONSTRATION — Decompte provisoire', 14);
  line(`${name} — Requisition ${requisition}`);
  line(`${sale.title} — ${sale.date ?? 'Date a confirmer'}`);
  if (sale.payment) line(`Reglement prevu : ${sale.payment}`);
  line('Montants d’adjudication bruts. Frais et net vendeur non renseignes.');
  line('Ce document fictif n’est ni une facture ni un justificatif de paiement.');
  y += 6;
  const selected = lots.filter(l => l.sale === saleId);
  selected.forEach(l => {
    line(`Lot ${l.number ?? 'non programme'} — ${l.title}`);
    line(`${SELLER_STATUSES[l.status]} — ${l.price === null ? 'Sans adjudication' : `${l.price} EUR`}`);
  });
  line(`Total brut adjugé : ${selected.reduce((sum, l) => sum + (l.price ?? 0), 0)} EUR`, 13);
  doc.save(`decompte-demo-${requisition}-${saleId}.pdf`);
}