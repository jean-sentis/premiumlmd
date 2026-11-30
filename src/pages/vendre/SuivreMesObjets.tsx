import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowRight, Bell, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Circle, Copy, Landmark, UserRound, Download, FileText, Gavel, Mail, Package, PackageX, Search, Smartphone, Users } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import SellerProfileDialog from '@/components/seller/SellerProfileDialog';
import { getSellerDemoProfile, sellerBankComplete, sellerContactComplete, type SellerDemoProfile } from '@/lib/seller-profile-demo';
import SellerDecisionDialog, { copySellerText } from '@/components/seller/SellerDecisionDialog';
import { downloadSellerStatement } from '@/lib/seller-pdf';
import { filterSellerLots, getSellerLots, isDemoPostalCode, SELLER_EMAIL, SELLER_SALES, SELLER_STATUSES, SELLER_STATUS_CLASS, sellerMobileUrl, sellerSummary, type SellerLot, type SellerScenario } from '@/lib/seller-demo';
import rolexImage from '@/assets/rolex-montre.png';
import { sellerPostalAtElapsed } from '@/lib/seller-postal-demo';

const money = (value: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
const sessionKey = (scenario: SellerScenario) => `seller-demo-postal-${scenario}`;
const hasOpened = (scenario: SellerScenario) => { try { return sessionStorage.getItem(sessionKey(scenario)) === 'verified'; } catch { return false; } };

function SaleGroup({ sale, lots, scenario, onDecision, onDetail, onDownload }: { sale: typeof SELLER_SALES[number]; lots: SellerLot[]; scenario: SellerScenario; onDecision: (lot: SellerLot) => void; onDetail: (lot: SellerLot) => void; onDownload: () => void }) {
  const [open, setOpen] = useState(scenario === 'marchand' || sale.id === 'noel');
  const [page, setPage] = useState(0);
  const pages = Math.ceil(lots.length / 12);
  const current = Math.min(page, Math.max(0, pages - 1));
  const selected = lots.slice(current * 12, (current + 1) * 12);
  return <section className="border-t border-border" aria-label={sale.title}>
    <div className="flex flex-wrap items-center justify-between gap-3 py-5">
      <Button variant="ghost" className="h-auto min-h-11 px-0 hover:bg-transparent text-left whitespace-normal justify-start" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ChevronDown className={`transition-transform ${open ? '' : '-rotate-90'}`} />
        <span><span className="block font-serif text-xl font-semibold">{sale.title}</span><span className="block mt-1 text-sm text-muted-foreground font-normal">{sale.date ?? 'L’étude vous indiquera la prochaine vente'} · {lots.length} objet{lots.length > 1 ? 's' : ''}</span></span>
      </Button>
      {sale.payment && <div className="flex flex-wrap items-center gap-3"><span className="text-sm text-muted-foreground">Règlement : <strong className="text-foreground">{sale.payment}</strong></span><Button variant="outline" size="sm" onClick={onDownload}><Download />Décompte PDF</Button></div>}
      {sale.id === 'bijoux' && <span className="text-sm text-muted-foreground">Règlement communiqué après la vente</span>}
    </div>
    {open && <>
      <div className="hidden md:grid seller-columns gap-4 px-3 pb-3 text-sm text-muted-foreground"><span>Objet confié</span><span>État</span><span>Estimation</span><span>Adjudication</span><span className="sr-only">Actions</span></div>
      <div className="space-y-3 md:space-y-0">
        {selected.map(lot => <article key={lot.id} className={`seller-lot md:grid seller-columns gap-4 items-center p-3 md:py-4 border border-border md:border-x-0 md:border-b-0 rounded-lg md:rounded-none ${lot.changed ? 'seller-updated' : 'bg-card'}`}>
          <div className="flex gap-4 min-w-0"><Button variant="ghost" className="p-0 h-24 w-24 md:h-20 md:w-20 shrink-0 bg-background overflow-hidden" onClick={() => onDetail(lot)} aria-label={`Voir ${lot.title}`}><img src={lot.image || rolexImage} alt={lot.title} className="w-full h-full object-contain" loading="lazy" /></Button><div className="min-w-0"><p className="text-sm text-muted-foreground">{lot.number === null ? `Réf. ${lot.reference}` : `Lot ${lot.number} · Réf. ${lot.reference}`}</p><Button variant="link" className="block h-auto p-0 text-left whitespace-normal leading-snug text-base font-semibold mt-1" onClick={() => onDetail(lot)}>{lot.title}</Button>{lot.changed && <span className="seller-new inline-flex items-center gap-1 text-sm font-medium mt-2"><Bell className="w-3.5 h-3.5" />Nouveau depuis votre visite</span>}</div></div>
          <div className="mt-3 md:mt-0"><span className={`seller-status ${SELLER_STATUS_CLASS[lot.status]}`}>{SELLER_STATUSES[lot.status]}</span><p className="text-sm text-muted-foreground mt-2">{lot.update}</p></div>
          <div className="inline-block w-1/2 md:w-auto mt-3 md:mt-0"><span className="md:hidden block text-sm text-muted-foreground">Estimation</span><span className="text-sm tabular-nums">{money(lot.low)} – {money(lot.high)}</span></div>
          <div className="inline-block w-1/2 md:w-auto mt-3 md:mt-0"><span className="md:hidden block text-sm text-muted-foreground">Adjudication</span><strong className="tabular-nums">{lot.price === null ? '—' : money(lot.price)}</strong>{lot.reserve !== null && <span className="block text-sm text-muted-foreground mt-1">Réserve : {money(lot.reserve)}</span>}</div>
          <div className="mt-3 md:mt-0">{lot.status === 'invendu' ? <Button variant="outline" className="whitespace-normal h-auto min-h-11" onClick={() => onDecision(lot)}>Mon choix<ArrowRight /></Button> : <Button variant="ghost" size="icon" onClick={() => onDetail(lot)} aria-label={`Détails du lot ${lot.number ?? lot.reference}`} title="Détails de l’objet"><ChevronRight /></Button>}</div>
        </article>)}
      </div>
      {pages > 1 && <div className="flex justify-between items-center py-4 gap-2"><span className="text-sm text-muted-foreground">{current * 12 + 1}–{Math.min((current + 1) * 12, lots.length)} sur {lots.length}</span><div className="flex items-center gap-2"><Button variant="outline" size="icon" aria-label={`Page précédente — ${sale.title}`} disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft /></Button><span className="text-sm">{current + 1} / {pages}</span><Button variant="outline" size="icon" aria-label={`Page suivante — ${sale.title}`} disabled={current === pages - 1} onClick={() => setPage(current + 1)}><ChevronRight /></Button></div></div>}
    </>}
  </section>;
}

export default function SuivreMesObjets() {
  const [params, setParams] = useSearchParams();
  const scenario: SellerScenario = params.get('exemple') === 'succession' ? 'succession' : 'marchand';
  const [entered, setEntered] = useState(() => hasOpened(scenario));
  const [postalOpen, setPostalOpen] = useState(false);
  const [postal, setPostal] = useState('');
  const [postalError, setPostalError] = useState(false);
  const postalEdited = useRef(false);
  useEffect(() => {
    if (!postalOpen) return;
    setPostal('');
    setPostalError(false);
    postalEdited.current = false;
    const started = performance.now();
    const timer = window.setInterval(() => {
      if (postalEdited.current) { window.clearInterval(timer); return; }
      const elapsed = performance.now() - started;
      setPostal(sellerPostalAtElapsed(elapsed));
      if (elapsed >= 2600) window.clearInterval(timer);
    }, 50);
    return () => window.clearInterval(timer);
  }, [postalOpen, scenario]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('tous');
  const [changesOnly, setChangesOnly] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [sms, setSms] = useState(false);
  const [email, setEmail] = useState(false);
  const [notificationSaved, setNotificationSaved] = useState(false);
  const [decisionLot, setDecisionLot] = useState<SellerLot | null>(null);
  const [detailLot, setDetailLot] = useState<SellerLot | null>(null);
  const [documents, setDocuments] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profiles, setProfiles] = useState<Record<SellerScenario, SellerDemoProfile>>(() => ({ marchand: getSellerDemoProfile('marchand'), succession: getSellerDemoProfile('succession') }));
  const profile = profiles[scenario];
  const profileIndicators = [
    { label: 'Mes coordonnées', icon: UserRound, active: sellerContactComplete(profile), state: sellerContactComplete(profile) ? 'Complètes' : 'À compléter' },
    { label: 'Coordonnées bancaires', icon: Landmark, active: sellerBankComplete(profile), state: sellerBankComplete(profile) ? 'Renseignées' : 'À compléter' },
  ];
  const notified = notificationSaved && (sms || email);
  const choiceIndicators = [
    { label: 'Indivisions', icon: Users, active: profile.indivision, state: profile.indivision ? 'Oui' : 'Non', open: () => setProfileOpen(true) },
    { label: 'Newsletter', icon: Mail, active: profile.newsletter, state: profile.newsletter ? 'Inscrite' : 'Non inscrite', open: () => setProfileOpen(true) },
    { label: 'Être prévenu', icon: Bell, active: notified, state: notified ? 'Activées' : 'À activer', open: () => setNotificationsOpen(true) },
  ];
  const lots = useMemo(() => getSellerLots(scenario), [scenario]);
  const summary = sellerSummary(lots);
  const filtered = filterSellerLots(lots, query, status, changesOnly);
  const name = scenario === 'marchand' ? 'Hélène Marchand' : 'Indivision Marchand';
  const requisition = scenario === 'marchand' ? '8842' : '9106';
  const mobileUrl = sellerMobileUrl(window.location.origin, scenario);
  const changeScenario = (value: SellerScenario) => {
    setProfileOpen(false); setParams({ exemple: value }); setEntered(hasOpened(value)); setQuery(''); setStatus('tous'); setChangesOnly(false); setDocuments(false); setPostal(''); setPostalError(false); setSms(false); setEmail(false); setNotificationSaved(false);
  };
  const enter = () => { if (hasOpened(scenario)) setEntered(true); else setPostalOpen(true); };
  const showAll = () => { setStatus('tous'); setChangesOnly(false); setDocuments(false); setQuery(''); };
  return <div className="seller-page min-h-screen bg-background">
    <Helmet><title>Suivre mes objets confiés | Le Marteau Digital</title><meta name="description" content="Espace vendeur de démonstration : suivi des objets confiés, ventes, adjudications et règlements." /><meta name="robots" content="noindex" /></Helmet>
    <Header />
    <div className="seller-header-spacer" />
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 lg:px-8 py-3 border-y border-border bg-muted/40">
      <span className="text-sm text-muted-foreground">Démonstration · données vendeur fictives</span>
      <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-sm"><Users className="w-4 h-4" /><span className="sr-only">Exemple vendeur</span><select aria-label="Exemple vendeur" className="bg-background border border-input rounded-md px-3 py-2 max-w-full" value={scenario} onChange={e => changeScenario(e.target.value === 'succession' ? 'succession' : 'marchand')}><option value="marchand">Mme Marchand · 6 objets</option><option value="succession">Indivision · 120 lots</option></select></label><Button variant="outline" onClick={() => setQrOpen(true)}><Smartphone />Voir sur mon téléphone</Button></div>
    </div>
    {!entered ? <main className="max-w-3xl mx-auto px-5 py-16 min-h-[55vh]"><span className="seller-new text-sm font-semibold">Mon espace vendeur</span><h1 className="mt-4 mb-6 tracking-normal">Suivre mes objets confiés</h1><div className="border-y border-border py-6 mb-8"><p className="text-lg font-semibold">{name}</p><p className="text-muted-foreground">{scenario === 'marchand' ? '6 objets confiés début novembre' : 'Succession · 120 lots confiés à l’étude'}</p><p className="text-sm text-muted-foreground mt-2">Réquisition {requisition} · 10 Cours Napoléon, 20000 Ajaccio</p></div><Button size="lg" className="whitespace-normal h-auto min-h-12" onClick={enter}>Voir l’exemple {scenario === 'marchand' ? 'de Mme Marchand' : 'de l’indivision'}<ArrowRight /></Button></main> : <div className="flex flex-col lg:flex-row">
      <aside className="seller-wall lg:w-64 shrink-0 p-5 lg:p-6">
        <div className="lg:sticky seller-sidebar-top"><p className="text-sm opacity-70">Mon espace vendeur</p><h2 className="font-serif text-2xl mt-2">{name}</h2><p className="text-sm opacity-70 mt-2">Réquisition {requisition}</p>
          <nav className="flex flex-col gap-1 mt-5" aria-label="Coordonnées vendeur">{profileIndicators.map(({ label, icon: Icon, active, state }) => <Button key={label} variant="ghost" className="seller-wall-button h-auto whitespace-normal" onClick={() => setProfileOpen(true)} aria-label={`${label} : ${state}`} title={state}><Icon className={`shrink-0 ${active ? 'seller-menu-ready' : 'seller-menu-pending'}`} /><span className="text-left flex-1">{label}</span>{active ? <Check className="w-4 h-4 shrink-0 seller-menu-ready" /> : <Circle className="w-4 h-4 shrink-0 seller-menu-pending" />}</Button>)}</nav>
          <p className="text-sm opacity-70 mt-5 border-t border-current/20 pt-5">Mes choix</p>
          <nav className="flex flex-col gap-1 mt-2" aria-label="Mes choix">{choiceIndicators.map(({ label, icon: Icon, active, state, open }) => <Button key={label} variant="ghost" className="seller-wall-button h-auto whitespace-normal" onClick={open} aria-label={`${label} : ${state}`} title={state}><Icon className={`shrink-0 ${active ? 'seller-menu-ready' : 'seller-menu-pending'}`} /><span className="text-left flex-1">{label}</span>{active ? <Check className="w-4 h-4 shrink-0 seller-menu-ready" /> : <Circle className="w-4 h-4 shrink-0 seller-menu-pending" />}</Button>)}</nav>
          <nav className="flex flex-wrap lg:flex-col gap-1 mt-5 border-t border-current/20 pt-5" aria-label="Espace vendeur"><Button variant="ghost" className={`seller-wall-button ${!changesOnly && !documents && status === 'tous' ? 'seller-wall-active' : ''}`} onClick={showAll}><Package />Mes objets<span className="ml-auto">{summary.total}</span></Button><Button variant="ghost" className={`seller-wall-button ${changesOnly ? 'seller-wall-active' : ''}`} onClick={() => { setChangesOnly(true); setStatus('tous'); setDocuments(false); setQuery(''); }}><Bell />Nouveautés<span className="ml-auto">{summary.changes}</span></Button><Button variant="ghost" className={`seller-wall-button ${status === 'invendu' ? 'seller-wall-active' : ''}`} onClick={() => { setStatus('invendu'); setChangesOnly(false); setDocuments(false); setQuery(''); }}><PackageX />Invendus<span className="ml-auto">{summary.unsold}</span></Button><Button variant="ghost" className={`seller-wall-button ${documents ? 'seller-wall-active' : ''}`} onClick={() => { showAll(); setDocuments(true); }}><FileText />Mes règlements</Button></nav>

          <div className="border-t border-current/20 pt-6 mt-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5"><div><p className="text-sm opacity-70">Total adjugés</p><p className="text-xl font-semibold mt-1">{money(summary.gross)}</p></div><div><p className="text-sm opacity-70">Adjudications encaissées</p><p className="text-xl font-semibold mt-1">{money(summary.collected)}</p></div><div><p className="text-sm opacity-70">Versements effectués</p><p className="text-xl font-semibold mt-1">{money(summary.paid)}</p></div></div><div className="border-t border-current/20 pt-5 mt-5 hidden lg:block"><CalendarDays className="w-5 h-5 mb-3" /><p className="text-sm">Prochain règlement</p><p className="font-semibold mt-1">Vers le 12 janvier</p><p className="text-sm opacity-70 mt-4">Prochaine vente</p><p className="text-sm mt-1">17 janvier 2026</p></div>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-4 md:p-7 lg:p-8">
        <div><p className="text-sm text-muted-foreground mb-2">Dépôt début novembre · situation au 3 janvier 2026</p><h1 className="tracking-normal">{summary.total} objets confiés</h1></div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 border-y border-border py-5 mb-6"><div><p className="text-sm text-muted-foreground">Vendus</p><p className="text-2xl font-semibold">{summary.sold}<span className="ml-2 text-sm font-normal text-muted-foreground">{money(summary.gross)} bruts</span></p></div><div><p className="text-sm text-muted-foreground">Non vendus</p><Button variant="link" className="p-0 h-auto text-2xl" onClick={() => { setStatus('invendu'); setChangesOnly(false); setDocuments(false); }}>{summary.unsold}<span className="text-sm font-normal">décision{summary.unsold > 1 ? 's' : ''} à prendre</span></Button></div><div><p className="text-sm text-muted-foreground">Programmés</p><p className="text-2xl font-semibold">{summary.scheduled}</p></div><div><p className="text-sm text-muted-foreground">En attente</p><p className="text-2xl font-semibold">{summary.waiting}</p></div></div>
        <div className="seller-update-band flex flex-wrap justify-between items-center gap-3 p-4 mb-6"><div className="flex items-center gap-3"><Bell className="w-5 h-5 shrink-0" /><span><strong>{summary.changes} objets ont changé</strong> depuis votre dernière visite</span></div><Button variant="ghost" onClick={() => { setChangesOnly(!changesOnly); setStatus('tous'); setQuery(''); setDocuments(false); }}>{changesOnly ? 'Voir tous les objets' : 'Voir les nouveautés'}<ArrowRight /></Button></div>
        {scenario === 'succession' && <p className="text-sm text-muted-foreground mb-5">Exemple d’indivision : 120 références fictives illustrées à partir d’objets du catalogue, répétés pour cette démonstration. Les montants concernent l’ensemble de l’indivision, sans répartition entre héritiers.</p>}
        {documents ? <section className="border-t border-border py-6"><h2 className="mb-4">Mes règlements</h2><p>Vente de Noël · acheteurs encaissés</p><p className="mt-2">Règlement prévu <strong>vers le 12 janvier 2026</strong>.</p><p className="text-muted-foreground mt-2">Adjudications : {money(summary.gross)} bruts. Les frais et le net à verser ne sont pas renseignés dans la démonstration.</p><Button className="mt-5" onClick={() => downloadSellerStatement(lots, name, requisition, 'noel')}><Download />Télécharger le décompte provisoire (PDF)</Button></section> : <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6"><div className="relative flex-1"><Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" /><Input aria-label="Rechercher un objet" placeholder="Rechercher un objet, un lot, une référence…" value={query} onChange={e => setQuery(e.target.value)} className="pl-10 h-11" /></div><select aria-label="État des objets" className="border border-input bg-background rounded-md px-3 py-2 h-11" value={status} onChange={e => setStatus(e.target.value)}><option value="tous">Tous les états</option>{Object.entries(SELLER_STATUSES).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div>
          {(query || status !== 'tous' || changesOnly) && <div className="flex justify-between items-center mb-3"><span className="text-sm text-muted-foreground" aria-live="polite">{filtered.length} objet{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}</span><Button variant="link" onClick={showAll}>Tout afficher</Button></div>}
          {SELLER_SALES.map(sale => { const group = filtered.filter(l => l.sale === sale.id); return group.length ? <SaleGroup key={`${scenario}-${sale.id}-${query}-${status}-${changesOnly}`} sale={sale} lots={group} scenario={scenario} onDecision={setDecisionLot} onDetail={setDetailLot} onDownload={() => downloadSellerStatement(lots, name, requisition, sale.id)} /> : null; })}
          {!filtered.length && <p className="py-10 text-center text-muted-foreground">Aucun objet ne correspond à votre recherche.</p>}
        </>}
        <div className="border-t border-border mt-8 pt-6 flex flex-wrap justify-between items-center gap-3"><a className="flex items-center gap-2 text-sm font-medium underline underline-offset-4" href={`mailto:${SELLER_EMAIL}`}><Mail className="w-4 h-4" />Une question ? Écrivez-nous</a><span className="text-sm text-muted-foreground">Adresse fictive · démonstration du Marteau Digital</span></div>
      </main>
    </div>}
    <Footer />
    <Dialog open={postalOpen} onOpenChange={setPostalOpen}><DialogContent className="seller-dialog max-w-md"><DialogTitle>Votre code postal</DialogTitle><DialogDescription>Première ouverture de l’exemple {scenario === 'marchand' ? 'de Mme Marchand' : 'de l’indivision'}. Adresse de démonstration : 10 Cours Napoléon, 20000 Ajaccio.</DialogDescription><form className="space-y-4" onSubmit={e => { e.preventDefault(); if (!isDemoPostalCode(postal.replace(/\s/g, ''))) { setPostalError(true); return; } try { sessionStorage.setItem(sessionKey(scenario), 'verified'); } catch { /* Démonstration accessible sans stockage. */ } setEntered(true); setPostalOpen(false); setPostalError(false); }}><Label htmlFor="postal-code">Code postal</Label><Input id="postal-code" inputMode="numeric" autoComplete="off" maxLength={6} value={postal} onChange={e => { postalEdited.current = true; setPostal(e.target.value); }} aria-invalid={postalError} />{postalError && <p role="alert" className="text-destructive text-sm">Ce code postal ne correspond pas à celui de l’exemple.</p>}<Button type="submit" className="w-full">Ouvrir mon suivi<ArrowRight /></Button></form><p className="text-sm text-muted-foreground">Accès fictif : aucune donnée vendeur réelle n’est consultée.</p></DialogContent></Dialog>
    <Dialog open={qrOpen} onOpenChange={setQrOpen}><DialogContent className="seller-dialog max-w-md"><DialogTitle>Voir sur mon téléphone</DialogTitle><DialogDescription>Ouvrir le même exemple : {scenario === 'marchand' ? 'Mme Marchand · 6 objets' : 'Indivision · 120 lots'}.</DialogDescription><div className="seller-qr mx-auto p-4 rounded-lg"><QRCodeSVG value={mobileUrl} size={220} marginSize={2} level="M" /></div><p className="text-sm text-center text-muted-foreground">Code postal de l’exemple : 20000</p><a href={mobileUrl} className="text-sm break-all underline">{mobileUrl}</a><Button variant="outline" onClick={() => copySellerText(mobileUrl)}><Copy />Copier le lien</Button></DialogContent></Dialog>
    <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}><DialogContent className="seller-dialog max-w-md"><DialogTitle>Être prévenu quand il y a du nouveau</DialogTitle><DialogDescription>Les coordonnées sont déjà connues de l’étude.</DialogDescription><div className="flex justify-between items-center border-b border-border py-3"><Label htmlFor="notify-email" className="text-base">Par mail</Label><Switch id="notify-email" checked={email} onCheckedChange={setEmail} /></div><div className="flex justify-between items-center border-b border-border py-3"><Label htmlFor="notify-sms" className="text-base">Par SMS</Label><Switch id="notify-sms" checked={sms} onCheckedChange={setSms} /></div><p className="text-sm text-muted-foreground">Démonstration : aucun SMS ni courriel n’est envoyé. Ces préférences restent uniquement sur cette page.</p><Button onClick={() => { setNotificationSaved(true); setNotificationsOpen(false); }}><Check />Confirmer dans l’exemple</Button></DialogContent></Dialog>
    <Dialog open={!!detailLot} onOpenChange={open => { if (!open) setDetailLot(null); }}><DialogContent className="seller-dialog"><DialogTitle>{detailLot?.title}</DialogTitle><DialogDescription>Réf. {detailLot?.reference} · {detailLot?.number ? `Lot ${detailLot.number}` : 'Non programmé'}</DialogDescription>{detailLot && <><img src={detailLot.image || rolexImage} alt={detailLot.title} className="w-full h-64 object-contain bg-background" /><p>{detailLot.description}</p><span className={`seller-status ${SELLER_STATUS_CLASS[detailLot.status]}`}>{SELLER_STATUSES[detailLot.status]}</span><p>{detailLot.update}</p><p className="text-sm">Estimation : {money(detailLot.low)} – {money(detailLot.high)}</p>{detailLot.price !== null && <p>Adjudication : <strong>{money(detailLot.price)}</strong></p>}{detailLot.status === 'invendu' && <Button onClick={() => { setDetailLot(null); setDecisionLot(detailLot); }}>Mon choix<ArrowRight /></Button>}</>}</DialogContent></Dialog>
    <SellerProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} profile={profile} onSave={value => setProfiles(previous => ({ ...previous, [scenario]: value }))} />
    <SellerDecisionDialog lot={decisionLot} name={name} requisition={requisition} onClose={() => setDecisionLot(null)} />
  </div>;
}