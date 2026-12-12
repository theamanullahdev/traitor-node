import type { ClueKind } from "./investigate.ts";

/**
 * "In real networks" notes shown under each clue in the casebook.
 * Owner: Fahad. Each note ties a game clue to the real networking idea behind it.
 * A clue with no note simply shows no note.
 */
export interface FieldNote {
  title: string;
  body: string;
}

export const FIELD_NOTES: Partial<Record<ClueKind, FieldNote>> = {
  ledger: {
    title: "interface counters",
    body:
      "Every router keeps counters of packets in and out on each interface (you can read them over SNMP). " +
      "If router A says it sent 100 packets on a link and router B says it received 60, something on that link is eating traffic. " +
      "Comparing both ends of a link is how operators find a faulty cable or a router that is silently dropping packets.",
  },
  seals: {
    title: "TTL, the hop limit",
    body:
      "Every IP packet carries a TTL (Hop Limit in IPv6). Each router lowers it by exactly 1, and when it hits 0 the packet is dropped. " +
      "So a packet that has made 3 hops should have lost exactly 3. If it arrives with much less, the router before it tampered with it. " +
      "This is also how traceroute works: it sends packets with TTL 1, 2, 3 and watches where each one dies.",
  },
  suspect: {
    title: "trust and lying routers",
    body:
      "Routers learn routes from what their neighbours tell them (BGP on the internet, OSPF inside a company). " +
      "A router can lie, for example by advertising a cheap route it does not really have, to pull traffic toward itself. " +
      "That is a route hijack. Tools like RPKI and route monitoring exist because you cannot just trust what a router says.",
  },
  trace: {
    title: "traceroute and path checks",
    body:
      "Network engineers follow real packets to see the path they take, using traceroute, packet captures, or IP options like Record Route. " +
      "If a packet leaves its expected path or disappears at the same hop again and again, that hop is the problem. " +
      "Following a few marked packets is often faster than staring at averages.",
  },
};
