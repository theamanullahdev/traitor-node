"use client";

import { useGame } from "@/hooks/useGame";
import { StartScreen } from "./StartScreen";
import { Play } from "./Play";

export function Game() {
  const api = useGame();
  if (!api.game) return <StartScreen onStart={api.start} />;
  return <Play key={api.game.world.config.seed} api={api} />;
}
