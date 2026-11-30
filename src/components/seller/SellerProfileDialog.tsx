import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { SellerDemoProfile } from '@/lib/seller-profile-demo';

const contactFields = [
  ['firstName', 'Prénom'], ['lastName', 'Nom'], ['email', 'Adresse e-mail'], ['phone', 'Téléphone'],
  ['address', 'Adresse'], ['addressExtra', 'Complément d’adresse'], ['postalCode', 'Code postal'],
  ['city', 'Ville'], ['country', 'Pays'],
] as const;
const bankFields = [['accountHolder', 'Titulaire du compte'], ['iban', 'IBAN'], ['bic', 'BIC']] as const;

export default function SellerProfileDialog({ open, onClose, profile, onSave }: {
  open: boolean; onClose: () => void; profile: SellerDemoProfile; onSave: (profile: SellerDemoProfile) => void;
}) {
  const [draft, setDraft] = useState(profile);
  useEffect(() => { if (open) setDraft(profile); }, [open, profile]);
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <DialogContent overlayClassName="z-[150]" className="seller-dialog z-[160] max-w-2xl max-h-[85dvh] overflow-y-auto">
      <DialogTitle>Mes coordonnées</DialogTitle>
      <DialogDescription>Coordonnées et compte bancaire fictifs. Aucun changement n’est transmis à l’étude.</DialogDescription>
      <form className="space-y-6" onSubmit={event => { event.preventDefault(); onSave(draft); onClose(); }}>
        <section aria-labelledby="seller-contact-title">
          <h3 id="seller-contact-title" className="font-semibold mb-4">Mes coordonnées</h3>
          <div className="grid sm:grid-cols-2 gap-4">{contactFields.map(([key, label]) => <div key={key} className={key === 'address' || key === 'addressExtra' ? 'sm:col-span-2' : ''}>
            <Label htmlFor={`seller-${key}`}>{label}</Label>
            <Input id={`seller-${key}`} className="mt-1" type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
          </div>)}</div>
        </section>
        <section aria-labelledby="seller-bank-title" className="border-t border-border pt-5">
          <h3 id="seller-bank-title" className="font-semibold mb-4">Coordonnées bancaires</h3>
          <div className="grid sm:grid-cols-2 gap-4">{bankFields.map(([key, label]) => <div key={key} className={key === 'iban' ? 'sm:col-span-2' : ''}>
            <Label htmlFor={`seller-${key}`}>{label}</Label>
            <Input id={`seller-${key}`} className="mt-1" value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} spellCheck={false} />
          </div>)}</div>
        </section>
        <div className="border-t border-border pt-5 space-y-5">
          <div className="flex items-center gap-3"><Checkbox id="seller-indivision" checked={draft.indivision} onCheckedChange={value => setDraft({ ...draft, indivision: value === true })} /><Label htmlFor="seller-indivision">Indivisions</Label></div>
          <div className="flex items-center gap-3"><Checkbox id="seller-newsletter" checked={draft.newsletter} onCheckedChange={value => setDraft({ ...draft, newsletter: value === true })} /><Label htmlFor="seller-newsletter">Je souhaite recevoir la newsletter</Label></div>
        </div>
        <Button type="submit"><Check />Enregistrer dans l’exemple</Button>
      </form>
    </DialogContent>
  </Dialog>;
}