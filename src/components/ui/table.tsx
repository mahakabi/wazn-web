import { StackedTable } from './stacked-table';
import { type ComponentProps, type ReactNode } from 'react';

/** Data table with the portal's row styling; rows stack into cards below `xl`. */
export function Table({
  head,
  children,
  minWidth = 720,
}: {
  readonly head: ReactNode;
  readonly children: ReactNode;
  readonly minWidth?: number;
}) {
  return (
    <StackedTable>
      <table
        className="w-full text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
        style={{ minWidth }}
      >
        <thead>
          <tr className="border-b border-line text-ink-2">{head}</tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&>tr:hover]:bg-raised/60">
          {children}
        </tbody>
      </table>
    </StackedTable>
  );
}

export function Th({
  end = false,
  className = '',
  ...props
}: ComponentProps<'th'> & { end?: boolean }) {
  return (
    <th
      className={`px-4 py-3 font-medium ${end ? 'text-end' : 'text-start'} ${className}`}
      {...props}
    />
  );
}

export function Td({
  end = false,
  className = '',
  ...props
}: ComponentProps<'td'> & { end?: boolean }) {
  return <td className={`px-4 py-3 ${end ? 'num text-end' : ''} ${className}`} {...props} />;
}
