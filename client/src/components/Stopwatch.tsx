import { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

interface StopwatchProps {
  status: 'idle' | 'inspection' | 'solving' | 'finished';
  onStart: (type: 'inspection' | 'solve') => void;
  onFinish: (timeMs: number, dnf: boolean) => void;
  className?: string;
  disabled?: boolean;
}

export function Stopwatch({ status, onStart, onFinish, className, disabled }: StopwatchProps) {
  const [time, setTime] = useState(0);
  const [inspectionTime, setInspectionTime] = useState(15);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [dnf, setDnf] = useState(false);
  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const holdStartRef = useRef<number>(0);
  const audioRefs = useRef<{
    ready: HTMLAudioElement;
    solveStart: HTMLAudioElement;
    finish: HTMLAudioElement;
    inspection: HTMLAudioElement;
  } | null>(null);

  useEffect(() => {
    audioRefs.current = {
      ready: new Audio('/sounds/ready.mp3'),
      solveStart: new Audio('/sounds/solve_start.mp3'),
      finish: new Audio('/sounds/finish.mp3'),
      inspection: new Audio('/sounds/inspection.mp3'),
    };
    // Preload
    if (audioRefs.current) {
      Object.values(audioRefs.current).forEach(audio => {
        audio.load();
        audio.volume = 0.4;
      });
    }
  }, []);

  const playSound = (name: keyof NonNullable<typeof audioRefs.current>) => {
    const audio = audioRefs.current?.[name];
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {}); // Ignore autoplay blocks
    }
  };

  // Format time helper (mm:ss.ms)
  const formatTime = (ms: number) => {
    if (ms === -1) return "DNF";
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10); // Show 2 digits
    
    if (minutes > 0) {
      return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
    }
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}`;
  };

  // Solving timer loop
  const animate = useCallback((time: number) => {
    if (startTimeRef.current !== undefined) {
      setTime(performance.now() - startTimeRef.current);
      requestRef.current = requestAnimationFrame(animate);
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isHolding) {
      interval = setInterval(() => {
        const elapsed = Date.now() - holdStartRef.current;
        const progress = Math.min((elapsed / 500) * 100, 100);
        
        // Use a functional update or closure-safe way to check previous holdProgress
        setHoldProgress(prev => {
          if (progress >= 100 && prev < 100) {
            playSound('ready');
          }
          return progress;
        });
      }, 16);
    } else {
      setHoldProgress(0);
    }
    return () => clearInterval(interval);
  }, [isHolding]);

  // Inspection countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'inspection') {
      setDnf(false);
      setInspectionTime(15);
      playSound('inspection');
      interval = setInterval(() => {
        setInspectionTime(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setDnf(true);
            onFinish(0, true); // Send DNF
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, onFinish]);

  // Solving state effect
  useEffect(() => {
    if (status === 'solving') {
      playSound('solveStart');
      startTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(animate);
    } else if (status === 'finished') {
      playSound('finish');
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    } else if (status === 'idle' || status === 'inspection') {
      setTime(0);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [status, animate]);

  // Keyboard controls
  useEffect(() => {
    if (disabled || dnf) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        
        if (status === 'solving') {
          const finalTime = performance.now() - startTimeRef.current;
          setTime(finalTime);
          onFinish(finalTime, false);
          return;
        }

        if (status === 'idle' || status === 'inspection' || status === 'finished') {
          setIsHolding(true);
          holdStartRef.current = Date.now();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!isHolding) return;
        
        setIsHolding(false);
        const elapsed = Date.now() - holdStartRef.current;
        
        if (elapsed >= 500) {
          if (status === 'idle') {
            onStart('inspection');
          } else if (status === 'inspection') {
            onStart('solve');
          }
        } else if (status === 'idle') {
          onStart('inspection');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [status, onStart, onFinish, disabled, isHolding, dnf]);

  // Visuals
  const isDanger = status === 'inspection' && inspectionTime <= 3;
  const isReady = holdProgress >= 100;
  const isSuccess = status === 'solving';
  const isFinished = status === 'finished';

  return (
    <div className={cn(
      "font-mono font-bold tabular-nums transition-colors duration-200 select-none",
      "flex flex-col items-center justify-center relative",
      isDanger ? "text-red-500 animate-pulse" : 
      isReady ? "text-green-400 drop-shadow-[0_0_15px_rgba(34,197,94,0.3)]" :
      isHolding ? "text-yellow-400" :
      isSuccess ? "text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]" :
      isFinished ? "text-primary drop-shadow-[0_0_15px_hsl(var(--primary)/0.3)]" :
      "text-muted-foreground/60",
      className
    )}>
      {isHolding && !isReady && (
        <div className="absolute inset-0 flex items-center justify-center -z-10">
          <div 
            className="w-56 h-56 rounded-full border-2 border-yellow-500/10"
            style={{
              background: `conic-gradient(rgba(234,179,8,0.2) ${holdProgress}%, transparent 0)`
            }}
          />
        </div>
      )}

      {dnf ? (
        <span className="text-[140px] leading-none tracking-tighter text-red-500">DNF</span>
      ) : status === 'inspection' ? (
        <span className="text-[140px] leading-none tracking-tighter">{inspectionTime}</span>
      ) : (
        <span className="text-[140px] leading-none tracking-tighter">
          {formatTime(time)}
        </span>
      )}
      
      <div className="text-xs font-sans font-semibold text-muted-foreground mt-6 uppercase tracking-[0.2em] opacity-40 text-center max-w-[200px] leading-relaxed">
        {dnf ? "Inspection Expired" : 
         isReady ? "Release Space" : 
         isHolding ? "Keep Holding..." : 
         status === 'idle' ? "Tap Space to Inspect" :
         status === 'inspection' ? "Hold Space 0.5s to Start" :
         status === 'solving' ? "Tap Space to Stop" :
         "Round Complete"}
      </div>
    </div>
  );
}
