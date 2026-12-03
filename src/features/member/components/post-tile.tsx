'use client';

import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '@/lib/media-url';
import { type GymPost } from '../api/member-types';

/** Counts one view per post per page visit (the API also throttles per visitor). */
function countView(gymId: string, postId: string, counted: { current: boolean }): void {
  if (counted.current) return;
  counted.current = true;
  void fetch(`/api/gyms/${encodeURIComponent(gymId)}/posts/${encodeURIComponent(postId)}/view`, {
    method: 'POST',
    keepalive: true,
  }).catch(() => undefined);
}

/**
 * Reel/photo tile. A reel previews itself (muted, looping) on hover, or while on screen on touch
 * devices; tapping it plays it with sound and controls. Tapping a photo opens it full size with
 * its caption. Opening or playing counts a view.
 */
export function PostTile({
  gymId,
  post,
  caption,
  closeLabel,
}: {
  readonly gymId: string;
  readonly post: GymPost;
  readonly caption: string;
  readonly closeLabel: string;
}) {
  const [playing, setPlaying] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const counted = useRef(false);
  const isReel = post.type === 'REEL';
  const poster = mediaUrl(post.thumbnailUrl ?? (post.type === 'PHOTO' ? post.mediaUrl : null));
  const video = isReel ? mediaUrl(post.mediaUrl) : null;

  // Touch screens have no hover: preview while the tile is mostly on screen.
  useEffect(() => {
    const element = preview.current;
    if (!element || !window.matchMedia('(hover: none)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void element.play().catch(() => undefined);
        else element.pause();
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (isReel && playing && video) {
    return (
      <video
        src={video}
        poster={poster ?? undefined}
        className="aspect-[9/16] w-full rounded-lg bg-obsidian object-cover"
        controls
        autoPlay
        playsInline
      />
    );
  }

  const start = () => void preview.current?.play().catch(() => undefined);
  const stop = () => {
    const element = preview.current;
    if (!element) return;
    element.pause();
    element.currentTime = 0;
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          countView(gymId, post.id, counted);
          if (isReel) setPlaying(true);
          else viewer.current?.showModal();
        }}
        onMouseEnter={start}
        onMouseLeave={stop}
        onFocus={start}
        onBlur={stop}
        className="group relative block aspect-[9/16] w-full overflow-hidden rounded-lg bg-raised text-start"
        aria-label={caption || post.type}
      >
        {isReel && video ? (
          <video
            ref={preview}
            src={video}
            poster={poster ?? undefined}
            className="h-full w-full object-cover"
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
        ) : poster ? (
          // eslint-disable-next-line @next/next/no-img-element -- gym media is served through /media
          <img src={poster} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : null}
        {isReel ? (
          // A small see-through badge in the corner, so the reel's own text stays readable.
          <span className="absolute end-2 top-2 flex h-7 w-7 items-center justify-center rounded-full text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition group-hover:scale-110">
            <svg
              viewBox="0 0 24 24"
              className="ms-0.5 h-5 w-5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        ) : null}
      </button>
      {!isReel && poster ? (
        <dialog
          ref={viewer}
          className="m-auto max-h-[92vh] max-w-[min(92vw,28rem)] overflow-hidden rounded-xl bg-surface p-0 backdrop:bg-black/70"
          // A click on the dimmed backdrop (the dialog itself, outside its content) closes it.
          onClick={(event) => {
            if (event.target === event.currentTarget) viewer.current?.close();
          }}
        >
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- gym media is served through /media */}
            <img
              src={poster}
              alt={caption}
              className="max-h-[78vh] w-full object-contain bg-obsidian"
            />
            <button
              type="button"
              onClick={() => viewer.current?.close()}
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
          {caption ? <p className="px-4 py-3 text-sm">{caption}</p> : null}
        </dialog>
      ) : null}
    </>
  );
}
