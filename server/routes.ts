import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocket, WebSocketServer } from "ws";
import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { 
  WS_MESSAGES, 
  joinRoomSchema, 
  setReadySchema, 
  finishSolveSchema,
  type Room,
  type Player
} from "@shared/schema";
import { z } from "zod";

// --- Scramble Generator ---
function generateScramble(): string {
  const faces = ['U', 'D', 'L', 'R', 'F', 'B'];
  const modifiers = ['', "'", '2'];
  const length = 20;
  let scramble: string[] = [];
  let lastFace = -1;
  let secondLastFace = -1;

  for (let i = 0; i < length; i++) {
    let faceIdx;
    do {
      faceIdx = Math.floor(Math.random() * faces.length);
      // Avoid same face twice in a row, and avoid ABA face patterns (like R L R)
    } while (faceIdx === lastFace || (faceIdx === secondLastFace && (faceIdx % 2 === lastFace % 2)));

    secondLastFace = lastFace;
    lastFace = faceIdx;
    const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
    scramble.push(faces[faceIdx] + modifier);
  }
  return scramble.join(' ');
}

// --- Room State Management ---
const rooms = new Map<string, Room>();

function createRoom(): Room {
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const room: Room = {
    code,
    scramble: generateScramble(),
    status: 'waiting',
    players: [],
    lastActivity: Date.now()
  };
  rooms.set(code, room);
  return room;
}

function getRoom(code: string): Room | undefined {
  return rooms.get(code);
}

function broadcastRoom(room: Room, wss: WebSocketServer) {
  const message = JSON.stringify({
    type: WS_MESSAGES.ROOM_UPDATE,
    room
  });
  
  room.players.forEach(player => {
    for (const client of Array.from(wss.clients)) {
      if (client.readyState === WebSocket.OPEN && (client as any).playerId === player.id) {
        client.send(message);
      }
    }
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get('/api/leaderboard', async (_req, res) => {
    try {
      const topUsers = await db.select().from(users).orderBy(desc(users.aura)).limit(10);
      res.json(topUsers);
    } catch (e) {
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.post('/api/rooms', (req, res) => {
    const room = createRoom();
    res.json({ code: room.code });
  });

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    const clientId = Math.random().toString(36).substring(7);
    (ws as any).playerId = clientId;
    let currentRoomCode: string | null = null;
    let playerUsername: string | null = null;

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === WS_MESSAGES.JOIN) {
          const { username, roomCode } = joinRoomSchema.parse(message.payload);
          let room = getRoom(roomCode);
          
          if (!room) {
             ws.send(JSON.stringify({ type: WS_MESSAGES.ERROR, message: "Room not found" }));
             return;
          }

          currentRoomCode = roomCode;
          playerUsername = username;

          let [user] = await db.select().from(users).where(eq(users.username, username));
          if (!user) {
            [user] = await db.insert(users).values({ username, aura: 0 }).returning();
          }
          
          const player: Player = {
            id: clientId,
            username,
            status: 'idle',
            timeMs: null,
            aura: user.aura
          };
          
          room.players = room.players.filter(p => p.id !== clientId);
          room.players.push(player);
          room.lastActivity = Date.now();
          
          broadcastRoom(room, wss);
        }

        if (message.type === WS_MESSAGES.START_INSPECTION) {
          if (!currentRoomCode) return;
          const room = rooms.get(currentRoomCode);
          if (!room) return;
          
          const player = room.players.find(p => p.id === clientId);
          if (player) {
            player.status = 'inspection';
            player.timeMs = null;
            broadcastRoom(room, wss);
          }
        }

        if (message.type === WS_MESSAGES.START_SOLVE) {
          if (!currentRoomCode) return;
          const room = rooms.get(currentRoomCode);
          if (room) {
            const player = room.players.find(p => p.id === clientId);
            if (player) {
              player.status = 'solving';
              if (room.status !== 'solving') {
                room.status = 'solving';
              }
              broadcastRoom(room, wss);
            }
          }
        }

        if (message.type === WS_MESSAGES.FINISH_SOLVE) {
          if (!currentRoomCode || !playerUsername) return;
          const { timeMs, dnf } = message.payload; // Use dnf flag
          const room = rooms.get(currentRoomCode);
          if (room) {
            const player = room.players.find(p => p.id === clientId);
            if (player) {
              player.status = 'finished';
              player.timeMs = dnf ? -1 : timeMs; // -1 indicates DNF

              if (!dnf) {
                const auraGained = Math.max(10, Math.floor(100000 / (timeMs + 1000)));
                const [userData] = await db.select().from(users).where(eq(users.username, playerUsername));
                if (userData) {
                  await db.update(users)
                    .set({ aura: userData.aura + auraGained })
                    .where(eq(users.username, playerUsername));
                }
              }
              
              const allFinished = room.players.every(p => p.status === 'finished');
              if (allFinished) {
                setTimeout(() => {
                  const r = rooms.get(currentRoomCode!);
                  if (r) {
                    r.scramble = generateScramble();
                    r.status = 'waiting';
                    r.players.forEach(p => {
                      p.status = 'idle';
                      p.timeMs = null;
                    });
                    broadcastRoom(r, wss);
                  }
                }, 3000);
              }
              
              broadcastRoom(room, wss);
            }
          }
        }

      } catch (e) {
        console.error("WS Error", e);
      }
    });

    ws.on('close', () => {
      if (currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          room.players = room.players.filter(p => p.id !== clientId);
          if (room.players.length === 0) {
            rooms.delete(currentRoomCode);
          } else {
            broadcastRoom(room, wss);
          }
        }
      }
    });
  });

  return httpServer;
}
