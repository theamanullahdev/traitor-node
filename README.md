# Traitor Node

Twelve holdfasts carry the realm's envoys. Houses swear pacts and break them. One holdfast has turned traitor. Read the ledgers and name it.

Built for Arioron Think 2026 (theme: power, alliances, betrayal).

**Play it:** https://traitor-node.vercel.app

## How to play

1. Pick a rank: Squire, Knight, Spymaster.
2. Tap a holdfast and ask it something. Each question costs one inquiry:
   - **Audit its ledger**: what it claims it sent vs what neighbours received
   - **Inspect its seals**: envoys it passed on with impossible TTLs
   - **Ask whom it suspects**: loyal holdfasts point at real evidence, the traitor lies
   - **Send a marked envoy**: follow one packet on its real road, like traceroute
3. Answers land in your casebook. Mark who you trust and who you suspect.
4. Accuse. A wrong guess exiles a loyal holdfast. Run out of accusations and the realm falls.

Score and rank depend on how few questions and wrong guesses you needed.

## How it works

Each holdfast is a router. Envoys are packets. Alliances lower route costs, so traffic follows the pacts. The traitor advertises cheap roads to pull traffic in (like a route hijack), then drops, redirects, or TTL-poisons what it carries.

Works on phones and desktops.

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
  investigate.ts the questions a player can ask (add new ones here)
  difficulty.ts  ranks and network noise
  fieldNotes.ts  real-world networking notes per clue
  council.ts     rumours routers spread (scripted, LLM later)
src/game/        session: inquiries, accusations, casebook, score
src/components/  start screen, board, holdfast panel, casebook, end screen
src/hooks/       useGame: ticks the simulation
```
