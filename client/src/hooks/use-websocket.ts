import { useEffect, useRef, useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { 
  WS_MESSAGES, 
  type Room, 
  type RoomStatus, 
  type PlayerStatus 
} from "@shared/schema";

type WebSocketState = {
  isConnected: boolean;
  room: Room | null;
  error: string | null;
};

export function useGameWebSocket(username: string, roomCode: string) {
  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    room: null,
    error: null,
  });
  
  const wsRef = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!username || !roomCode) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setState(prev => ({ ...prev, isConnected: true, error: null }));
      // Join immediately upon connection
      ws.send(JSON.stringify({
        type: WS_MESSAGES.JOIN,
        payload: { username, roomCode }
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        switch (message.type) {
          case WS_MESSAGES.ROOM_UPDATE:
            setState(prev => ({ ...prev, room: message.room }));
            break;
            
          case WS_MESSAGES.ERROR:
            toast({
              title: "Error",
              description: message.payload.message,
              variant: "destructive"
            });
            setState(prev => ({ ...prev, error: message.payload.message }));
            break;
        }
      } catch (err) {
        console.error("Failed to parse WS message", err);
      }
    };

    ws.onclose = () => {
      setState(prev => ({ ...prev, isConnected: false }));
    };

    return () => {
      ws.close();
    };
  }, [username, roomCode, toast]);

  const sendMessage = useCallback((type: keyof typeof WS_MESSAGES, payload: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  const actions = {
    startInspection: () => 
      sendMessage(WS_MESSAGES.START_INSPECTION, {}),
      
    startSolve: () => 
      sendMessage(WS_MESSAGES.START_SOLVE, {}),
      
    finishSolve: (timeMs: number, dnf: boolean = false) => 
      sendMessage(WS_MESSAGES.FINISH_SOLVE, { timeMs, dnf }),
  };

  return { ...state, actions };
}
