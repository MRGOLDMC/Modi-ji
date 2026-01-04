import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal, Frown } from "lucide-react";
import { useEffect, useRef } from "react";

interface ResultCelebrationProps {
  placement: number;
  totalPlayers: number;
  onComplete: () => void;
}

export function ResultCelebration({ placement, totalPlayers, onComplete }: ResultCelebrationProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Determine if we should show a celebration based on player count and placement
  const shouldCelebrate = () => {
    if (totalPlayers >= 7) return placement <= 3;
    if (totalPlayers >= 5) return placement <= 2;
    return placement === 1;
  };

  const isCelebrating = shouldCelebrate();

  useEffect(() => {
    let soundPath = "/sounds/sad_placement.mp3";
    if (isCelebrating) {
      if (placement === 1) soundPath = "/sounds/victory_1st.mp3";
      else soundPath = "/sounds/placement_2nd_3rd.mp3";
    }

    audioRef.current = new Audio(soundPath);
    audioRef.current.volume = 0.5;
    audioRef.current.play().catch(() => {});

    const timer = setTimeout(onComplete, 4000);
    return () => {
      clearTimeout(timer);
      audioRef.current?.pause();
    };
  }, [placement, onComplete, isCelebrating]);

  const getPlacementText = () => {
    if (placement === 1) return "1st Place!";
    if (placement === 2) return "2nd Place!";
    if (placement === 3) return "3rd Place!";
    return `${placement}th Place`;
  };

  const getIcon = () => {
    if (placement === 1) return <Trophy className="w-24 h-24 text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]" />;
    if (placement === 2) return <Medal className="w-24 h-24 text-slate-300 drop-shadow-[0_0_20px_rgba(203,213,225,0.5)]" />;
    if (placement === 3) return <Medal className="w-24 h-24 text-amber-600 drop-shadow-[0_0_20px_rgba(180,83,9,0.5)]" />;
    return <Frown className="w-24 h-24 text-muted-foreground opacity-50" />;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      <AnimatePresence>
        <motion.div
          initial={ { scale: 0, opacity: 0, y: 50 } }
          animate={ { scale: 1, opacity: 1, y: 0 } }
          exit={ { scale: 0.5, opacity: 0, y: -50 } }
          transition={ { type: "spring", damping: 15, stiffness: 200 } }
          className="bg-black/80 backdrop-blur-xl p-12 rounded-3xl border border-white/10 flex flex-col items-center gap-6 shadow-2xl"
        >
          <motion.div
            animate={ { 
              rotate: isCelebrating ? [0, -10, 10, -10, 10, 0] : 0,
              scale: placement === 1 ? [1, 1.2, 1] : 1
            } }
            transition={ { duration: 0.5, delay: 0.3 } }
          >
            {getIcon()}
          </motion.div>
          
          <div className="text-center">
            <motion.h2 
              initial={ { opacity: 0 } }
              animate={ { opacity: 1 } }
              transition={ { delay: 0.5 } }
              className="text-4xl font-black italic uppercase tracking-tighter"
            >
              {getPlacementText()}
            </motion.h2>
            <motion.p
              initial={ { opacity: 0 } }
              animate={ { opacity: 1 } }
              transition={ { delay: 0.7 } }
              className="text-muted-foreground font-mono mt-2"
            >
              {isCelebrating ? "AMAZING SOLVE!" : "KEEP PRACTICING"}
            </motion.p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
