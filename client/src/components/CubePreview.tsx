import { useMemo } from "react";
import { getCubeStateFromScramble, type Face } from "@/lib/cube-solver";
import { cn } from "@/lib/utils";

interface CubePreviewProps {
  scramble: string;
  className?: string;
}

export function CubePreview({ scramble, className }: CubePreviewProps) {
  const state = useMemo(() => getCubeStateFromScramble(scramble), [scramble]);

  return (
    <div className={cn("flex flex-col items-center gap-6 p-4", className)}>
      <div className="flex flex-col items-center gap-2">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground opacity-50">Cube Layout</h3>
        <div className="grid grid-cols-4 gap-2">
          <div className="col-start-2">
            <FaceGrid face={state.U} label="U" />
          </div>
          
          <div className="col-span-4 grid grid-cols-4 gap-2">
            <FaceGrid face={state.L} label="L" />
            <FaceGrid face={state.F} label="F" />
            <FaceGrid face={state.R} label="R" />
            <FaceGrid face={state.B} label="B" />
          </div>
          
          <div className="col-start-2">
            <FaceGrid face={state.D} label="D" />
          </div>
        </div>
      </div>
    </div>
  );
}

function FaceGrid({ face, label }: { face: Face, label: string }) {
  const colors: Record<string, string> = {
    white: "#FFFFFF",
    yellow: "#FFD500",
    green: "#009E60",
    blue: "#0051BA",
    red: "#C41E3A",
    orange: "#FF5800",
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-mono font-bold opacity-30">{label}</span>
      <div 
        className="grid grid-cols-3 gap-[1px] bg-[#111111] p-[1px] rounded-[2px]"
        style={{ width: '60px', height: '60px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}
      >
        {face.map((color, i) => (
          <div 
            key={i} 
            className="w-full h-full rounded-[1.5px]"
            style={{ 
              backgroundColor: colors[color as keyof typeof colors] || "#333333",
              border: '0.5px solid rgba(0,0,0,0.15)',
              minWidth: '17px',
              minHeight: '17px'
            }}
          />
        ))}
      </div>
    </div>
  );
}
