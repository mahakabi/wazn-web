'use client';

import { Button } from './button';

type Cell = string | number | null;

function cell(value: Cell): string {
  const text = value === null ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Downloads [rows] as a UTF-8 CSV (with BOM, so Excel shows Arabic correctly). */
export function CsvButton({
  header,
  rows,
  filename,
  label,
}: {
  readonly header: readonly string[];
  readonly rows: readonly (readonly Cell[])[];
  readonly filename: string;
  readonly label: string;
}) {
  const download = () => {
    const csv = [header, ...rows].map((row) => row.map(cell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Button variant="secondary" size="sm" onClick={download} disabled={rows.length === 0}>
      {label}
    </Button>
  );
}
