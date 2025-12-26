import { pgTable, text, serial, integer, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const drones = pgTable("drones", {
  id: serial("id").primaryKey(),
  serialNumber: text("serial_number").notNull().unique(),
  model: text("model").notNull(),
  status: text("status", { enum: ["available", "in_mission", "maintenance", "offline"] }).notNull().default("available"),
  batteryLevel: integer("battery_level").notNull().default(100),
  imageUrl: text("image_url"),
  currentLat: doublePrecision("current_lat"),
  currentLng: doublePrecision("current_lng"),
});

export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  centerLat: doublePrecision("center_lat").notNull(),
  centerLng: doublePrecision("center_lng").notNull(),
});

export const missions = pgTable("missions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  siteId: integer("site_id").references(() => sites.id).notNull(),
  droneId: integer("drone_id").references(() => drones.id),
  status: text("status", { enum: ["planned", "in_progress", "completed", "paused", "aborted"] }).notNull().default("planned"),
  altitude: integer("altitude").notNull().default(50), // meters
  speed: integer("speed").notNull().default(10), // m/s
  progress: integer("progress").notNull().default(0), // percentage
  waypoints: jsonb("waypoints").notNull(), // Array of {lat, lng} objects
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===

export const insertDroneSchema = createInsertSchema(drones).omit({ id: true });
export const insertSiteSchema = createInsertSchema(sites).omit({ id: true });
export const insertMissionSchema = createInsertSchema(missions).omit({ 
  id: true, 
  startTime: true, 
  endTime: true, 
  progress: true, 
  createdAt: true 
});

// === TYPES ===

export type Drone = typeof drones.$inferSelect;
export type InsertDrone = z.infer<typeof insertDroneSchema>;

export type Site = typeof sites.$inferSelect;
export type InsertSite = z.infer<typeof insertSiteSchema>;

export type Mission = typeof missions.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;

// Request types
export type CreateDroneRequest = InsertDrone;
export type UpdateDroneRequest = Partial<InsertDrone>;

export type CreateMissionRequest = InsertMission;
export type UpdateMissionRequest = Partial<InsertMission>;

export type UpdateMissionStatusRequest = {
  status: "planned" | "in_progress" | "completed" | "paused" | "aborted";
};

// Response types
export type DroneResponse = Drone;
export type SiteResponse = Site;
export type MissionResponse = Mission & {
  siteName?: string;
  droneModel?: string;
};
