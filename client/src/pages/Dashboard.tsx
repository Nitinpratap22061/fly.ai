import { useDrones } from "@/hooks/use-drones";
import { useMissions } from "@/hooks/use-missions";
import { useSites } from "@/hooks/use-sites";
import { Layout } from "@/components/layout-sidebar";
import { StatusBadge } from "@/components/status-badge";
import { MapView } from "@/components/map-view";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, Activity, MapPin, Battery, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: drones, isLoading: loadingDrones } = useDrones();
  const { data: missions, isLoading: loadingMissions } = useMissions();
  const { data: sites, isLoading: loadingSites } = useSites();

  const activeDrones = drones?.filter(d => d.status === "in_mission").length || 0;
  const maintenanceDrones = drones?.filter(d => d.status === "maintenance").length || 0;
  const activeMissions = missions?.filter(m => m.status === "in_progress").length || 0;
  const completedMissions = missions?.filter(m => m.status === "completed").length || 0;

  const chartData = [
    { name: "Available", value: drones?.filter(d => d.status === "available").length || 0, color: "#10b981" },
    { name: "In Mission", value: activeDrones, color: "#3b82f6" },
    { name: "Maintenance", value: maintenanceDrones, color: "#f59e0b" },
    { name: "Offline", value: drones?.filter(d => d.status === "offline").length || 0, color: "#64748b" },
  ];

  if (loadingDrones || loadingMissions || loadingSites) {
    return <div className="flex h-screen items-center justify-center bg-background text-primary">Loading AeroOps Dashboard...</div>;
  }

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl">Command Center</h1>
            <p className="text-muted-foreground mt-1">Real-time overview of fleet operations.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/missions/new">
               <button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 active:translate-y-0 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2">
                <Activity className="w-4 h-4" />
                New Mission
              </button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Total Fleet" 
            value={drones?.length || 0} 
            icon={Plane} 
            trend="+2 this month" 
            trendColor="text-emerald-500" 
          />
          <StatCard 
            title="Active Missions" 
            value={activeMissions} 
            icon={Activity} 
            trend={`${activeMissions} currently flying`} 
            trendColor="text-blue-500" 
            active
          />
          <StatCard 
            title="Surveyed Sites" 
            value={sites?.length || 0} 
            icon={MapPin} 
            trend="100% coverage" 
            trendColor="text-muted-foreground" 
          />
          <StatCard 
            title="Avg. Battery" 
            value="84%" 
            icon={Battery} 
            trend="All systems nominal" 
            trendColor="text-emerald-500" 
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Main Map */}
          <Card className="col-span-4 bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle>Live Fleet Tracking</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px] p-0 overflow-hidden rounded-b-xl relative">
              <MapView drones={drones} sites={sites} zoom={12} />
              
              {/* Overlay Status */}
              <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-xl z-[400]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-medium text-white">System Online</span>
                </div>
                <div className="text-2xl font-bold font-mono text-white tabular-nums">
                  {activeDrones} <span className="text-sm font-sans font-normal text-muted-foreground">active drones</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fleet Status Chart */}
          <Card className="col-span-3 bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle>Fleet Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 5 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} tick={{fill: '#94a3b8', fontSize: 12}} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{fill: 'rgba(255,255,255,0.05)'}}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Missions Table */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Missions</CardTitle>
            <Link href="/missions" className="text-sm text-primary hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="relative overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4 font-medium">Mission Name</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Progress</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {missions?.slice(0, 5).map((mission) => (
                    <tr key={mission.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">{mission.name}</td>
                      <td className="px-6 py-4"><StatusBadge status={mission.status} /></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${mission.progress}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground">{mission.progress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {mission.createdAt ? new Date(mission.createdAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/missions/${mission.id}`} className="text-primary hover:text-primary/80 font-medium">Details</Link>
                      </td>
                    </tr>
                  ))}
                  {(!missions || missions.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No recent missions found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendColor, active }: any) {
  return (
    <Card className={cn("bg-card/50 backdrop-blur-sm border-border/50 shadow-lg hover:border-primary/50 transition-colors", active && "ring-1 ring-primary/50 bg-primary/5")}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between space-y-0 pb-2">
          <p className="text-sm font-medium text-muted-foreground font-display tracking-wide">{title}</p>
          <Icon className={cn("h-4 w-4 text-muted-foreground", active && "text-primary")} />
        </div>
        <div className="flex items-end justify-between">
          <div className="text-3xl font-bold font-mono text-white">{value}</div>
          {trend && <p className={cn("text-xs font-medium", trendColor)}>{trend}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
