import {
  GameAuth,
  GameResultScreen,
  GameShell,
  GameTopbar,
  ScorePopup,
  StartScreen,
  useHaptics,
  useParticles,
  useShake,
} from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { createGame, type GameEvents } from "./game";
import { useHighScore } from "./hooks/useHighScore";

type Phase = "start" | "play" | "done";

const HOW_TO_PLAY = [
  { heading: "Move the basket", text: "Drag or use the arrow keys to slide the basket." },
  { heading: "Catch the fruit", text: "Each catch scores a point." },
  { heading: "Three lives", text: "Miss three pieces of fruit and the game ends." },
] as const;

/**
 * KAPLAY example: catch the falling fruit. The engine (game.ts) owns the play area and its own
 * tick; this component is the React chrome around it: the start screen, the feel
 * kit (particles, score pop-ups, shake, haptics) and the result screen.
 * Replace the game, keep the wiring.
 */
export default function App() {
  const [phase, setPhase] = useState<Phase>("start");
  const [runId, setRunId] = useState(0);
  const [score, setScore] = useState(0);
  const [pops, setPops] = useState<{ id: number; points: number; x: number; y: number }[]>([]);
  const [best, updateBest] = useHighScore("ABCD Adventure-best");
  const [isNewBest, setIsNewBest] = useState(false);
  const scoreRef = useRef(0);
  const bestRef = useRef(best);
  bestRef.current = best;
  const popId = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useParticles(canvasRef);
  const shake = useShake(areaRef);
  const haptics = useHaptics();
  const feel = useRef({ particles, shake, haptics, updateBest });
  feel.current = { particles, shake, haptics, updateBest };

  function start() {
    scoreRef.current = 0;
    setScore(0);
    setPops([]);
    setPhase("play");
    setRunId((n) => n + 1);
  }

  useEffect(() => {
    const container = gameRef.current;
    if (runId === 0 || !container) return;
    const events: GameEvents = {
      onHit(points, x, y) {
        scoreRef.current += points;
        setScore(scoreRef.current);
        feel.current.particles.burst(x, y, ["#f59e0b", "#22c55e", "#3b82f6"], {
          count: 18,
          speed: [120, 320],
          size: [3, 6],
          life: 0.7,
        });
        feel.current.haptics.pulse(15);
        popId.current += 1;
        setPops((p) => [...p, { id: popId.current, points, x, y }]);
      },
      onDone() {
        setIsNewBest(scoreRef.current > bestRef.current);
        feel.current.updateBest(scoreRef.current);
        feel.current.shake();
        feel.current.haptics.pulse([30, 40, 30]);
        setPhase("done");
      },
    };
    const game = createGame(container, events);
    return () => game.destroy();
  }, [runId]);

  if (phase === "start") {
    return (
      <GameShell topbar={<GameTopbar title="ABCD Adventure" score={0} />}>
        <GameAuth />
        <StartScreen
          title="ABCD Adventure"
          tagline="Catch the falling fruit."
          howToPlay={HOW_TO_PLAY}
          onPlay={start}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      topbar={
        <GameTopbar
          title="ABCD Adventure"
          showScore
          score={score}
          stats={[{ label: "Best", value: best }]}
        />
      }
    >
      <GameAuth />
      <div ref={areaRef} className="relative h-full w-full overflow-hidden">
        <div ref={gameRef} className="absolute inset-0" />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        {pops.map((p) => (
          <ScorePopup
            key={p.id}
            points={p.points}
            x={p.x}
            y={p.y}
            onDone={() => setPops((all) => all.filter((q) => q.id !== p.id))}
          />
        ))}
      </div>
      {phase === "done" && (
        <GameResultScreen
          tone="lose"
          title="Game over"
          message="You ran out of lives."
          stats={[
            { label: "Score", value: String(score) },
            { label: "Best", value: String(best) },
          ]}
          badge={isNewBest ? "New best!" : undefined}
          action={{ label: "Play again", onClick: start }}
        />
      )}
    </GameShell>
  );
}
