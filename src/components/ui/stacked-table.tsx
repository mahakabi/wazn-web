'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';

/**
 * Wraps a table so that, on screens narrower than `xl`, each row becomes a card with the column
 * name beside each value (styles: `.stacked-table` in globals.css). The column names are copied
 * from the table's header cells, so callers don't repeat them.
 */
export function StackedTable({ children }: { readonly children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const label = () => {
      const heads = [...root.querySelectorAll('thead th')].map((th) => th.textContent?.trim() ?? '');
      for (const row of root.querySelectorAll('tbody tr')) {
        let col = 0;
        for (const cell of row.children) {
          cell.setAttribute('data-label', heads[col] ?? '');
          col += (cell as HTMLTableCellElement).colSpan || 1;
        }
      }
    };
    label();
    const watch = new MutationObserver(label);
    watch.observe(root, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} className="stacked-table overflow-x-auto">
      {children}
    </div>
  );
}
