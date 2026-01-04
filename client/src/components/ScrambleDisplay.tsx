import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ScrambleDisplayProps {
  scramble: string;
}

export function ScrambleDisplay({ scramble }: ScrambleDisplayProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(scramble);
    toast({
      description: "Scramble copied to clipboard",
      duration: 2000,
    });
  };

  return (
    <div className="relative group text-center max-w-4xl mx-auto my-8 w-full">
      <h2 className="text-2xl md:text-3xl font-mono font-medium leading-relaxed tracking-wider text-foreground break-words px-4">
        {scramble || "Waiting for players..."}
      </h2>
      
      {scramble && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
        >
          <Copy className="h-4 w-4 text-muted-foreground" />
        </Button>
      )}
    </div>
  );
}
