import { useMemo } from "react";
import { DollarSign, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { BonusUitlegDialog } from "@/components/bonus/BonusUitlegDialog";
import { cn } from "@/lib/utils";
import { bonusVoortgang, periodeBonusTiers, salarisVoortgang } from "@/data/consultantDashboardData";
import { datumLabel, leesDatum, type OverzichtConsultant } from "@/data/omzetOverzichtData";

/** "€157.966", zoals in deze tegel live (zonder spatie) */
const euro = (v: number) => `€${Math.round(v).toLocaleString("nl-NL")}`;
const euroSpatie = (v: number) => `€ ${Math.round(v).toLocaleString("nl-NL")}`;

function Berekend() {
  return <p className="text-[10px] italic text-muted-foreground">(Berekend op basis van je huidige omzet)</p>;
}

function Balk({ voortgang, kleur, ticks = [] }: { voortgang: number; kleur: string; ticks?: number[] }) {
  return (
    <div className="relative my-3 h-2.5 rounded-full bg-muted/50">
      <div className={cn("h-full rounded-full transition-all duration-700", kleur)} style={{ width: `${voortgang}%` }} />
      {ticks.map((t) => (
        <span key={t} className="absolute top-0 h-full w-0.5 bg-card" style={{ left: `${t}%` }} />
      ))}
      <div
        className="absolute top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-border bg-card text-[10px] font-medium text-muted-foreground shadow transition-all duration-700"
        style={{ left: `${voortgang}%` }}
      >
        €
      </div>
    </div>
  );
}

interface VoortgangKaartProps {
  consultant: OverzichtConsultant;
  vandaag?: Date;
}

/** Doelen & Projecties: voortgang naar de volgende salarisstap (omzet) en bonusstap (marge) */
export function VoortgangKaart({ consultant, vandaag = new Date() }: VoortgangKaartProps) {
  const dagKey = datumLabel(vandaag);
  const salaris = useMemo(() => salarisVoortgang(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const bonus = useMemo(() => bonusVoortgang(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const bonusTicks = bonus.volgende
    ? periodeBonusTiers.filter((t) => t.marge < bonus.volgende!.marge).map((t) => (t.marge / bonus.volgende!.marge) * 100)
    : [];

  return (
    <Card className="flex flex-col divide-y divide-border rounded-xl md:flex-row md:divide-x md:divide-y-0">
      {/* Salaris */}
      <div className="flex-1 p-5">
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-base font-medium text-foreground">Voortgang salarisstap</h3>
        </div>
        <div>
          <span className="text-4xl font-bold text-success">{salaris.voortgang.toFixed(1)}%</span>
          <span className="ml-2 text-muted-foreground">van de weg</span>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          {salaris.volgende
            ? <>Nog {euro(salaris.nogNodig)} <span>omzet nodig voor volgende stap</span></>
            : "Hoogste salarisstap bereikt"}
        </p>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Huidig salaris</p>
            <Berekend />
            <p className="mt-1 text-base font-bold text-foreground">Beschikbaar in Hooray</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Huidige omzet (13 per.)</p>
            <p className="mt-1 text-lg font-bold text-foreground">{euro(salaris.omzet13)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Volgend salaris</p>
            <Berekend />
            <p className="mt-1 text-lg font-bold text-success">{euro((salaris.volgende ?? salaris.huidig).maandsalaris)}</p>
            <p className="text-xs text-muted-foreground">per maand</p>
          </div>
        </div>

        <Balk voortgang={salaris.voortgang} kleur="bg-gradient-to-r from-gold to-success" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>€ 0</span>
          <span>{euroSpatie((salaris.volgende ?? salaris.huidig).omzet)}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium text-foreground">Huidig jaarsalaris</p>
            <Berekend />
            <p className="mt-1 text-lg font-bold text-foreground">{euro(salaris.huidig.maandsalaris * 12)}</p>
            {salaris.volgende && (
              <p className="mt-1 text-xs text-muted-foreground">
                Bij {euroSpatie(salaris.volgende.omzet)} omzet bereik je stap {salaris.volgende.stap}
              </p>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Volgend jaarsalaris</p>
            <Berekend />
            <p className="mt-1 text-lg font-bold text-success">{euro((salaris.volgende ?? salaris.huidig).maandsalaris * 12)}</p>
          </div>
        </div>
      </div>

      {/* Bonus */}
      <div className="flex-1 p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-base font-medium text-foreground">Voortgang bonusstap</h3>
          </div>
          {/* Zelfde uitleg-popup als bij de Bonus Tabel */}
          <BonusUitlegDialog />
        </div>
        <div>
          <span className="text-4xl font-bold text-success">{bonus.voortgang.toFixed(1)}%</span>
          <span className="ml-2 text-muted-foreground">van de weg</span>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          {bonus.volgende
            ? <>Nog {euro(bonus.nogNodig)} <span>marge nodig voor volgende stap</span></>
            : "Hoogste bonusstap bereikt"}
        </p>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Huidige periodebonus</p>
            <p className="mt-1 text-lg font-bold text-foreground">{euro(bonus.huidigeBonus)}</p>
            <p className="text-xs text-muted-foreground">per periode</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Huidige periodemarge</p>
            <p className="mt-1 text-lg font-bold text-foreground">{euro(bonus.periodemarge)}</p>
            <p className="text-[10px] text-muted-foreground" data-no-translate="true">{bonus.periodeLabel}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Volgende periodebonus</p>
            <p className="mt-1 text-lg font-bold text-success">{euro((bonus.volgende ?? { bonus: bonus.huidigeBonus }).bonus)}</p>
            <p className="text-xs text-muted-foreground">per periode</p>
          </div>
        </div>

        <Balk voortgang={bonus.voortgang} kleur="bg-gradient-to-r from-gold to-primary" ticks={bonusTicks} />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>€ 0</span>
          <span>{euroSpatie(bonus.volgende?.marge ?? bonus.periodemarge)}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium text-foreground">Huidige targetbonus (jaar)</p>
            <p className="mt-1 text-lg font-bold text-foreground">{euro(bonus.huidigeTarget)}</p>
            {bonus.volgendeTarget && (
              <p className="mt-1 text-xs text-muted-foreground">
                Bij {euroSpatie(bonus.volgendeTarget.marge)} <span>jaarmarge volgende targetbonus</span>
              </p>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Volgende targetbonus (jaar)</p>
            <p className="mt-1 text-lg font-bold text-success">{euro((bonus.volgendeTarget ?? { bonus: bonus.huidigeTarget }).bonus)}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
