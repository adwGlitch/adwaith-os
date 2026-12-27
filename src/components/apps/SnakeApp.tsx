"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PREF_KEYS, usePref } from "@/lib/prefs";
import { playSound } from "@/lib/sound";
import { Pane } from "./common";

const GRID = 14;
type Pt = { x: number; y: number };
type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";

const DIR_DELTA: Record<Dir, Pt> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const OPPOSITE: Record<Dir, Dir> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

function spawnFood(snake: Pt[]): Pt {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Pt[] = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (!free.length) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

/** Small hidden retro mini-game: route the silicon signal trace to collect nodes without colliding. */
export function SnakeApp() {
  const [bestRaw, setBestRaw] = usePref(PREF_KEYS.snakeBest, "0");
  const best = Number.parseInt(bestRaw, 10) || 0;

  const [snake, setSnake] = useState<Pt[]>([
    { x: 6, y: 7 },
    { x: 5, y: 7 },
    { x: 4, y: 7 },
  ]);
  const [food, setFood] = useState<Pt>({ x: 10, y: 7 });
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const dirRef = useRef<Dir>("RIGHT");
  const nextDirRef = useRef<Dir>("RIGHT");

  const reset = useCallback(() => {
    const start: Pt[] = [
      { x: 6, y: 7 },
      { x: 5, y: 7 },
      { x: 4, y: 7 },
    ];
    dirRef.current = "RIGHT";
    nextDirRef.current = "RIGHT";
    setSnake(start);
    setFood({ x: 10, y: 7 });
    setScore(0);
    setOver(false);
    setRunning(true);
  }, []);

  const steer = useCallback((d: Dir) => {
    if (OPPOSITE[dirRef.current] !== d) nextDirRef.current = d;
    setRunning((r) => (r ? r : true));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") {
        e.preventDefault();
        steer("UP");
      } else if (e.key === "ArrowDown" || e.key === "s") {
        e.preventDefault();
        steer("DOWN");
      } else if (e.key === "ArrowLeft" || e.key === "a") {
        e.preventDefault();
        steer("LEFT");
      } else if (e.key === "ArrowRight" || e.key === "d") {
        e.preventDefault();
        steer("RIGHT");
      } else if (e.key === " ") {
        e.preventDefault();
        if (over) reset();
        else setRunning((r) => !r);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [over, reset, steer]);

  useEffect(() => {
    if (!running || over) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stepMs = reduce ? 240 : 145;
    const id = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const d = DIR_DELTA[dirRef.current];
      setSnake((prev) => {
        const head = { x: prev[0].x + d.x, y: prev[0].y + d.y };
        if (
          head.x < 0 ||
          head.y < 0 ||
          head.x >= GRID ||
          head.y >= GRID ||
          prev.some((p) => p.x === head.x && p.y === head.y)
        ) {
          setOver(true);
          setRunning(false);
          playSound("error");
          return prev;
        }
        const ate = head.x === food.x && head.y === food.y;
        const next = ate ? [head, ...prev] : [head, ...prev.slice(0, -1)];
        if (ate) {
          playSound("coin");
          setScore((sc) => {
            const ns = sc + 10;
            if (ns > best) setBestRaw(String(ns));
            return ns;
          });
          setFood(spawnFood(next));
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [best, food.x, food.y, over, running, setBestRaw]);

  const cells: React.ReactNode[] = [];
  const snakeSet = new Set(snake.map((p) => `${p.x},${p.y}`));
  const headKey = `${snake[0].x},${snake[0].y}`;
  const foodKey = `${food.x},${food.y}`;

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const k = `${x},${y}`;
      const isHead = k === headKey;
      const isBody = !isHead && snakeSet.has(k);
      const isFood = k === foodKey;
      cells.push(
        <div
          key={k}
          className="aspect-square border border-[#182a3e]"
          style={{
            background: isHead ? "#f7dc88" : isBody ? "#7dd3a6" : isFood ? "#e3aa24" : "#0e1926",
          }}
        />,
      );
    }
  }

  return (
    <Pane label="CHIP_SNAKE.exe">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="!mb-0 !text-[20px]">CHIP_SNAKE.exe</h1>
          <p className="!m-0 text-[12.5px] text-[var(--c-ink-2)]">Hidden PCB trace routing mini-game</p>
        </div>
        <div className="flex items-center gap-3 font-[family-name:var(--font-pixel)] text-[15px]">
          <span>SCORE: {score}</span>
          <span>BEST: {best}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-col items-center gap-3">
        <div
          className="bevel-in grid w-full max-w-[320px] bg-[#0e1926] p-1"
          style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`Chip Snake board, score ${score}${over ? ", game over" : ""}`}
        >
          {cells}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" className="btn btn-primary btn-sm" onClick={over ? reset : () => setRunning((r) => !r)}>
            {over ? "Play Again" : running ? "Pause" : "Start"}
          </button>
          <button type="button" className="btn btn-sm" onClick={reset}>
            Reset
          </button>
        </div>

        {/* Touch & mouse D-pad */}
        <div className="grid grid-cols-3 gap-1" role="group" aria-label="Direction pad">
          <span />
          <button type="button" className="btn btn-sm" aria-label="Move Up" onClick={() => steer("UP")}>
            ▲
          </button>
          <span />
          <button type="button" className="btn btn-sm" aria-label="Move Left" onClick={() => steer("LEFT")}>
            ◀
          </button>
          <button type="button" className="btn btn-sm" aria-label="Move Down" onClick={() => steer("DOWN")}>
            ▼
          </button>
          <button type="button" className="btn btn-sm" aria-label="Move Right" onClick={() => steer("RIGHT")}>
            ▶
          </button>
        </div>
        <p className="!m-0 text-center text-[12px] text-[var(--c-ink-2)]">
          {over ? "Signal shorted! Press Play Again or Space." : "Use Arrow keys, WASD, or the D-pad above."}
        </p>
      </div>
    </Pane>
  );
}
