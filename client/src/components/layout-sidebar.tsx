import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Plane, 
  Map as MapIcon, 
  Crosshair, 
  Settings, 
  LogOut,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Fleet Management", href: "/drones", icon: Plane },
  { name: "Mission Control", href: "/missions", icon: Crosshair },
  { name: "Sites & Maps", href: "/sites", icon: MapIcon },
  { name: "Reports", href: "/reports", icon: FileText },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-screen flex-col justify-between border-r border-border/50 bg-card/50 backdrop-blur-xl">
      <div className="px-4 py-6">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-accent shadow-lg shadow-primary/20">
            <Plane className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight text-white font-display leading-none">AeroOps</span>
            <span className="text-xs text-muted-foreground font-medium">Drone Command</span>
          </div>
        </div>
        
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-white"
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-white"
                    )}
                  />
                  {item.name}
                  {isActive && (
                    <div className="absolute right-4 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_2px_rgba(59,130,246,0.5)]" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-border/50">
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-white">
          <Settings className="h-5 w-5" />
          Settings
        </button>
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10">
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <aside className="w-64 shrink-0 hidden md:block">
        <Sidebar />
      </aside>
      <main className="flex-1 overflow-y-auto relative z-10">
        <div className="container mx-auto p-4 md:p-8 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}
