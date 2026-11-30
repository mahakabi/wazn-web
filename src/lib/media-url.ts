/**
 * The API returns media as `/media/…`. The site serves that path itself (next.config rewrites
 * it to the API), so images work from any device and through a public link. Absolute URLs (a
 * CDN later) pass through.
 */
export function mediaUrl(path: string): string;
export function mediaUrl(path: string | null): string | null;
export function mediaUrl(path: string | null): string | null {
  return path;
}
