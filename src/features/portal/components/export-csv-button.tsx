'use client';

import { Button } from '@/components/ui/button';
import { type PortalBooking } from '../api/portal-types';

function cell(value: string | number | null): string {
  const text = value === null ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Downloads the rows on screen as CSV (masked phones only, as shown). */
export function ExportCsvButton({
  bookings,
  label,
}: {
  readonly bookings: readonly PortalBooking[];
  readonly label: string;
}) {
  const download = () => {
    const header = [
      'code',
      'status',
      'member',
      'phone',
      'plan_months',
      'amount_sar',
      'branch',
      'booked_at',
      'paid_at',
      'checked_in_at',
    ];
    const rows = bookings.map((b) => [
      b.code,
      b.status,
      b.memberFirstName,
      b.memberMaskedPhone,
      b.planMonths,
      b.totalAmount,
      b.branchDistrict,
      b.createdAt,
      b.paidAt,
      b.confirmedAt,
    ]);
    const csv = [header, ...rows].map((row) => row.map(cell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `wazn-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Button variant="secondary" size="sm" onClick={download} disabled={bookings.length === 0}>
      {label}
    </Button>
  );
}
