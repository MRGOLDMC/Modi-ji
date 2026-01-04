import { useQuery } from "@tanstack/react-query";
import { type User } from "@shared/schema";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Trophy, Zap } from "lucide-react";

export function Leaderboard() {
  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/leaderboard"],
    refetchInterval: 5000,
  });

  if (isLoading) return <div className="p-4 text-center text-muted-foreground">Loading ranks...</div>;

  return (
    <Card className="border-none bg-transparent">
      <CardHeader className="px-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Global Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="px-2">
        <div className="space-y-1">
          {users?.map((user, i) => (
            <div 
              key={user.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-sm font-bold text-muted-foreground">#{i + 1}</span>
                <span className="font-medium">{user.username}</span>
              </div>
              <div className="flex items-center gap-1 text-primary font-bold">
                <Zap className="w-3 h-3 fill-current" />
                {user.aura}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
