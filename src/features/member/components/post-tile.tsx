'use client';

import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '@/lib/media-url';
import { type GymPost } from '../api/member-types';

/**
 * Reel/photo tile. A reel previews itself (muted, looping) on hover, or while on screen on touch
 * devices; tapping it plays it with sound and controls.
 */
export function PostTile({ post, caption }: { readonly post: GymPost; readonly caption: string }) {
  const [playing, setPlaying] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);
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
    <button
      type="button"
      onClick={() => setPlaying(true)}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
      disabled={!isReel}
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
  );
}
