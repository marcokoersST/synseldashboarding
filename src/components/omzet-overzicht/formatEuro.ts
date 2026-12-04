/** "€ 44.477" / "−€ 176.794", zoals in het originele analytics-dashboard */
export function formatEuro(waarde: number) {
  const bedrag = Math.abs(Math.round(waarde)).toLocaleString("nl-NL");
  return `${waarde < 0 ? "−" : ""}€ ${bedrag}`;
}

/** As-labels in duizenden: "€150k" */
export function formatEuroK(waarde: number) {
  return waarde === 0 ? "€0" : `€${Math.round(waarde / 1000)}k`;
}
