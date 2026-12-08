export function NameTicker({ names }: { names: string[] }) {
  if (names.length === 0) return null;

  return (
    <div
      className="overflow-hidden border-b border-border/70 bg-card/50 py-3"
      role="region"
      aria-label="Daftar streamer"
    >
      <ul className="ticker-track flex w-max items-center gap-6 text-sm font-bold uppercase tracking-wide text-muted-foreground">
        {names.map((name) => (
          <li key={name} className="flex items-center gap-6">
            {name}
            <span className="text-border-hover" aria-hidden>
              /
            </span>
          </li>
        ))}
        {names.map((name) => (
          <li key={`dup-${name}`} className="flex items-center gap-6" aria-hidden>
            {name}
            <span className="text-border-hover">/</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
