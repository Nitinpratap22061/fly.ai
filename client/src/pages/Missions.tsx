import { useMissions, useCreateMission } from "@/hooks/use-missions";
import { useSites } from "@/hooks/use-sites";
import { useDrones } from "@/hooks/use-drones";
import { Layout } from "@/components/layout-sidebar";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMissionSchema, type InsertMission } from "@shared/schema";
import { Plus, Calendar, Map, Navigation, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { z } from "zod";

export default function Missions() {
  const { data: missions, isLoading } = useMissions();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Missions</h1>
            <p className="text-muted-foreground">Plan and execute drone surveys.</p>
          </div>
          <CreateMissionDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {missions?.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
          {!isLoading && missions?.length === 0 && (
             <div className="col-span-2 text-center py-20 bg-card/30 rounded-2xl border border-dashed border-border/50">
               <Map className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
               <h3 className="text-xl font-medium">No missions planned</h3>
               <p className="text-muted-foreground mb-6">Create a new mission to get started.</p>
               <Button onClick={() => setIsCreateOpen(true)} variant="outline">Create Mission</Button>
             </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function MissionCard({ mission }: { mission: any }) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg group hover:border-primary/30 transition-all">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xl">{mission.name}</CardTitle>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {mission.createdAt ? new Date(mission.createdAt).toLocaleDateString() : 'Draft'}
          </div>
        </div>
        <StatusBadge status={mission.status} />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-muted/30 p-3 rounded-lg border border-white/5">
            <div className="text-xs text-muted-foreground mb-1">Altitude</div>
            <div className="font-mono font-bold">{mission.altitude}m</div>
          </div>
          <div className="bg-muted/30 p-3 rounded-lg border border-white/5">
             <div className="text-xs text-muted-foreground mb-1">Speed</div>
            <div className="font-mono font-bold">{mission.speed}m/s</div>
          </div>
           <div className="bg-muted/30 p-3 rounded-lg border border-white/5">
             <div className="text-xs text-muted-foreground mb-1">Waypoints</div>
            <div className="font-mono font-bold">{(mission.waypoints as any[]).length}</div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="text-muted-foreground">Site: </span>
            <span className="font-medium text-white">Site #{mission.siteId}</span>
          </div>
          <Link href={`/missions/${mission.id}`}>
            <Button variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
              Mission Control <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateMissionDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateMission();
  const { data: sites } = useSites();
  const { data: drones } = useDrones();
  
  // Custom schema to handle numeric strings from form
  const formSchema = insertMissionSchema.extend({
    siteId: z.coerce.number(),
    droneId: z.coerce.number().optional(),
    altitude: z.coerce.number().min(10).max(120),
    speed: z.coerce.number().min(1).max(20),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      status: "planned",
      altitude: 50,
      speed: 10,
      waypoints: [], // In real app, this would be a map drawing interface
    }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    // Mock waypoints for demo
    const mockWaypoints = [
      { lat: 51.505, lng: -0.09 },
      { lat: 51.515, lng: -0.1 },
      { lat: 51.525, lng: -0.09 },
    ];
    
    mutate({ ...data, waypoints: mockWaypoints }, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25">
          <Plus className="h-4 w-4 mr-2" /> New Mission
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Plan New Mission</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mission Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Survey Area A" {...field} className="bg-background border-input" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="siteId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Site</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger className="bg-background border-input">
                          <SelectValue placeholder="Choose site" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sites?.map(site => (
                          <SelectItem key={site.id} value={site.id.toString()}>{site.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="droneId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assign Drone</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger className="bg-background border-input">
                          <SelectValue placeholder="Auto-assign" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {drones?.filter(d => d.status === 'available').map(drone => (
                          <SelectItem key={drone.id} value={drone.id.toString()}>{drone.model} (SN: {drone.serialNumber})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="altitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Altitude (m)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="bg-background border-input" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="speed"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Speed (m/s)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} className="bg-background border-input" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="rounded-lg bg-blue-500/10 p-3 text-sm text-blue-400 border border-blue-500/20">
              <p>Note: A standard 3-point survey path will be generated automatically for this demo.</p>
            </div>

            <Button type="submit" disabled={isPending} className="w-full bg-primary hover:bg-primary/90 mt-4">
              {isPending ? "Creating..." : "Create Mission Plan"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
