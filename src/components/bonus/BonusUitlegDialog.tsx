import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Crown,
  HeartPulse,
  Info,
  Landmark,
  LayoutGrid,
  Minus,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  X,
  type LucideIcon,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BOKALEN,
  BONUS_SECTIES,
  BRON,
  HOUDING_EN_GEDRAG,
  HPC_CLUBS,
  OMZETBONUS_KALENDER,
  OMZETBONUS_STAFFEL,
  OMZETBONUS_VERTRAGING,
  OMZETSOORTEN,
  OMZET_TELT_MEE,
  OPZEGGEN_REGEL,
  RF_STAPPEN,
  RF_VOORWAARDEN,
  SALARISHUIS,
  TARGETBONUS_STAFFEL,
  VAKANTIEPERIODES,
  type BonusSectie,
  type BonusSectieId,
  type TeltMee,
} from "@/data/bonusUitleg";

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const eur = (n: number) => euro.format(n);

const ICONEN: Record<BonusSectieId, LucideIcon> = {
  overzicht: LayoutGrid,
  salarishuis: Landmark,
  targetbonus: Target,
  omzetbonus: Coins,
  rollingforecast: TrendingUp,
  hpc: Crown,
  bokalen: Trophy,
  verzuim: HeartPulse,
};

// Tailwind moet de klassen letterlijk zien, dus geen opgebouwde strings
const FEITEN_KOLOMMEN: Record<number, string> = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

/** Info-knop met popup die per bonus de spelregels uitlegt. De tekst blijft Nederlands (bron is een Nederlands beleidsdocument). */
export function BonusUitlegDialog() {
  const [actief, setActief] = useState<BonusSectieId>("overzicht");
  const scrollRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const idx = BONUS_SECTIES.findIndex((s) => s.id === actief);
  const vorige = BONUS_SECTIES[idx - 1];
  const volgende = BONUS_SECTIES[idx + 1];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    // Houd de actieve knop in het menu in beeld (op mobiel is het menu een horizontale strook)
    const knop = menuRef.current?.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    knop?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (knop && menuRef.current?.contains(document.activeElement)) knop.focus();
  }, [actief]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight" && volgende) setActief(volgende.id);
    if (e.key === "ArrowLeft" && vorige) setActief(vorige.id);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-1.5">
          <Info className="h-4 w-4" />
          Uitleg bonussen
        </Button>
      </DialogTrigger>
      <DialogContent
        data-no-translate="true"
        onKeyDown={onKeyDown}
        className="flex h-[min(96vh,760px)] max-w-[min(1280px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden p-0"
      >
        <Tabs
          value={actief}
          onValueChange={(v) => setActief(v as BonusSectieId)}
          orientation="vertical"
          className="flex min-h-0 flex-1 flex-col sm:flex-row"
        >
          {/* Zijmenu met de titel erboven, zodat de inhoud de volle hoogte krijgt */}
          <div className="flex min-h-0 shrink-0 flex-col border-b border-border bg-muted/40 sm:w-60 sm:border-b-0 sm:border-r">
            <DialogHeader className="space-y-1 px-4 pb-1 pr-12 pt-4 text-left sm:pr-4">
              <DialogTitle className="flex items-start gap-2 text-base leading-snug">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Bonusstructuur kort uitgelegd
              </DialogTitle>
              <DialogDescription className="text-[11px] leading-snug">{BRON}</DialogDescription>
            </DialogHeader>
            <TabsList
              ref={menuRef}
              className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-2 sm:min-h-0 sm:flex-1 sm:flex-col sm:items-stretch sm:overflow-y-auto sm:overflow-x-hidden"
            >
              {BONUS_SECTIES.map((s) => {
                const Icoon = ICONEN[s.id];
                return (
                  <TabsTrigger
                    key={s.id}
                    value={s.id}
                    className="group shrink-0 justify-start gap-2.5 rounded-md px-2.5 py-2 text-left hover:bg-background/70 hover:text-foreground sm:whitespace-normal"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary group-data-[state=active]:border-primary group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground">
                      <Icoon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-tight">{s.titel}</span>
                      <span className="hidden text-[11px] font-normal leading-snug text-muted-foreground sm:block">{s.kort}</span>
                    </span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-3 sm:px-6">
              {BONUS_SECTIES.map((s) => (
                <TabsContent key={s.id} value={s.id} className="mt-0 space-y-3.5 focus-visible:ring-0 focus-visible:ring-offset-0">
                  <SectieKop sectie={s} />
                  <SectieInhoud id={s.id} onKies={setActief} />
                </TabsContent>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/30 px-3 py-1.5">
              <Button variant="ghost" size="sm" className="h-8 gap-1" disabled={!vorige} onClick={() => vorige && setActief(vorige.id)}>
                <ChevronLeft className="h-4 w-4" />
                <span className="max-w-[9rem] truncate">{vorige ? vorige.titel : "Vorige"}</span>
              </Button>
              <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                {idx + 1} / {BONUS_SECTIES.length}
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <span className="mx-1">·</span>
                  <Toets><ArrowLeft className="h-3 w-3" /></Toets>
                  <Toets><ArrowRight className="h-3 w-3" /></Toets>
                  om te bladeren
                </span>
              </span>
              <Button variant="ghost" size="sm" className="h-8 gap-1" disabled={!volgende} onClick={() => volgende && setActief(volgende.id)}>
                <span className="max-w-[9rem] truncate">{volgende ? volgende.titel : "Volgende"}</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function SectieKop({ sectie }: { sectie: BonusSectie }) {
  const Icoon = ICONEN[sectie.id];
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pr-8">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icoon className="h-5 w-5" />
        </span>
        <h3 className="text-lg font-semibold leading-tight text-foreground">{sectie.titel}</h3>
        {sectie.kolommen.map((k) => (
          <Badge key={k} variant="secondary" className="font-normal">In tabel: {k}</Badge>
        ))}
        {sectie.kolomNotitie && <Badge variant="outline" className="font-normal text-muted-foreground">{sectie.kolomNotitie}</Badge>}
      </div>
      <p className="text-sm leading-relaxed text-foreground/90">{sectie.samenvatting}</p>
      {sectie.feiten.length > 0 && (
        <div className={cn("grid gap-2", FEITEN_KOLOMMEN[sectie.feiten.length])}>
          {sectie.feiten.map((f) => (
            <div key={f.label} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
              <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{f.label}</div>
              <div className="mt-0.5 text-sm font-medium leading-snug text-foreground">{f.waarde}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SectieInhoud({ id, onKies }: { id: BonusSectieId; onKies: (id: BonusSectieId) => void }) {
  switch (id) {
    case "overzicht":
      return <Overzicht onKies={onKies} />;
    case "salarishuis":
      return (
        <Blok titel="Salarisstappen">
          <Tabel
            kop={["Type business", "Omzet over de laatste dertien periodes", "Bruto maandloon"]}
            rechts={[2]}
            rijen={SALARISHUIS.map((r) => [
              <span key="t" className="font-medium">{r.type}</span>,
              r.omzetVanaf === null ? "Minder dan " + eur(500_000) : eur(r.omzetVanaf),
              Array.isArray(r.loon) ? `${eur(r.loon[0])} – ${eur(r.loon[1])}` : eur(r.loon),
            ])}
          />
        </Blok>
      );
    case "targetbonus":
      return (
        <Blok titel="Staffel">
          <GesplitsteStaffel kop={["Omzet per dienstjaar", "Targetbonus per dienstjaar"]} rijen={TARGETBONUS_STAFFEL} />
        </Blok>
      );
    case "omzetbonus":
      return <Omzetbonus />;
    case "rollingforecast":
      return <Rollingforecast />;
    case "hpc":
      return <Hpc />;
    case "bokalen":
      return <Bokalen />;
    case "verzuim":
      return null;
  }
}

function Overzicht({ onKies }: { onKies: (id: BonusSectieId) => void }) {
  return (
    <>
      <Blok titel="Kies een bonus voor de uitleg">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {BONUS_SECTIES.filter((s) => s.id !== "overzicht").map((s) => {
            const Icoon = ICONEN[s.id];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onKies(s.id)}
                className="group flex items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icoon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-tight text-foreground">{s.titel}</span>
                  <span className="block text-[11px] leading-snug text-muted-foreground">{s.kort}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </button>
            );
          })}
        </div>
      </Blok>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Blok titel="Welke omzet telt mee?">
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th className="px-3 py-1.5 text-left text-[11px] font-semibold text-muted-foreground">Bonus</th>
                  {OMZETSOORTEN.map((o) => (
                    <th key={o} className="px-2 py-1.5 text-center text-[11px] font-semibold text-muted-foreground">{o}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {OMZET_TELT_MEE.map((r) => (
                  <tr key={r.bonus} className="border-t border-border">
                    <td className="px-3 py-1">
                      <button type="button" onClick={() => onKies(r.sectie)} className="text-left font-medium text-foreground underline-offset-2 hover:text-primary hover:underline">
                        {r.bonus}
                      </button>
                    </td>
                    {r.telt.map((t, i) => (
                      <td key={i} className="px-2 py-1 text-center"><TeltMeeIcoon telt={t} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><TeltMeeIcoon telt="ja" /> telt mee</span>
            <span className="inline-flex items-center gap-1"><TeltMeeIcoon telt="vervroegd" /> alleen vervroegde overnames</span>
            <span className="inline-flex items-center gap-1"><TeltMeeIcoon telt="nee" /> telt niet mee</span>
            <span className="inline-flex items-center gap-1"><TeltMeeIcoon telt="onbekend" /> niet genoemd</span>
          </p>
        </Blok>

        <div className="space-y-4">
          <Blok titel="Een jaar: dertien periodes van vier weken">
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 13 }, (_, i) => i + 1).map((p) => {
                const vakantie = VAKANTIEPERIODES.includes(p);
                return (
                  <span
                    key={p}
                    className={cn(
                      "flex h-7 w-10 items-center justify-center rounded-md border text-xs font-semibold tabular-nums",
                      vakantie ? "border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200" : "border-border bg-background text-foreground",
                    )}
                  >
                    P{p}
                  </span>
                );
              })}
            </div>
            <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
              <span className="mt-0.5 inline-block h-3 w-3 shrink-0 rounded-sm border border-amber-300 bg-amber-100 dark:border-amber-700 dark:bg-amber-950" />
              Vakantieperiode (P1, P8, P9 en P13). Wat dit per bonus betekent, staat bij de bonus zelf.
            </p>
          </Blok>
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{OPZEGGEN_REGEL}</span>
          </div>
        </div>
      </div>
    </>
  );
}

function TeltMeeIcoon({ telt }: { telt: TeltMee }) {
  if (telt === "ja") return <Check aria-label="Telt mee" className="inline h-4 w-4 text-success" />;
  if (telt === "nee") return <X aria-label="Telt niet mee" className="inline h-4 w-4 text-destructive" />;
  if (telt === "vervroegd")
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-success" aria-label="Alleen vervroegde overnames">
        <Check className="h-4 w-4" />
        <span className="text-muted-foreground">vervroegd</span>
      </span>
    );
  return <Minus aria-label="Niet genoemd" className="inline h-4 w-4 text-muted-foreground" />;
}

function Omzetbonus() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Blok titel="Staffel" uitleg="Omzet in de referentieperiode en de omzetbonus die daarbij hoort.">
        <GesplitsteStaffel kop={["Omzet", "Omzetbonus"]} rijen={OMZETBONUS_STAFFEL} />
      </Blok>
      <Blok titel="Uitbetalingskalender" uitleg="Per uitbetalingsmaand de referentieperiode.">
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-3">
          {OMZETBONUS_KALENDER.map(([maand, p]) => (
            <div key={maand} className="rounded-md border border-border px-2.5 py-1">
              <div className="text-[11px] text-muted-foreground">{maand}</div>
              <div className="text-sm font-semibold tabular-nums text-foreground">P{p}</div>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-2 rounded-md border border-primary/30 bg-primary/5 p-2.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <div className="text-xs font-semibold text-foreground">{OMZETBONUS_VERTRAGING.titel}</div>
            <p className="mt-0.5 text-xs leading-relaxed text-foreground/90">{OMZETBONUS_VERTRAGING.tekst}</p>
          </div>
        </div>
      </Blok>
    </div>
  );
}

function Rollingforecast() {
  return (
    <>
      <Blok titel="RF-stappen en bonusladder" uitleg="Haal je een RF-stap? Dan krijg je €500 bruto per maand extra. Elke stap hoger betekent opnieuw €500 bruto per maand extra.">
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <tbody>
              <tr className="bg-muted/60">
                <th className="whitespace-nowrap px-3 py-1.5 text-left text-xs font-semibold text-muted-foreground">RF-jaarniveau</th>
                {RF_STAPPEN.map(([jaar]) => (
                  <td key={jaar} className="whitespace-nowrap px-3 py-1.5 text-right font-semibold tabular-nums text-foreground">{eur(jaar)}</td>
                ))}
              </tr>
              <tr className="border-t border-border">
                <th className="whitespace-nowrap px-3 py-1.5 text-left text-xs font-semibold text-muted-foreground">Benodigde omzet over drie meetellende periodes</th>
                {RF_STAPPEN.map(([jaar, periode]) => (
                  <td key={jaar} className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums text-foreground">{eur(periode * 3)}</td>
                ))}
              </tr>
              <tr className="border-t border-border">
                <th className="whitespace-nowrap px-3 py-1.5 text-left text-xs font-semibold text-muted-foreground">Benodigde gemiddelde periodeomzet</th>
                {RF_STAPPEN.map(([jaar, periode]) => (
                  <td key={jaar} className="whitespace-nowrap px-3 py-1.5 text-right tabular-nums text-foreground">{eur(periode)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Blok>
      <div className="grid gap-2 md:grid-cols-2">
        <ol className="space-y-2">
          <Stap nr={1} titel="Lock-in (minimaal drie maanden)">
            <Lijst items={["Haal je een stap? Dan houd je de bonus minimaal drie maanden, zolang je aan de voorwaarden om de bonus te houden voldoet."]} />
          </Stap>
          <Stap nr={2} titel="Na drie maanden: behoud of terugval">
            <Lijst
              items={[
                "We blijven telkens kijken naar je laatste drie meetellende periodes.",
                "Zakt je gemiddelde periodeomzet onder je RF-stap? Dan val je terug: €500 per maand minder.",
                "Onder de laagste stap? Dan stopt de bonus.",
              ]}
            />
          </Stap>
        </ol>
        {/* Los van de lock-in: de KPI-voorwaarden, waarbij vakantieperiodes wel meetellen */}
        <section className="rounded-lg border border-primary/40 bg-primary/5 p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
            <h4 className="text-sm font-semibold leading-tight text-foreground">Voorwaarden om de bonus te houden</h4>
          </div>
          <div className="mt-2">
            <Lijst items={RF_VOORWAARDEN.kpis} />
            <p className="mt-1.5 text-sm font-semibold text-destructive">{RF_VOORWAARDEN.stop}</p>
          </div>
          <p className="mt-2 rounded-md bg-background/70 p-2.5 text-xs leading-relaxed text-foreground/90">{RF_VOORWAARDEN.toelichting.join(" ")}</p>
        </section>
      </div>
    </>
  );
}

function Hpc() {
  return (
    <>
      <Blok titel="De clubs">
        <div className="grid gap-2 md:grid-cols-3">
          {HPC_CLUBS.map((c) => (
            <div key={c.club} className="flex flex-col rounded-lg border border-border p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">{c.club}</span>
                <span className="whitespace-nowrap text-lg font-bold tabular-nums text-primary">
                  {eur(c.bonusPerMaand)}
                  <span className="ml-1 text-[11px] font-normal text-muted-foreground">p/m</span>
                </span>
              </div>
              <KleinKopje>Toegang</KleinKopje>
              <p className="text-xs leading-relaxed text-foreground/90">{c.toegang}</p>
              <KleinKopje>Behoud</KleinKopje>
              <p className="text-xs leading-relaxed text-foreground/90">{c.behoud}</p>
              {c.geleKaarten && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><GeleKaart /> 1 kaart</span>
                  <span className="inline-flex items-center gap-1"><GeleKaart /><GeleKaart /> 2 kaarten: stop</span>
                  <span>In de tabel staan ze vóór het HPC/FG-bedrag.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Blok>
      <Regel titel="Houding en gedrag">{HOUDING_EN_GEDRAG}</Regel>
    </>
  );
}

function Bokalen() {
  return (
    <Blok titel="De vier bokalen" uitleg="Bij een gelijke stand beslissen de tie-breakers, in deze volgorde.">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {BOKALEN.map((b) => (
          <div key={b.naam} className="flex flex-col rounded-lg border border-border p-3">
            <div className="flex items-start justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold leading-tight text-foreground">
                <Trophy className="h-4 w-4 shrink-0 text-amber-500" />
                {b.naam}
              </span>
              <Badge className="tabular-nums">{eur(b.prijs)}</Badge>
            </div>
            <p className="mt-2 flex-1 text-sm text-foreground/90">{b.waarop}</p>
            <dl className="mt-2 space-y-1 text-xs">
              <div className="flex justify-between gap-2 rounded-md bg-muted/40 px-2 py-1">
                <dt className="text-muted-foreground">Ondergrens</dt>
                <dd className="text-right font-medium text-foreground">{b.ondergrens}</dd>
              </div>
              <div className="flex justify-between gap-2 rounded-md bg-muted/40 px-2 py-1">
                <dt className="text-muted-foreground">Periodes</dt>
                <dd className="text-right font-medium text-foreground">{b.periodes}</dd>
              </div>
            </dl>
            <KleinKopje>Tie-breakers</KleinKopje>
            <ol className="mt-0.5 list-decimal space-y-0.5 pl-4 text-xs text-foreground/90 marker:text-muted-foreground">
              {b.tieBreakers.map((t) => <li key={t}>{t}</li>)}
            </ol>
          </div>
        ))}
      </div>
    </Blok>
  );
}

function Blok({ titel, uitleg, children }: { titel: string; uitleg?: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <div>
        <h4 className="text-sm font-semibold text-foreground">{titel}</h4>
        {uitleg && <p className="text-[11px] text-muted-foreground">{uitleg}</p>}
      </div>
      {children}
    </section>
  );
}

/** Staffel in twee tabellen naast elkaar, zodat hij half zo hoog wordt */
function GesplitsteStaffel({ kop, rijen }: { kop: string[]; rijen: [number, number][] }) {
  const helft = Math.ceil(rijen.length / 2);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {[rijen.slice(0, helft), rijen.slice(helft)].map((deel, i) => (
        <Tabel key={i} kop={kop} rechts={[1]} rijen={deel.map(([o, b]) => [eur(o), eur(b)])} />
      ))}
    </div>
  );
}

function Tabel({ kop, rijen, rechts = [] }: { kop: string[]; rijen: ReactNode[][]; rechts?: number[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/60">
          <tr>
            {kop.map((k, i) => (
              <th key={k} className={cn("px-3 py-1.5 text-xs font-semibold text-muted-foreground", rechts.includes(i) ? "text-right" : "text-left")}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rijen.map((rij, ri) => (
            <tr key={ri} className="border-t border-border">
              {rij.map((cel, ci) => (
                <td key={ci} className={cn("px-3 py-1 tabular-nums text-foreground", rechts.includes(ci) && "text-right")}>{cel}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Stap({ nr, titel, children }: { nr: number; titel: string; children: ReactNode }) {
  return (
    <li className="rounded-lg border border-border p-3">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{nr}</span>
        <span className="text-sm font-semibold leading-tight text-foreground">{titel}</span>
      </div>
      <div className="mt-2">{children}</div>
    </li>
  );
}

function Lijst({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90 marker:text-muted-foreground">
      {items.map((i) => <li key={i}>{i}</li>)}
    </ul>
  );
}

function Regel({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border px-3 py-2.5">
      <div className="text-sm font-semibold text-foreground">{titel}</div>
      <div className="mt-0.5 text-sm leading-relaxed text-foreground/90">{children}</div>
    </div>
  );
}

function KleinKopje({ children }: { children: ReactNode }) {
  return <div className="mt-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{children}</div>;
}

function Toets({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-background px-1 text-foreground shadow-sm">{children}</kbd>;
}

function GeleKaart() {
  return <span aria-hidden className="inline-block h-4 w-3 rotate-6 rounded-[2px] border border-amber-500 bg-yellow-400 shadow-sm" />;
}
