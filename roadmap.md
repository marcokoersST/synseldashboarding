# Roadmap

- [x] Grow the TV trend band once more and shrink the forecast blocks, without scrolling.
- [x] Double the TV trend height and show same-weekday previous-week comparisons by default, without scrolling.

- [x] Add the candidate/spend trend below TV KPIs and rotate side-by-side weekly/monthly forecasts at the performance-signal carousel cadence.

- [x] Copy the source marketing dashboard in isolation and fit its TV view to the screen while preserving the signal carousel.
- [x] Pin the quality chip into each TV tile's top-right corner, shrink overview quality labels, and keep all TV content inside one screen.


- [x] Replace only Marketing Hub V2 with the unchanged dashboard from synsel-insight-hub.lovable.app.

- [x] Add a persistent NL/EN language selector beside the Synsel AI logo.
- [x] Make current and future rendered interface labels respond to the global language.
- [x] Keep all ranking Dev info content permanently in English.
- [x] Verify Dutch/English switching, persistence, ranking pages, and compact navigation.
- [x] Add persistent Ukrainian and Polish options with localized interface text and formatting.
- [x] Split contractor starters and departures into selected-period and rolling four-week columns.
- [x] Split all contractor ranking summary tiles into current, selected-period, and four-week statistics.
- [x] Shorten the TV trend band, enlarge the forecast cards, and add clear space between forecast and performance signals.
- [x] Bonus Tabel Overzicht (Concepts) met periode-, unit-, consultant- en kolomfilters
- [x] Bonus Tabel: klikbare rijen met consultant-detailscherm en Omzet W&S
- [x] Bonus Tabel: knop "Uitleg bonussen" met popup per bonussoort (overzicht, salarishuis, targetbonus, omzetbonus, rollingforecastbonus, HPC-clubs, bokalen, verzuimbonus), zijmenu + vorige/volgende + pijltjestoetsen; inhoud uit "Bonusstructuur kort uitgelegd" (4 dec 2026) in src/data/bonusUitleg.ts, blijft Nederlands
- [x] Bonus Tabel: uitleg-popup zonder scrollen vanaf 1280×720 (titel in het zijmenu, popup tot 1280 px breed, staffels gesplitst, stappen/clubs/bokalen naast elkaar); onder 1280 px breed of op mobiel mag er nog gescrold worden
- [x] Bonus Tabel: uitleg-popup legt bij de uitbetalingskalender van de omzetbonus uit waarom uitbetaling ca. twee maanden na de periode valt (facturen nog niet allemaal verwerkt, omzet kan weken later nog wijzigen)
- [x] Bonus Tabel: uitleg-popup verwerkt feedback (dec 2026) — W&S niet meer onder "Telt mee" (omzetbonus: onder "Let op"), RF-tabel met omzet over drie periodes, RF-voorwaarden als losse kaart (vakantieperiodes tellen mee voor de KPI's), HPC Million behoud met negen kandidaten, Meeste Omzetgroei incl. vervroegde overnames, tie-breakers per bokaal
- [x] Omzet dashboard - vernieuwde versie (Concepts): kopie van het Omzetdashboard met uitsplitsing per type omzet, statusfilter en twee vergelijkingspanelen
- [x] Omzet dashboard - vernieuwde versie: jaarkeuze werkt door in rijen, uitsplitsing per type en totalen; standaard het jaar van vandaag
- [x] Omzet dashboard - vernieuwde versie: klikbare consultantrijen met detailscherm (omzet per type + gestapelde staafdiagram van de afgelopen 13 periodes), standaard alleen actieve consultants, vertalingen aangevuld
- [x] Omzet dashboard - vernieuwde versie: Dev info (Engels) met databron, filters, sortering, berekeningen en bekende beperkingen
- [x] Omzet dashboard - vernieuwde versie: consultanttabellen sorteerbaar op groep 1, groep 2 en verschil (standaard verschil, hoog naar laag)
- [x] Omzet dashboard - vernieuwde versie: periodekeuze met een kolom per jaar, zodat groepen over de jaargrens heen kunnen lopen (paneel B standaard P10–P12 '25 vs P13 '25–P2 '26)
- [x] Omzet Overzicht (Concepts, /concepts/omzet-overzicht): nabouw van de twee omzettegels van analytics.synsel.nl/comparison met mockdata — facturatie per kandidaat (week / periode / aangepast) en historisch vs. geprojecteerd met best performer en "Jouw positie"; periodes = 4 ISO-weken zoals het origineel, consultant via ?consultantId=, Dev info en vertalingen
- [x] Omzet Overzicht: facturatietegel opent standaard op de huidige periode; nieuwe tegel "Omzet afgelopen 13 periodes" (grafiek/tabel per type omzet, filter op type omzet) met dezelfde kleuren, stapels en tooltip als de consultantdetail van het Omzet dashboard (gedeeld via src/components/omzet/omzetTypeKleuren.ts en OmzetStapelOnderdelen.tsx); mockdata nu met omzettype per plaatsing, W&S-fees en overnamefees
- [x] Omzet Overzicht: regel "Telt mee" met de vijf omzettypes (in hun grafiekkleur) onder Totaal gefactureerd en YTD omzet, met uitleg per type in een info-tooltip
- [x] Omzet Overzicht wordt het volledige persoonlijke consultantdashboard (nabouw van analytics.synsel.nl/comparison): kop "Welkom terug" met datum, filterbalk (jaar, week/periode/aangepast, Bekijken als), "Mijn positie binnen het Synsel sales team" (6 ranglijsten, 36 teamleden), Persoonlijke Ontwikkeldoelen, Plaatsingen & Gedetacheerden en Doelen & Projecties (salaris- en bonusstap met de stappen van live); alle tegels op dezelfde mockdata per consultant (consultantDashboardData.ts), omzettegels uit eerdere stappen blijven staan
- [x] Omzet Overzicht: label "Forecast Doelen (alleen-lezen)" rechtsboven (omzet en plaatsingen), wisselknop lijst/grafiek op Plaatsingen & Gedetacheerden (grafiek met Werkelijk, Prognose, Core Lane 24, Fast Lane 36, Best Performer en "Jouw positie") en de ⇆-knop die Belstatistieken wisselt met "Niet begonnen" (?callStatistics=false), zoals live; met mockdata
- [x] Omzet Overzicht: onder Totaal gefactureerd en YTD omzet de verdeling per type omzet (bedrag en aandeel per type, met gestapelde balk) in plaats van alleen de typenamen
- [x] Omzettypes: Margefacturatie staat altijd vóór W&S (gedeelde typevolgorde: Omzet Overzicht en Omzet dashboard - vernieuwde versie, incl. verdeling, 13-periodentegel, filters en Plaatsingen YTD)
- [x] Marge Fac vóór W&S in de hele app: Dashboard consultant (Plaatsingen YTD), Plaatsingen ranglijst (+ TV), Groeimodel (gestapelde balken), Manager LCB (teksten) en Bonus Tabel (kolommen en detail); mockdata en RCRM-statusnamen ongewijzigd
- [x] Omzet Overzicht: knop "Uitleg bonussen" (zelfde popup als de Bonus Tabel) in de tegel Voortgang bonusstap
- [x] Omzet Overzicht: kolom "Gefactureerd in geselecteerde periode" in Facturatie per kandidaat — per deal het gefactureerde bedrag in de gekozen week/periode/datums; telt op tot Totaal gefactureerd

- [ ] Bonus Tabel: knop in Financieel-tab om Prijzen handmatig toe te wijzen (wacht op opzet Financieel-tab)
