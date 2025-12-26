import { useRoute } from "wouter";
import { useMission, useUpdateMissionStatus } from "@/hooks/use-missions";
import { Layout } from "@/components/layout-sidebar";
import { StatusBadge } from "@/components/status-badge";
import { MapView } from "@/components/map-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Pause, Square, AlertOctagon, RotateCw, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MissionControl() {
  const [, params] = useRoute("/missions/:id");
  const missionId = parseInt(params?.id || "0");
  const { data: mission, isLoading } = useMission(missionId);
  const { mutate: updateStatus, isPending } = useUpdateMissionStatus();

  if (isLoading) return <Layout><div className="flex h-full items-center justify-center">Loading mission data...</div></Layout>;
  if (!mission) return <Layout><div className="flex h-full items-center justify-center">Mission not found</div></Layout>;

  const handleStatusChange = (status: "planned" | "in_progress" | "completed" | "paused" | "aborted") => {
    updateStatus({ id: missionId, status });
  };

  return (
    <Layout>
      <div className="h-[calc(100vh-theme(spacing.32))] flex flex-col space-y-4">
        <header className="flex items-center justify-between border-b border-border/50 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-display font-bold">{mission.name}</h1>
              <StatusBadge status={mission.status} />
            </div>
            <p className="text-muted-foreground font-mono text-sm">ID: #{mission.id} • ALT: {mission.altitude}m • SPD: {mission.speed}m/s</p>
          </div>
          
          <div className="flex items-center gap-2">
            {mission.status === 'planned' && (
              <Button 
                onClick={() => handleStatusChange('in_progress')}
                disabled={isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
              >
                <Play className="w-4 h-4 mr-2" /> Start Mission
              </Button>
            )}
            
            {mission.status === 'in_progress' && (
              <>
                <Button 
                  onClick={() => handleStatusChange('paused')}
                  disabled={isPending}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <Pause className="w-4 h-4 mr-2" /> Pause
                </Button>
                <Button 
                  onClick={() => handleStatusChange('aborted')}
                  disabled={isPending}
                  variant="destructive"
                >
                  <AlertOctagon className="w-4 h-4 mr-2" /> Abort
                </Button>
                 <Button 
                  onClick={() => handleStatusChange('completed')}
                  disabled={isPending}
                  className="bg-primary hover:bg-primary/90"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Complete
                </Button>
              </>
            )}

            {mission.status === 'paused' && (
               <Button 
                  onClick={() => handleStatusChange('in_progress')}
                  disabled={isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Play className="w-4 h-4 mr-2" /> Resume
                </Button>
            )}

            {(mission.status === 'completed' || mission.status === 'aborted') && (
               <Button 
                  onClick={() => handleStatusChange('planned')}
                  disabled={isPending}
                  variant="outline"
                >
                  <RotateCw className="w-4 h-4 mr-2" /> Reset
                </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
          {/* Main Map Area */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border/50 relative overflow-hidden shadow-2xl">
            <MapView 
              activeMission={mission} 
              zoom={14}
              center={[51.505, -0.09]} // In real app, center on site location
            />
            
            {/* HUD Overlay */}
            <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md p-4 rounded-xl border border-white/10 text-white z-[400] w-64 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Telemetry</h3>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <div className="text-xs text-muted-foreground">Speed</div>
                   <div className="text-xl font-mono font-bold">{mission.status === 'in_progress' ? mission.speed : 0} <span className="text-xs font-sans text-muted-foreground">m/s</span></div>
                 </div>
                 <div>
                   <div className="text-xs text-muted-foreground">Altitude</div>
                   <div className="text-xl font-mono font-bold">{mission.status === 'in_progress' ? mission.altitude : 0} <span className="text-xs font-sans text-muted-foreground">m</span></div>
                 </div>
                 <div>
                   <div className="text-xs text-muted-foreground">Distance</div>
                   <div className="text-xl font-mono font-bold">1.2 <span className="text-xs font-sans text-muted-foreground">km</span></div>
                 </div>
                  <div>
                   <div className="text-xs text-muted-foreground">Signal</div>
                   <div className="text-xl font-mono font-bold text-emerald-500">98%</div>
                 </div>
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div className="space-y-6 overflow-y-auto">
            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
              <CardHeader>
                <CardTitle>Mission Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Completion</span>
                  <span className="text-xl font-bold font-mono">{mission.progress}%</span>
                </div>
                <div className="w-full bg-secondary h-3 rounded-full overflow-hidden p-0.5 mb-6">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden",
                      mission.status === 'completed' ? "bg-emerald-500" : "bg-primary"
                    )}
                    style={{ width: `${mission.progress}%` }}
                  >
                    {mission.status === 'in_progress' && (
                      <div className="absolute inset-0 bg-white/20 animate-pulse" />
                    )}
                  </div>
                </div>

                <h4 className="text-sm font-medium mb-3">Checklist</h4>
                <div className="space-y-2">
                   <ChecklistItem label="Airspace Authorization" checked={true} />
                   <ChecklistItem label="Weather Check" checked={true} />
                   <ChecklistItem label="Battery Check" checked={true} />
                   <ChecklistItem label="GPS Lock" checked={mission.status !== 'planned'} />
                   <ChecklistItem label="Return Point Set" checked={mission.status !== 'planned'} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
               <CardHeader>
                <CardTitle>Event Log</CardTitle>
              </CardHeader>
              <CardContent className="max-h-[300px] overflow-y-auto font-mono text-xs">
                 <div className="space-y-2">
                    <LogEntry time="10:00:01" type="info" message="Mission initialized" />
                    <LogEntry time="10:00:05" type="success" message="System check passed" />
                    {mission.status !== 'planned' && (
                       <LogEntry time="10:05:00" type="warning" message="Takeoff initiated" />
                    )}
                    {mission.status === 'in_progress' && (
                       <LogEntry time="10:05:30" type="info" message="Waypoint 1 reached" />
                    )}
                     {mission.status === 'completed' && (
                       <LogEntry time="10:20:00" type="success" message="Mission completed successfully" />
                    )}
                 </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function ChecklistItem({ label, checked }: { label: string, checked: boolean }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className={cn(
        "h-4 w-4 rounded-full border flex items-center justify-center transition-colors",
        checked ? "bg-emerald-500 border-emerald-500 text-white" : "border-muted-foreground/50"
      )}>
        {checked && <CheckCircle2 className="h-3 w-3" />}
      </div>
      <span className={checked ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </div>
  );
}

function LogEntry({ time, type, message }: { time: string, type: 'info' | 'warning' | 'success' | 'error', message: string }) {
  const colors = {
    info: "text-blue-400",
    warning: "text-amber-400",
    success: "text-emerald-400",
    error: "text-red-400"
  };

  return (
    <div className="flex gap-3 py-1 border-b border-white/5 last:border-0">
      <span className="text-muted-foreground opacity-50">{time}</span>
      <span className={colors[type]}>{message}</span>
    </div>
  );
}
