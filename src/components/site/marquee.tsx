// A slowly scrolling row of pills. The copy is doubled so the loop is seamless; screen readers get
// one copy. It pauses on hover, and with reduced motion it becomes a still, wrapped list.
export function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const pill = "shrink-0 rounded-full border border-[var(--line-2)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--ink-2)]";
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] motion-reduce:[mask-image:none]">
      <div
        className={`flex w-max gap-3 motion-safe:animate-[tallyo-marquee_50s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-4 ${reverse ? "[animation-direction:reverse]" : ""}`}
      >
        <ul className="flex gap-3 motion-reduce:flex-wrap motion-reduce:justify-center">
          {items.map((t) => (
            <li key={t} className={pill}>
              {t}
            </li>
          ))}
        </ul>
        <ul aria-hidden className="flex gap-3 motion-reduce:hidden">
          {items.map((t) => (
            <li key={t} className={pill}>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The same endless scroll for larger cards (reviews). Pauses on hover and focus; still with reduced motion. */
export function CardMarquee({ items, reverse = false, label }: { items: { key: string; node: React.ReactNode }[]; reverse?: boolean; label: string }) {
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]">
      <div
        className={`flex w-max gap-5 motion-safe:animate-[tallyo-marquee_70s_linear_infinite] group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] ${reverse ? "[animation-direction:reverse]" : ""}`}
      >
        <ul aria-label={label} className="flex gap-5">
          {items.map((i) => (
            <li key={i.key}>{i.node}</li>
          ))}
        </ul>
        <ul aria-hidden className="flex gap-5 motion-reduce:hidden">
          {items.map((i) => (
            <li key={i.key}>{i.node}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
