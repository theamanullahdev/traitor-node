"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createWorld, step, type Difficulty, type World } from "@/engine/index.ts";
import { newSession, type Session } from "@/game/session";

export const TICK_MS = 140;

interface Game {
  world: World;
  session: Session;
}

/** Holds the mutable simulation and session, and re-renders on every tick. */
export function useGame() {
  const ref = useRef<Game | null>(null);
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const refresh = useCallback(() => setFrame((f) => f + 1), []);

  useEffect(() => {
    if (!started || paused) return;
    const id = setInterval(() => {
      const g = ref.current!;
      if (g.world.verdict) return;
      for (let i = 0; i < speed; i++) step(g.world);
      setFrame((f) => f + 1);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [started, paused, speed]);

  const start = useCallback((d: Difficulty) => {
    const world = createWorld({
      seed: Math.floor(Math.random() * 1e9),
      traitorRate: d.traitorRate,
      honestLoss: d.honestLoss,
      honestDetour: d.honestDetour,
    });
    // Let the realm run a little so there is something to investigate.
    for (let i = 0; i < 120; i++) step(world);
    ref.current = { world, session: newSession(d) };
    setPaused(false);
    setStarted(true);
  }, []);

  const quit = useCallback(() => setStarted(false), []);

  return { game: started ? ref.current : null, frame, paused, setPaused, speed, setSpeed, start, quit, refresh };
}

export type GameApi = ReturnType<typeof useGame>;
