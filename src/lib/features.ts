/**
 * Switches for features that are built but turned off for now.
 *
 * REELS: video posts. While off, members, gym staff and admins see photos only, and the composer
 * only offers photos. Existing reels stay in the database; set this to true to bring them back
 * (and restore the reel wording in the dictionaries: "Reels & photos" / «الريلز والصور»).
 */
export const REELS_ENABLED = false;

/** Drops reels from a list of posts while reels are off. */
export function visiblePosts<T extends { readonly type: 'REEL' | 'PHOTO' }>(
  posts: readonly T[],
): readonly T[] {
  return REELS_ENABLED ? posts : posts.filter((post) => post.type !== 'REEL');
}
