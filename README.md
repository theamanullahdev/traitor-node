# Traitor Node

Twelve holdfasts carry the realm's envoys. Houses swear pacts and break them. One holdfast has turned traitor. Read the ledgers and name it.

Built for Arioron Think 2026 (theme: power, alliances, betrayal).

## How it works

Each holdfast is a router. Envoys are packets. Alliances lower route costs, so traffic follows the pacts. The traitor:

- advertises cheap roads to pull traffic in (like a route hijack)
- then drops, redirects, or TTL-poisons what it carries
- and lies in council to frame its neighbours

The player catches it with real network evidence: ledger gaps (claimed sends vs received), impossible TTLs, detours off the promised path, and failure tomography.

## Run

```bash
npm install
npm run dev
```

```bash
npm test
```

## Code map

```
src/engine/      pure TypeScript simulation, no React
  world.ts       create a realm, pick the traitor
  step.ts        one tick: spawn, move, betray
  routing.ts     Dijkstra next hops, alliance and lure costs
  evidence.ts    what the player can measure
  council.ts     what routers say (scripted, LLM later)
src/components/  board, inspector, council, controls
src/hooks/       useWorld: ticks the simulation
```
