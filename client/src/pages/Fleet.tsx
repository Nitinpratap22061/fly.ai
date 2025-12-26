import { useDrones, useCreateDrone } from "@/hooks/use-drones";
import { Layout } from "@/components/layout-sidebar";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDroneSchema, type InsertDrone } from "@shared/schema";
import { Plane, Battery, Signal, Plus, Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

export default function Fleet() {
  const { data: drones, isLoading } = useDrones();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredDrones = drones?.filter(d => 
    d.model.toLowerCase().includes(search.toLowerCase()) || 
    d.serialNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Fleet Management</h1>
            <p className="text-muted-foreground">Manage your drone inventory and view live status.</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search drones..." 
                className="pl-9 bg-card/50 border-border/50 w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <CreateDroneDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 rounded-2xl bg-muted/20 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDrones?.map((drone) => (
              <DroneCard key={drone.id} drone={drone} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function DroneCard({ drone }: { drone: any }) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg hover:border-primary/30 transition-all group overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center border border-border">
               {/* Stock image replacement with icon */}
               <Plane className="h-6 w-6 text-foreground" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">{drone.model}</h3>
              <p className="text-xs text-muted-foreground font-mono">SN: {drone.serialNumber}</p>
            </div>
          </div>
          <StatusBadge status={drone.status} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-muted/30 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-2 mb-1 text-muted-foreground text-xs font-medium">
              <Battery className="h-3 w-3" />
              Battery
            </div>
            <div className="text-xl font-mono font-bold">{drone.batteryLevel}%</div>
            <div className="w-full bg-secondary h-1 mt-2 rounded-full overflow-hidden">
              <div 
                className={`h-full ${drone.batteryLevel > 20 ? 'bg-emerald-500' : 'bg-red-500'}`} 
                style={{ width: `${drone.batteryLevel}%` }} 
              />
            </div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-2 mb-1 text-muted-foreground text-xs font-medium">
              <Signal className="h-3 w-3" />
              Signal
            </div>
            <div className="text-xl font-mono font-bold">Strong</div>
            <div className="flex gap-0.5 mt-2">
              <div className="h-1 w-1/4 bg-emerald-500 rounded-full" />
              <div className="h-1 w-1/4 bg-emerald-500 rounded-full" />
              <div className="h-1 w-1/4 bg-emerald-500 rounded-full" />
              <div className="h-1 w-1/4 bg-emerald-500/30 rounded-full" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateDroneDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateDrone();
  
  const form = useForm<InsertDrone>({
    resolver: zodResolver(insertDroneSchema),
    defaultValues: {
      model: "",
      serialNumber: "",
      status: "available",
      batteryLevel: 100
    }
  });

  const onSubmit = (data: InsertDrone) => {
    mutate(data, {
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
          <Plus className="h-4 w-4 mr-2" /> Add Drone
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Drone</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Model Name</FormLabel>
                  <FormControl>
                    <Input placeholder="DJI Mavic 3 Enterprise" {...field} className="bg-background border-input" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="serialNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Serial Number</FormLabel>
                  <FormControl>
                    <Input placeholder="SN-12345678" {...field} className="bg-background border-input" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isPending} className="w-full bg-primary hover:bg-primary/90 mt-4">
              {isPending ? "Adding..." : "Add to Fleet"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
