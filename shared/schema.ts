import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We won't strictly use a DB for room state (it's ephemeral), but we define schemas for consistency
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  aura: integer("aura").notNull().default(0),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  aura: true,
});

export type User = typeof users.$inferSelect;

// === APPLICATION TYPES ===

export type RoomStatus = 'waiting' | 'inspection' | 'solving' | 'finished';
export type PlayerStatus = 'idle' | 'inspection' | 'solving' | 'finished';

export interface Player {
  id: string; // socket id or uuid
  username: string;
  status: PlayerStatus;
  timeMs: number | null; // null if not finished
  aura: number;
}

export interface Room {
  code: string;
  scramble: string;
  status: RoomStatus;
  players: Player[];
  lastActivity: number; // For cleanup
}

// === WEBSOCKET TYPES ===

export const WS_MESSAGES = {
  // Client -> Server
  JOIN: 'JOIN',           // { username, roomCode }
  START_INSPECTION: 'START_INSPECTION', // { }
  START_SOLVE: 'START_SOLVE', // {} (After inspection)
  FINISH_SOLVE: 'FINISH_SOLVE', // { timeMs, dnf: boolean }
  
  // Server -> Client
  ROOM_UPDATE: 'ROOM_UPDATE', // { room: Room }
  ERROR: 'ERROR' // { message }
} as const;

export const joinRoomSchema = z.object({
  username: z.string().min(1).max(20),
  roomCode: z.string().min(1),
});

export const setReadySchema = z.object({
  isReady: z.boolean(),
});

export const finishSolveSchema = z.object({
  timeMs: z.number().min(0),
});
