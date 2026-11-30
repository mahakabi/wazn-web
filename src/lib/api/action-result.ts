/** What a server action returns to a client component: data, or an API error code. */
export type ActionResult<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly code: string };
