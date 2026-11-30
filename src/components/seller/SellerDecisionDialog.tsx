import { useState } from 'react';
import { Copy, Mail, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { buildSellerEmail, decisionIsValid, SELLER_EMAIL, type SellerDecision, type SellerLot } from '@/lib/seller-demo';

export async function copySellerText(value: string) {
  try { await navigator.clipboard.writeText(value); toast.success('Copié'); }
  catch { toast.error('Copie indisponible : sélectionnez le texte du courriel.'); }
}

export default function SellerDecisionDialog({ lot, name, requisition, onClose }: { lot: SellerLot | null; name: string; requisition: string; onClose: () => void }) {
  const [choice, setChoice] = useState<SellerDecision | ''>('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [question, setQuestion] = useState('');
  const [preview, setPreview] = useState(false);
  const reset = () => { setChoice(''); setAmount(''); setDate(''); setQuestion(''); setPreview(false); };
  const close = () => { reset(); onClose(); };
  const email = lot && choice ? buildSellerEmail(lot, choice, amount, date, question, name, new Date().toLocaleDateString('fr-FR'), requisition) : null;
  return <Dialog open={!!lot} onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="seller-dialog">
      <DialogTitle>Que souhaitez-vous pour cet objet ?</DialogTitle>
      <DialogDescription>Lot {lot?.number} · {lot?.title}</DialogDescription>
      {!preview ? <>
        <fieldset className="space-y-3">
          <legend className="sr-only">Votre décision</legend>
          {([['representer', 'Le représenter', 'Un nouvel essai à une autre vente'], ['reserve', 'Baisser la réserve', 'Vous choisissez vous-même le montant'], ['reprendre', 'Le reprendre', 'Indiquez le jour souhaité pour votre passage']] as const).map(([id, title, subtitle]) => <Label key={id} className="flex cursor-pointer items-start gap-3 border border-border p-4 rounded-lg">
            <input type="radio" name="decision" value={id} checked={choice === id} onChange={() => setChoice(id)} className="mt-1 h-5 w-5 accent-primary" />
            <span><span className="block text-base font-semibold">{title}</span><span className="block mt-1 text-muted-foreground text-sm">{subtitle}</span></span>
          </Label>)}
        </fieldset>
        {choice === 'reserve' && <div className="space-y-2"><Label htmlFor="reserve">Votre nouvelle réserve (€)</Label><Input id="reserve" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} /><p className="text-sm text-muted-foreground">Réserve actuelle : {lot?.reserve} €. Aucun montant n’est proposé par le site.</p></div>}
        {choice === 'reprendre' && <div className="space-y-2"><Label htmlFor="pickup-date">Jour souhaité pour votre passage</Label><Input id="pickup-date" type="date" value={date} onChange={e => setDate(e.target.value)} /><p className="text-sm text-muted-foreground">Le passage reste à confirmer par l’étude.</p></div>}
        <div className="space-y-2"><Label htmlFor="seller-question">Une question ? <span className="text-muted-foreground font-normal">(facultatif)</span></Label><Textarea id="seller-question" value={question} onChange={e => setQuestion(e.target.value)} /></div>
        <Button disabled={!decisionIsValid(choice, amount, date)} onClick={() => setPreview(true)}><Mail />Voir le courriel</Button>
      </> : email && <>
        <div className="border border-border bg-muted/40 p-4 break-words"><p className="text-sm mb-2">À : {SELLER_EMAIL}</p><p className="text-sm font-semibold mb-4">Objet : {email.subject}</p><div className="whitespace-pre-wrap text-base leading-relaxed select-text">{email.body}</div></div>
        <p className="text-sm text-muted-foreground">Votre choix n’est pas enregistré. Seul le courriel envoyé à l’étude compte. Cette adresse est fictive pour la démonstration.</p>
        <div className="flex flex-wrap gap-2"><Button asChild><a href={email.href}><Mail />Écrire le courriel</a></Button><Button variant="outline" onClick={() => copySellerText(`Objet : ${email.subject}\n\n${email.body}`)}><Copy />Copier le texte</Button><Button variant="outline" onClick={() => copySellerText(SELLER_EMAIL)}><Copy />Copier l’adresse</Button><Button variant="ghost" onClick={() => setPreview(false)}><RotateCcw />Changer mon choix</Button></div>
      </>}
    </DialogContent>
  </Dialog>;
}