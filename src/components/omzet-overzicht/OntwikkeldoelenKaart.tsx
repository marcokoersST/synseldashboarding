import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ontwikkeldoelen } from "@/data/consultantDashboardData";
import type { OverzichtConsultant } from "@/data/omzetOverzichtData";

/** Persoonlijke Ontwikkeldoelen: de doelen die de consultant met zijn manager heeft afgesproken (alleen lezen) */
export function OntwikkeldoelenKaart({ consultant }: { consultant: OverzichtConsultant }) {
  const doelen = ontwikkeldoelen(consultant);
  return (
    <Card className="h-full rounded-xl">
      <CardContent className="flex h-full flex-col p-5">
        <h2 className="mb-4 text-sm font-medium text-foreground">Persoonlijke Ontwikkeldoelen</h2>
        {doelen.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-10 text-sm text-muted-foreground">Nog geen doelen.</div>
        ) : (
          <ul className="space-y-2.5">
            {doelen.map((d) => (
              <li key={d.tekst} className="flex items-start gap-2.5 text-sm">
                {d.behaald
                  ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
                <span className={cn(d.behaald ? "text-muted-foreground line-through" : "text-foreground")}>{d.tekst}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
