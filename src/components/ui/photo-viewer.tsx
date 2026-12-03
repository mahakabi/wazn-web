'use client';

import { type ReactNode, useEffect, useRef } from 'react';

/**
 * A photo shown full size over the page, with its caption.
 * Closes with the ✕ button, Esc, or a click on the dimmed backdrop.
 */
export function PhotoViewer({
  open,
  onClose,
  src,
  caption,
  closeLabel,
  action,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly src: string;
  readonly caption: string;
  readonly closeLabel: string;
  readonly action?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      // A click on the backdrop lands on the dialog itself, outside its content.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[92vh] w-[min(92vw,28rem)] overflow-hidden rounded-xl bg-surface p-0 text-ink backdrop:bg-black/70"
    >
      <div className="relative bg-obsidian">
        {/* eslint-disable-next-line @next/next/no-img-element -- gym media is served through /media */}
        <img src={src} alt={caption} className="max-h-[72vh] w-full object-contain" />
        <button
          type="button"
          onClick={onClose}
          className="absolute end-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white"
          aria-label={closeLabel}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      {caption || action ? (
        <div className="flex flex-col gap-3 p-4">
          {caption ? <p className="text-sm">{caption}</p> : null}
          {action}
        </div>
      ) : null}
    </dialog>
  );
}

/**
 * Corner badge on a photo tile that says "tap to open full size": an expand icon on a dark chip,
 * always shown (touch screens have no hover), growing a little on hover.
 */
export function ExpandBadge() {
  return (
    <span className="pointer-events-none absolute end-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white transition group-hover:scale-110 group-hover:bg-black/75">
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
      </svg>
    </span>
  );
}
