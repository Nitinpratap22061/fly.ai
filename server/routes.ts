import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // --- Drones ---
  app.get(api.drones.list.path, async (req, res) => {
    const drones = await storage.getDrones();
    res.json(drones);
  });

  app.get(api.drones.get.path, async (req, res) => {
    const drone = await storage.getDrone(Number(req.params.id));
    if (!drone) return res.status(404).json({ message: "Drone not found" });
    res.json(drone);
  });

  app.post(api.drones.create.path, async (req, res) => {
    try {
      const input = api.drones.create.input.parse(req.body);
      const drone = await storage.createDrone(input);
      res.status(201).json(drone);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.drones.update.path, async (req, res) => {
     const input = api.drones.update.input.parse(req.body);
     const drone = await storage.updateDrone(Number(req.params.id), input);
     res.json(drone);
  });

  app.delete(api.drones.delete.path, async (req, res) => {
    await storage.deleteDrone(Number(req.params.id));
    res.status(204).send();
  });

  // --- Sites ---
  app.get(api.sites.list.path, async (req, res) => {
    const sites = await storage.getSites();
    res.json(sites);
  });

  app.get(api.sites.get.path, async (req, res) => {
    const site = await storage.getSite(Number(req.params.id));
    if (!site) return res.status(404).json({ message: "Site not found" });
    res.json(site);
  });

  app.post(api.sites.create.path, async (req, res) => {
      try {
        const input = api.sites.create.input.parse(req.body);
        const site = await storage.createSite(input);
        res.status(201).json(site);
      } catch (err) {
        if (err instanceof z.ZodError) {
          return res.status(400).json({ message: err.errors[0].message });
        }
        throw err;
      }
  });

  // --- Missions ---
  app.get(api.missions.list.path, async (req, res) => {
    const missions = await storage.getMissions();
    res.json(missions);
  });

  app.get(api.missions.get.path, async (req, res) => {
    const mission = await storage.getMission(Number(req.params.id));
    if (!mission) return res.status(404).json({ message: "Mission not found" });
    res.json(mission);
  });

  app.post(api.missions.create.path, async (req, res) => {
    try {
      const input = api.missions.create.input.parse(req.body);
      const mission = await storage.createMission(input);
      res.status(201).json(mission);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.missions.updateStatus.path, async (req, res) => {
    const { status } = api.missions.updateStatus.input.parse(req.body);
    const mission = await storage.updateMissionStatus(Number(req.params.id), status);
    
    // If mission is completed or aborted, free up the drone
    if ((status === 'completed' || status === 'aborted') && mission.droneId) {
        await storage.updateDrone(mission.droneId, { status: 'available' });
    } else if (status === 'in_progress' && mission.droneId) {
        await storage.updateDrone(mission.droneId, { status: 'in_mission' });
    }

    res.json(mission);
  });

  // --- Simulation Logic (Mocking real-time updates) ---
  // In a real app, this would be a separate worker or cron job
  // Here we just randomly update active missions when queried or periodically
  setInterval(async () => {
    const missions = await storage.getMissions();
    const activeMissions = missions.filter(m => m.status === 'in_progress');
    
    for (const mission of activeMissions) {
        if (mission.progress < 100) {
            const newProgress = Math.min(100, mission.progress + 5);
            await storage.updateMissionProgress(mission.id, newProgress);
            
            // If completed, update status
            if (newProgress === 100) {
                await storage.updateMissionStatus(mission.id, 'completed');
                if (mission.droneId) {
                    await storage.updateDrone(mission.droneId, { status: 'available' });
                }
            }
            
            // Simulate battery drain
            if (mission.droneId) {
                const drone = await storage.getDrone(mission.droneId);
                if (drone && drone.batteryLevel > 0) {
                    await storage.updateDrone(drone.id, { 
                        batteryLevel: Math.max(0, drone.batteryLevel - 2)
                    });
                }
            }
        }
    }
  }, 5000); // Run every 5 seconds

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
    const existingDrones = await storage.getDrones();
    if (existingDrones.length === 0) {
        await storage.createDrone({ serialNumber: "DJI-M300-001", model: "Matrice 300 RTK", status: "available", batteryLevel: 100, currentLat: 37.7749, currentLng: -122.4194 });
        await storage.createDrone({ serialNumber: "DJI-MAVIC-002", model: "Mavic 3 Enterprise", status: "available", batteryLevel: 85, currentLat: 37.7749, currentLng: -122.4194 });
        await storage.createDrone({ serialNumber: "WINGTRA-003", model: "WingtraOne Gen II", status: "maintenance", batteryLevel: 45, currentLat: 37.7749, currentLng: -122.4194 });
    }

    const existingSites = await storage.getSites();
    if (existingSites.length === 0) {
        await storage.createSite({ name: "Construction Site A", location: "San Francisco, CA", centerLat: 37.7749, centerLng: -122.4194 });
        await storage.createSite({ name: "Solar Farm B", location: "Nevada Desert", centerLat: 36.1699, centerLng: -115.1398 });
    }
}
