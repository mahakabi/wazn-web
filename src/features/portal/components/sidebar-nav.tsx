'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: string;
  /** Only highlight on this exact path (section homes like /portal and /admin). */
  readonly exact?: boolean;
}

/** Portal navigation; highlights the current section. */
export function SidebarNav({ items }: { readonly items: readonly NavItem[] }) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  // On phones the menu is one sideways-scrolling row: keep the current page in view.
  useEffect(() => {
    list.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname]);
  return (
    <ul
      ref={list}
      className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
    >
      {items.map((item) => {
        const active =
          item.exact === true || item.href === '/portal'
            ? pathname === item.href
            : pathname.startsWith(item.href);
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-medium transition lg:gap-3 ${
                active
                  ? 'bg-white/10 text-on-dark'
                  : 'text-on-dark-2 hover:bg-white/5 hover:text-on-dark'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={item.icon} />
              </svg>
              {item.label}
              {active ? (
                <span
                  className="ms-auto hidden h-1.5 w-1.5 rounded-full bg-mint lg:block"
                  aria-hidden="true"
                />
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
