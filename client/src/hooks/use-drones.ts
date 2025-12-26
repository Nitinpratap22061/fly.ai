import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertDrone } from "@shared/routes";

export function useDrones() {
  return useQuery({
    queryKey: [api.drones.list.path],
    queryFn: async () => {
      const res = await fetch(api.drones.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch drones");
      return api.drones.list.responses[200].parse(await res.json());
    },
  });
}

export function useDrone(id: number) {
  return useQuery({
    queryKey: [api.drones.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.drones.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch drone");
      return api.drones.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateDrone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDrone) => {
      const res = await fetch(api.drones.create.path, {
        method: api.drones.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create drone");
      return api.drones.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.drones.list.path] });
    },
  });
}

export function useUpdateDrone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertDrone>) => {
      const url = buildUrl(api.drones.update.path, { id });
      const res = await fetch(url, {
        method: api.drones.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update drone");
      return api.drones.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.drones.list.path] });
    },
  });
}

export function useDeleteDrone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.drones.delete.path, { id });
      const res = await fetch(url, {
        method: api.drones.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete drone");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.drones.list.path] });
    },
  });
}
