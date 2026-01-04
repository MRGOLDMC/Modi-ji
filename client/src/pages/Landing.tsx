import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateRoom } from "@/hooks/use-room-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Box, ArrowRight } from "lucide-react";

export default function Landing() {
  const [_, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const createRoom = useCreateRoom();

  const handleCreate = async () => {
    if (!username.trim()) return;
    try {
      const { code } = await createRoom.mutateAsync();
      setLocation(`/room/${code}?username=${encodeURIComponent(username)}`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !roomCode.trim()) return;
    setLocation(`/room/${roomCode}?username=${encodeURIComponent(username)}`);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-background to-background p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4 ring-1 ring-primary/20">
            <Box className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
            SpeedCube.io
          </h1>
          <p className="text-muted-foreground text-lg">
            Real-time multiplayer cubing battles
          </p>
        </div>

        <Card className="glass-panel border-0">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Choose your username
              </label>
              <Input
                placeholder="e.g. SpeedSolver99"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11 bg-black/20 border-white/10 focus-visible:ring-primary/50 text-lg"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground font-medium">
                  Start Playing
                </span>
              </div>
            </div>

            <div className="grid gap-4">
              <Button 
                size="lg" 
                className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                onClick={handleCreate}
                disabled={!username.trim() || createRoom.isPending}
              >
                {createRoom.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  "Create New Room"
                )}
              </Button>

              <form onSubmit={handleJoin} className="flex gap-2">
                <Input
                  placeholder="Enter Room Code"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="h-12 bg-black/20 border-white/10 font-mono uppercase"
                />
                <Button 
                  type="submit" 
                  variant="secondary" 
                  size="lg" 
                  className="h-12 px-6"
                  disabled={!username.trim() || !roomCode.trim()}
                >
                  Join <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground/50">
          Press Spacebar to start/stop timer in game.
        </p>
      </div>
    </div>
  );
}
