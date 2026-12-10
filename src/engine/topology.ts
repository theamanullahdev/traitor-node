import type { House, Link, Router } from "./types.ts";
import { shuffle, type Rng } from "./rng.ts";
import { HOLDFASTS, HOUSES } from "./realm.ts";

export const MAP = { width: 900, height: 560 };
const COLS = 4;
const ROWS = 3;
const PAD = 90;

export interface Realm {
  houses: House[];
  routers: Router[];
  links: Link[];
}

/** A 4x3 jittered grid. Each column is one house. Grid links keep it connected. */
export function buildRealm(rng: Rng): Realm {
  const names = shuffle(rng, HOLDFASTS);
  const stepX = (MAP.width - 2 * PAD) / (COLS - 1);
  const stepY = (MAP.height - 2 * PAD) / (ROWS - 1);
  const routers: Router[] = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      routers.push({
        id: `r${i}`,
        name: names[i],
        house: HOUSES[c].id,
        x: Math.round(PAD + c * stepX + (rng() - 0.5) * 60),
        y: Math.round(PAD + r * stepY + (rng() - 0.5) * 50),
      });
    }
  }

  const at = (r: number, c: number) => routers[r * COLS + c];
  const links: Link[] = [];
  const connect = (a: Router, b: Router) => {
    const latency = Math.max(2, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 60));
    links.push({ a: a.id, b: b.id, latency });
  };

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (c + 1 < COLS) connect(at(r, c), at(r, c + 1));
      if (r + 1 < ROWS) connect(at(r, c), at(r + 1, c));
      if (r + 1 < ROWS && c + 1 < COLS && rng() < 0.3) connect(at(r, c), at(r + 1, c + 1));
    }
  }
  return { houses: HOUSES, routers, links };
}
