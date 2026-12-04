import { 
  LayoutDashboard, 
  LogOut,
  ChevronLeft,
  GitCompare,
  ChevronDown,
  ChevronRight,
  Briefcase,
  Shield,
  Eye,
  BarChart3,
  Monitor,
  Trophy,
  Users,
  TrendingUp,
  ListOrdered,
  ClipboardCheck,
  Mail,
  UserCheck,
  Filter,
  AlertTriangle,
  CalendarCheck,
  Gamepad2,
  MapPin,
   Rocket,
   Timer,
   HeartHandshake,
   Smile,
   LineChart,
   Megaphone,
   Building2,
    Sprout,
    Sparkles,
    ShieldCheck,
    Radar,
    Phone,
    Target
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { LanguageSelector } from "@/components/dashboard/LanguageSelector";

interface NavItem {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  active?: boolean;
  sectionLabel?: string;
  subItems?: { icon: typeof LayoutDashboard; label: string; path: string }[];
}

const navItems: NavItem[] = [
  { icon: Rocket, label: "Bouw je eigen business", path: "/bouw-je-eigen-business" },
  { 
    icon: ListOrdered, 
    label: "Ranglijsten", 
    path: "/tv/ranglijsten",
    sectionLabel: "Ready for development",
  },
  {
    icon: Trophy,
    label: "Plaatsingen ranglijst",
    path: "/plaatsingen-ranglijst",
  },
  {
    icon: Users,
    label: "Gedetacheerden ranglijst",
    path: "/gedetacheerden-ranglijst",
  },
  { 
    icon: BarChart3, 
    label: "Omzetdashboard", 
    path: "/peter-jan/omzet-dashboard",
  },
  { 
    icon: Filter, 
    label: "Vacaturetitel Funnel", 
    path: "/marketing/vacature-funnel",
  },
  {
    icon: Sprout,
    label: "Synsel Groeimodel",
    path: "/super-admin/groeimodel",
  },
  { 
    icon: LayoutDashboard, 
    label: "Dashboard consultant", 
    path: "/",
    sectionLabel: "Pending feedback beta-groep & stakeholders",
    subItems: [
      { icon: GitCompare, label: "Vergelijking", path: "/vergelijking" }
    ]
  },
  {
    icon: TrendingUp,
    label: "Sales Funnel (Week)",
    path: "/tv/sales-funnel-week",
  },
  {
    icon: BarChart3,
    label: "Consultant sub dashboards",
    path: "/consultant/geld-bonus",
    subItems: [
      { icon: BarChart3, label: "Geld & Bonus", path: "/consultant/geld-bonus" },
      { icon: BarChart3, label: "KPI Cockpit", path: "/consultant/kpi-cockpit" },
      { icon: TrendingUp, label: "Sales Funnel", path: "/consultant/sales-funnel" },
      { icon: BarChart3, label: "Volgende Actie", path: "/consultant/next-actions" },
      { icon: BarChart3, label: "Gesprekskwaliteit", path: "/consultant/gesprekskwaliteit" },
      { icon: BarChart3, label: "Activiteit vs Resultaat", path: "/consultant/activiteit-resultaat" },
      { icon: BarChart3, label: "Benchmarking", path: "/consultant/benchmarking" },
      { icon: Users, label: "Kandidaat-First", path: "/consultant/kandidaat-first" },
      { icon: BarChart3, label: "Klant & Markt", path: "/consultant/klant-markt" },
      { icon: BarChart3, label: "CRM Hygiëne", path: "/consultant/crm-hygiene" },
      { icon: BarChart3, label: "Snelheid", path: "/consultant/snelheid" },
      { icon: TrendingUp, label: "Forecasting", path: "/consultant/forecasting" },
      { icon: Users, label: "Detavast & Retentie", path: "/consultant/detavast" },
      { icon: BarChart3, label: "Skills & Training", path: "/consultant/skills" },
      { icon: Trophy, label: "Gamification", path: "/consultant/gamification" },
      { icon: BarChart3, label: "Alerts & Risico's", path: "/consultant/alerts" },
      { icon: BarChart3, label: "Match Kwaliteit", path: "/consultant/match-kwaliteit" },
      { icon: ListOrdered, label: "Route naar #1", path: "/consultant/route-naar-1" },
      { icon: BarChart3, label: "Extra Dashboards", path: "/consultant/extra" },
    ]
  },
  { 
    icon: Briefcase, 
    label: "Manager Dashboard", 
    path: "/manager-dashboard/LC-B",
  },
  {
    icon: Megaphone,
    label: "Marketing Hub",
    path: "/marketing",
  },
  {
    icon: Megaphone,
    label: "Marketing Hub V2",
    path: "/marketing-v2",
  },
  {
    icon: Megaphone,
    label: "Reengagement",
    path: "/reengagement",
  },
  {
    icon: Megaphone,
    label: "Pre-Matching Engine",
    path: "/pre-matching",
  },
  {
    icon: Megaphone,
    label: "Recruitment Intern Hub",
    path: "/recruitment-intern",
  },
  {
    icon: Sparkles,
    label: "AI KPI Dashboard",
    path: "/concepts/ai-kpi",
    sectionLabel: "Concepts",
  },
  {
    icon: ShieldCheck,
    label: "Systeem Hygiene",
    path: "/concepts/systeem-hygiene",
  },
  {
    icon: ShieldCheck,
    label: "Bonus Tabel Overzicht",
    path: "/concepts/bonus-tabel",
  },
  {
    icon: BarChart3,
    label: "Omzet dashboard - vernieuwde versie",
    path: "/concepts/omzet-dashboard-vernieuwd",
  },
  {
    icon: LineChart,
    label: "Omzet Overzicht",
    path: "/concepts/omzet-overzicht",
  },
  {
    icon: Phone,
    label: "Call Dashboarding",
    path: "/calldashboarding",
  },
  {
    icon: ClipboardCheck,
    label: "Dashboards Hendrik",
    path: "/hendrik/overzicht",
    subItems: [
      { icon: ClipboardCheck, label: "Kwaliteitsoverzicht", path: "/hendrik/overzicht" },
      { icon: Mail, label: "Mail & Voorstellen", path: "/hendrik/mail-voorstellen" },
      { icon: UserCheck, label: "DMU/CP Correctheid", path: "/hendrik/dmu-correctheid" },
      { icon: Filter, label: "Conversie Funnel", path: "/hendrik/conversie-funnel" },
      { icon: AlertTriangle, label: "Klacht & Risico", path: "/hendrik/klacht-risico" },
      { icon: CalendarCheck, label: "Opvolging & Hygiëne", path: "/hendrik/opvolging" },
      { icon: Gamepad2, label: "Gamification Levels", path: "/hendrik/gamification" },
      { icon: MapPin, label: "Actuele Uitnodigingen", path: "/hendrik/uitnodigingen" },
      { icon: Trophy, label: "AI-Coach Ranking", path: "/hendrik/ai-coach" },
      { icon: Rocket, label: "Consultant Groeiplan", path: "/hendrik/groeiplan" },
      { icon: Timer, label: "Snelheid Salesproces", path: "/hendrik/snelheid-salesproces" },
      { icon: HeartHandshake, label: "Kandidaat Relatie", path: "/hendrik/kandidaat-relatie" },
      { icon: Smile, label: "Werkgeluk", path: "/hendrik/werkgeluk" },
    ]
  },
  {
    icon: LineChart,
    label: "Dashboards Peter-Jan",
    path: "/peter-jan/sales-flow",
    subItems: [
      { icon: TrendingUp, label: "Sales Flow Dashboards", path: "/peter-jan/sales-flow" },
      { icon: Filter, label: "Acquisitie Funnel", path: "/peter-jan/acquisitie-funnel" },
    ]
  },
  {
    icon: Radar,
    label: "Dashboards Barend",
    path: "/barend/reverse-matching",
    subItems: [
      { icon: Filter, label: "Reverse Matching Analytics", path: "/barend/reverse-matching" },
      { icon: BarChart3, label: "Funnel Operations", path: "/barend/funnel-ops" },
      { icon: Target, label: "Inventory Based Recruitment", path: "/barend/inventory-based-recruitment" },
    ]
  },
  {
    icon: BarChart3,
    label: "Dashboards Marco",
    path: "/marco/productiviteit",
    subItems: [
      { icon: TrendingUp, label: "Productiviteitsdashboard", path: "/marco/productiviteit" },
    ]
  },
  {
    icon: Building2,
    label: "Corporate Recruitment",
    path: "/corporate-recruitment",
    subItems: [
      { icon: TrendingUp, label: "Inflow", path: "/corporate-recruitment/inflow" },
    ]
  },
  {
    icon: Shield,
    label: "Super Admin",
    path: "/super-admin",
    subItems: [
      { icon: BarChart3, label: "Overzicht", path: "/super-admin" },
      { icon: Eye, label: "User Emulatie", path: "/super-admin/emulate" },
      { icon: LineChart, label: "C-Level Dashboard", path: "/super-admin/c-level" },
      { icon: Radar, label: "Prognose Dashboard", path: "/super-admin/prognose-dashboard" },
    ]
  },
  {
    icon: Monitor,
    label: "TV Dashboards",
    path: "/tv/sales-funnel-period",
    subItems: [
      { icon: BarChart3, label: "Sales Funnel (Periode)", path: "/tv/sales-funnel-period" },
      { icon: Trophy, label: "Beker Dashboard", path: "/tv/beker" },
      { icon: Users, label: "Gedetacheerden", path: "/tv/gedetacheerden" },
      { icon: Monitor, label: "Heatmap", path: "/tv/heatmap" },
      { icon: LineChart, label: "Ranglijsten Grafiek", path: "/tv/ranglijsten-grafiek" },
      { icon: Monitor, label: "Acties vandaag", path: "/tv/acties-vandaag" },
      { icon: Trophy, label: "Plaatsingen ranglijst", path: "/tv/plaatsingen-ranglijst" },
    ]
  },
  {
    icon: Briefcase,
    label: "Archived",
    path: "/manager-dashboard",
    sectionLabel: "Archived",
    subItems: [
      { icon: Eye, label: "LC-A", path: "/manager-dashboard/LC-A" },
      { icon: Briefcase, label: "Overzicht manager dashboard oud", path: "/manager-dashboard" },
      { icon: Briefcase, label: "Overzicht Final", path: "/manager-dashboard/overzicht-final" },
      { icon: TrendingUp, label: "Acquisitie Conversie", path: "/manager-dashboard/acquisitie-conversie" },
    ]
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [manuallyCollapsed, setManuallyCollapsed] = useState<string[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [lcChooserOpen, setLcChooserOpen] = useState(false);
  const savedExpandedRef = useRef<{ expanded: string[]; manual: string[] }>({ expanded: [], manual: [] });

  const isOnComparisonPage = location.pathname.startsWith("/vergelijking");
  const isOnSuperAdminPage = location.pathname.startsWith("/super-admin");
  const isOnTVPage = location.pathname.startsWith("/tv/");
  const isOnConsultantPage = location.pathname.startsWith("/consultant/");
  const isOnHendrikPage = location.pathname.startsWith("/hendrik/");
  const isOnPeterJanPage = location.pathname.startsWith("/peter-jan/");
  const isOnBarendPage = location.pathname.startsWith("/barend/");
  const isOnManagerPage = location.pathname.startsWith("/manager-dashboard");
  const isOnMarketingPage = location.pathname.startsWith("/marketing");
  const isOnCorporateRecruitmentPage = location.pathname.startsWith("/corporate-recruitment");
  const isOnMarcoPage = location.pathname.startsWith("/marco/");
  
  const isOnRanglijstenPage = location.pathname.startsWith("/tv/ranglijsten");
  
  const autoExpanded = [
    ...(isOnComparisonPage ? ["/"] : []),
    ...(isOnSuperAdminPage ? ["/super-admin"] : []),
    ...(isOnRanglijstenPage ? ["/tv/ranglijsten"] : []),
    ...(isOnTVPage && !isOnRanglijstenPage ? ["/tv/sales-funnel-period"] : []),
    ...(isOnConsultantPage ? ["/consultant/geld-bonus"] : []),
    ...(isOnHendrikPage ? ["/hendrik/overzicht"] : []),
    ...(isOnPeterJanPage ? ["/peter-jan/sales-flow"] : []),
    ...(isOnBarendPage ? ["/barend/reverse-matching"] : []),
    ...(isOnMarketingPage ? ["/marketing"] : []),
    ...(isOnManagerPage ? ["/manager-dashboard"] : []),
    ...(isOnCorporateRecruitmentPage ? ["/corporate-recruitment"] : []),
    ...(isOnMarcoPage ? ["/marco/productiviteit"] : []),
  ].filter(path => !manuallyCollapsed.includes(path));

  const effectiveExpandedItems = [
    ...expandedItems,
    ...autoExpanded,
  ].filter((v, i, a) => a.indexOf(v) === i);

  const handleToggleCollapse = () => {
    if (!isCollapsed) {
      savedExpandedRef.current = { expanded: expandedItems, manual: manuallyCollapsed };
    } else {
      setExpandedItems(savedExpandedRef.current.expanded);
      setManuallyCollapsed(savedExpandedRef.current.manual);
    }
    setIsTransitioning(true);
    onToggleCollapse();
  };

  useEffect(() => {
    if (isTransitioning) {
      const timer = setTimeout(() => setIsTransitioning(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isTransitioning]);

  const handleNavClick = (item: NavItem) => {

    if (item.subItems && item.subItems.length > 0 && !isCollapsed) {
      const isExpanded = effectiveExpandedItems.includes(item.path);
      if (isExpanded) {
        setExpandedItems(prev => prev.filter(p => p !== item.path));
        setManuallyCollapsed(prev => prev.includes(item.path) ? prev : [...prev, item.path]);
      } else {
        setExpandedItems(prev => [...prev, item.path]);
        setManuallyCollapsed(prev => prev.filter(p => p !== item.path));
      }
    }
    navigate(item.path);
  };

  const chooseLC = (path: string) => {
    setLcChooserOpen(false);
    navigate(path);
  };

  const isSubItemActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  return (
    <TooltipProvider delayDuration={0}>
      <aside className={cn(
        "fixed left-0 top-0 h-screen bg-sidebar flex flex-col z-50 transition-[width] duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-52"
      )}>
        {/* Logo */}
        <div className={cn("h-14 flex items-center shrink-0", isCollapsed ? "justify-center px-2" : "px-4")}>
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
            <span className="text-sidebar-primary-foreground font-bold text-sm">S</span>
          </div>
          {!isCollapsed && (
            <>
              <span className="text-sidebar-accent-foreground font-semibold text-lg whitespace-nowrap ml-2">Synsel AI</span>
              <div className="ml-auto"><LanguageSelector /></div>
            </>
          )}
        </div>
        {isCollapsed && <div className="flex justify-center pb-2"><LanguageSelector collapsed /></div>}

        {/* Main Navigation */}
        <nav className="flex-1 px-3 py-2 overflow-y-auto overflow-x-hidden scrollbar-thin overscroll-contain">
          <div className="space-y-1">
            {navItems.map((item) => {
              const hasSubItems = item.subItems && item.subItems.length > 0;
              const isExpanded = effectiveExpandedItems.includes(item.path);
              const showSubItems = hasSubItems && isExpanded && !isCollapsed;
              
              return (
                <div key={item.label}>
                  {/* Section label */}
                  {item.sectionLabel && !isCollapsed && (
                    <div className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 truncate">
                      {item.sectionLabel}
                    </div>
                  )}
                  {item.sectionLabel && isCollapsed && (
                    <div className="mx-2 my-2 border-t border-sidebar-border" />
                  )}
                  {/* Always render Tooltip wrapper to prevent re-mounting */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleNavClick(item)}
                        className={cn(
                          "w-full flex items-center px-3 py-2.5 rounded-lg text-sm transition-all duration-300 overflow-hidden",
                          item.active 
                            ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                            : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <item.icon className="w-5 h-5 shrink-0" />
                        {!isCollapsed && (
                          <span className="flex-1 text-left min-w-0 truncate whitespace-nowrap ml-3">{item.label}</span>
                        )}
                        {!isCollapsed && hasSubItems && (
                          <span className="shrink-0">
                            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </span>
                        )}
                      </button>
                    </TooltipTrigger>
                    {isCollapsed && !isTransitioning && (
                      <TooltipContent side="right">
                        {item.label}
                      </TooltipContent>
                    )}
                  </Tooltip>
                  
                  {/* Sub Items - animated with max-height + opacity */}
                  {hasSubItems && (
                    <div
                      className={cn(
                        "ml-4 border-l border-sidebar-border pl-3 overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out",
                        showSubItems ? "max-h-[600px] opacity-100 mt-1" : "max-h-0 opacity-0 mt-0"
                      )}
                    >
                      <div className="space-y-1">
                        {item.subItems!.map((subItem) => {
                          const SubIcon = subItem.icon;
                          const subActive = isSubItemActive(subItem.path);
                          
                          return (
                            <button
                              key={subItem.path}
                              onClick={() => navigate(subItem.path)}
                              className={cn(
                                "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap overflow-hidden",
                                subActive 
                                  ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                              )}
                            >
                              <SubIcon className="w-4 h-4 shrink-0" />
                              <span className="min-w-0 truncate">{subItem.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center p-2 rounded-lg hover:bg-sidebar-accent/50 transition-colors cursor-pointer">
            <Avatar className="w-9 h-9 shrink-0">
              <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <>
                <div className="flex-1 min-w-0 whitespace-nowrap ml-3">
                  <p className="text-sm font-medium text-sidebar-accent-foreground truncate">Jouw naam</p>
                  <p className="text-xs text-sidebar-foreground truncate">Recruitment Consultant</p>
                </div>
                <LogOut className="w-4 h-4 text-sidebar-foreground shrink-0" />
              </>
            )}
          </div>
        </div>

        {/* Collapse Button */}
        <button 
          onClick={handleToggleCollapse}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 bg-sidebar-accent border border-sidebar-border rounded-full flex items-center justify-center hover:bg-sidebar-accent/80 transition-all"
        >
          <ChevronLeft className={cn("w-4 h-4 text-sidebar-foreground transition-transform duration-300", isCollapsed && "rotate-180")} />
        </button>
      </aside>

      <Dialog open={lcChooserOpen} onOpenChange={setLcChooserOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Kies een Leading Concept</DialogTitle>
            <DialogDescription>Welke variant van het Manager Dashboard wil je openen?</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 mt-2">
            <button
              onClick={() => chooseLC("/manager-dashboard/LC-A")}
              className="rounded-xl border border-border bg-card p-5 text-left transition hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <div className="text-base font-semibold text-foreground">LC-A</div>
              <p className="mt-1 text-xs text-muted-foreground">Sectie-gebaseerd overzicht — Operationeel, Performance & Omzet.</p>
            </button>
            <button
              onClick={() => chooseLC("/manager-dashboard/LC-B")}
              className="rounded-xl border border-border bg-card p-5 text-left transition hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <div className="text-base font-semibold text-foreground">LC-B</div>
              <p className="mt-1 text-xs text-muted-foreground">Tile-grid in Systeem Hygiëne-stijl met status-indicatoren.</p>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
