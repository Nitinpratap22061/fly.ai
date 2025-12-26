import { useSites, useCreateSite } from "@/hooks/use-sites";
import { Layout } from "@/components/layout-sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSiteSchema, type InsertSite } from "@shared/schema";
import { MapPin, Plus, Search } from "lucide-react";
import { useState } from "react";
import { MapView } from "@/components/map-view";
import { z } from "zod";

export default function Sites() {
  const { data: sites, isLoading } = useSites();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredSites = sites?.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Survey Sites</h1>
            <p className="text-muted-foreground">Manage authorized flight zones and survey areas.</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search sites..." 
                className="pl-9 bg-card/50 border-border/50 w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <CreateSiteDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
           {/* Sidebar List */}
           <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl shadow-lg overflow-hidden flex flex-col">
             <div className="p-4 border-b border-white/5 bg-muted/20">
               <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Site List ({sites?.length || 0})</h3>
             </div>
             <div className="overflow-y-auto flex-1 p-2 space-y-2">
                {isLoading ? (
                  <div className="p-4 text-center text-muted-foreground">Loading sites...</div>
                ) : filteredSites?.map(site => (
                  <div key={site.id} className="p-4 rounded-xl hover:bg-white/5 cursor-pointer transition-colors border border-transparent hover:border-white/10 group">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground">{site.name}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">{site.location}</p>
                        <p className="text-xs font-mono text-muted-foreground/60 mt-2">Lat: {site.centerLat.toFixed(4)}, Lng: {site.centerLng.toFixed(4)}</p>
                      </div>
                    </div>
                  </div>
                ))}
             </div>
           </div>

           {/* Map Preview */}
           <div className="lg:col-span-2 bg-card rounded-2xl border border-border/50 overflow-hidden shadow-lg relative">
              <MapView sites={sites} zoom={11} />
              <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-md px-4 py-2 rounded-lg text-xs text-white z-[400]">
                Showing all survey locations
              </div>
           </div>
        </div>
      </div>
    </Layout>
  );
}

function CreateSiteDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const { mutate, isPending } = useCreateSite();
  
  // Custom schema to handle numeric strings
  const formSchema = insertSiteSchema.extend({
    centerLat: z.coerce.number(),
    centerLng: z.coerce.number(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      location: "",
      centerLat: 51.505,
      centerLng: -0.09,
    }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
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
          <Plus className="h-4 w-4 mr-2" /> Add Site
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Survey Site</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Site Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Downtown Construction" {...field} className="bg-background border-input" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address / Description</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Main St" {...field} className="bg-background border-input" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="centerLat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} className="bg-background border-input" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="centerLng"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} className="bg-background border-input" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" disabled={isPending} className="w-full bg-primary hover:bg-primary/90 mt-4">
              {isPending ? "Adding..." : "Add Site"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
