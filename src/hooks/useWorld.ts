"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createWorld, step, type World } from "@/engine/index.ts";

export const TICK_MS = 140;

/** Holds the mutable simulation and re-renders on every tick. */
export function useWorld(initialSeed = 7) {
  const worldRef = useRef<World | null>(null);
  if (worldRef.current === null) worldRef.current = createWorld({ seed: initialSeed });

  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const w = worldRef.current!;
      if (w.verdict) return;
      for (let i = 0; i < speed; i++) step(w);
      setFrame((f) => f + 1);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [paused, speed]);

  const refresh = useCallback(() => setFrame((f) => f + 1), []);
  const newGame = useCallback(() => {
    worldRef.current = createWorld({ seed: Math.floor(Math.random() * 1e9) });
    setFrame((f) => f + 1);
  }, []);

  return { world: worldRef.current, frame, paused, setPaused, speed, setSpeed, newGame, refresh };
}
