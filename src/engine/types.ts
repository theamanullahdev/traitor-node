export type RouterId = string;
export type HouseId = string;
export type TraitorMode = "drop" | "redirect" | "tamper";

export interface House {
  id: HouseId;
  name: string;
  color: string;
  motto: string;
}

export interface Router {
  id: RouterId;
  name: string;
  house: HouseId;
  x: number;
  y: number;
}

export interface Link {
  a: RouterId;
  b: RouterId;
  latency: number;
}

export type PacketStatus = "moving" | "delivered" | "dropped" | "expired";

export interface Packet {
  id: number;
  src: RouterId;
  dst: RouterId;
  ttl: number;
  /** Routers actually visited so far (record-route). */
  route: RouterId[];
  /** Path the routing tables promised when the packet was sent. */
  expected: RouterId[];
  from: RouterId;
  to: RouterId;
  departTick: number;
  arriveTick: number;
  status: PacketStatus;
  /** Lost on the wire: counts as sent, never as received. */
  lost: boolean;
  /** A marked envoy the player sent to follow. */
  traced?: boolean;
  endedAt?: RouterId;
}

export type Counts = Record<RouterId, number>;

export interface Ledger {
  sent: Counts;
  received: Counts;
}

export interface Traitor {
  id: RouterId;
  mode: TraitorMode;
  /** Chance of betraying each packet it handles. */
  rate: number;
  /** How much cheaper it advertises its roads (0..1). Pulls traffic in. */
  lure: number;
}

export interface Pact {
  a: HouseId;
  b: HouseId;
  sinceTick: number;
}

export type CouncilKind = "pact" | "report" | "accuse" | "boast";

export interface CouncilMessage {
  tick: number;
  speaker: RouterId | "herald";
  target?: RouterId;
  kind: CouncilKind;
  text: string;
}

export interface WorldConfig {
  seed: number;
  ttl: number;
  spawnEvery: number;
  honestLoss: number;
  honestDetour: number;
  traitorRate: number;
  traitorMode?: TraitorMode;
  councilEvery: number;
  pactEvery: number;
}

export interface Verdict {
  accused: RouterId;
  correct: boolean;
  tick: number;
}

export interface World {
  config: WorldConfig;
  tick: number;
  rng: () => number;
  houses: House[];
  routers: Router[];
  links: Link[];
  latency: Record<string, number>;
  neighbors: Record<RouterId, RouterId[]>;
  nextHop: Record<RouterId, Record<RouterId, RouterId>>;
  pacts: Pact[];
  traitor: Traitor;
  packets: Packet[];
  history: Packet[];
  nextPacketId: number;
  /** What really happened on every link. */
  truth: Record<RouterId, Ledger>;
  /** What each router reports. The traitor lies here. */
  claims: Record<RouterId, Ledger>;
  /** Packets that arrived with a TTL too low for the hops they made, counted against the sender. */
  ttlFlags: Record<RouterId, number>;
  council: CouncilMessage[];
  stats: { sent: number; delivered: number; dropped: number; expired: number };
  verdict?: Verdict;
}
