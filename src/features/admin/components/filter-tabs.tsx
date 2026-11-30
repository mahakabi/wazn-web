import Link from 'next/link';

/** Server-rendered filter pills that set a query parameter. */
export function FilterTabs({
  items,
  active,
}: {
  readonly items: readonly {
    readonly href: string;
    readonly label: string;
    readonly value: string;
  }[];
  readonly active: string;
}) {
  return (
    <nav className="mb-5 flex flex-wrap gap-2" aria-label="Filter">
      {items.map((item) => (
        <Link
          key={item.value}
          href={item.href}
          aria-current={item.value === active ? 'page' : undefined}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
            item.value === active
              ? 'bg-obsidian text-on-dark'
              : 'border border-line bg-surface text-ink-2 hover:text-ink'
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
