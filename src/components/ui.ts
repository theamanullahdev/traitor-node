/** Shared class names so every screen speaks the same visual language. */
export const label = "text-[11px] uppercase tracking-[0.18em] opacity-50";
export const textLink = (on = false) =>
  `text-[11px] uppercase tracking-[0.18em] transition-opacity hover:opacity-100 ${on ? "opacity-100 underline decoration-ember underline-offset-4" : "opacity-50"}`;
