'use client';

import { useRouter } from 'next/navigation';
import { REELS_ENABLED } from '@/lib/features';
import { type FormEvent, useRef, useState, useTransition } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExpandBadge, PhotoViewer } from '@/components/ui/photo-viewer';
import { Field, Input } from '@/components/ui/field';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { errorMessage } from '@/lib/i18n/error-message';
import { format, type Locale } from '@/lib/i18n/locale';
import { mediaUrl } from '@/lib/media-url';
import { deletePost } from '../api/portal-actions';
import { type GymPost } from '../api/portal-types';
import { formatCompact, formatDate } from '../lib/format';
import { capturePoster, uploadPost } from './upload-media';

type PostKind = 'REEL' | 'PHOTO';

/** Composer (reel or photo, captions in EN/AR) and the grid of published posts. */
export function PostsManager({
  posts,
  t,
  locale,
}: {
  readonly posts: readonly GymPost[];
  readonly t: Dictionary;
  readonly locale: Locale;
}) {
  const p = t.portal.posts;
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<PostKind>(REELS_ENABLED ? 'REEL' : 'PHOTO');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [viewing, setViewing] = useState<GymPost | null>(null);

  const pick = (picked: File | undefined) => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked ?? null);
    setPreview(picked ? URL.createObjectURL(picked) : null);
  };

  const publish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (file === null) return;
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      setMessage(null);
      data.set('type', kind);
      data.set('media', file);
      if (kind === 'REEL') {
        try {
          data.set('thumbnail', await capturePoster(file), 'poster.jpg');
        } catch {
          setMessage({ tone: 'error', text: errorMessage(t, 'UNSUPPORTED_MEDIA') });
          return;
        }
      }
      const result = await uploadPost(data);
      if (!result.ok) {
        setMessage({ tone: 'error', text: errorMessage(t, result.code) });
        return;
      }
      form.current?.reset();
      pick(undefined);
      setMessage({ tone: 'success', text: p.published });
      router.refresh();
    });
  };

  const remove = (post: GymPost) => {
    if (!window.confirm(p.confirmDelete)) return;
    startTransition(async () => {
      const result = await deletePost(post.id);
      setMessage(
        result.ok
          ? { tone: 'success', text: p.deleted }
          : { tone: 'error', text: errorMessage(t, result.code) },
      );
      router.refresh();
    });
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[400px_1fr]">
      <Card className="h-fit p-6 xl:sticky xl:top-8">
        <h2 className="text-lg font-semibold">{p.new}</h2>
        <form ref={form} onSubmit={publish} className="mt-5 flex flex-col gap-5">
          {REELS_ENABLED ? (
            <div
              role="radiogroup"
              aria-label={p.new}
              className="grid grid-cols-2 gap-1 rounded-md bg-raised p-1"
            >
              {(['REEL', 'PHOTO'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={kind === option}
                  onClick={() => {
                    setKind(option);
                    pick(undefined);
                  }}
                  className={`rounded-sm py-2 text-sm font-medium transition ${kind === option ? 'bg-surface text-ink shadow-sm' : 'text-ink-2'}`}
                >
                  {option === 'REEL' ? p.reel : p.photo}
                </button>
              ))}
            </div>
          ) : null}

          <Field
            label={p.file}
            htmlFor="post-file"
            hint={kind === 'REEL' ? p.reelHint : p.photoHint}
          >
            <input
              id="post-file"
              type="file"
              required
              accept={kind === 'REEL' ? 'video/mp4' : 'image/jpeg,image/png,image/webp'}
              onChange={(event) => pick(event.target.files?.[0])}
              className="block w-full text-sm text-ink-2 file:me-3 file:rounded-md file:border-0 file:bg-obsidian file:px-4 file:py-2 file:text-sm file:font-semibold file:text-on-dark"
            />
          </Field>

          {preview ? (
            <div className="mx-auto aspect-[9/16] w-40 overflow-hidden rounded-lg bg-obsidian">
              {kind === 'REEL' ? (
                <video
                  src={preview}
                  muted
                  autoPlay
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                <img src={preview} alt="" className="h-full w-full object-cover" />
              )}
            </div>
          ) : null}

          <Field label={p.captionEn} htmlFor="captionEn">
            <Input id="captionEn" name="captionEn" maxLength={300} dir="ltr" />
          </Field>
          <Field label={p.captionAr} htmlFor="captionAr">
            <Input id="captionAr" name="captionAr" maxLength={300} dir="rtl" lang="ar" />
          </Field>

          {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
          <Button type="submit" size="lg" disabled={pending || file === null}>
            {pending ? p.publishing : p.publish}
          </Button>
        </form>
      </Card>

      <section aria-label={p.title}>
        {posts.length === 0 ? (
          <Card className="p-10 text-center text-ink-2">{p.empty}</Card>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-4">
            {posts.map((post) => {
              const caption =
                (locale === 'ar' ? post.captionAr : post.captionEn) ??
                post.captionEn ??
                post.captionAr;
              return (
                <li
                  key={post.id}
                  className="group overflow-hidden rounded-lg border border-line bg-surface"
                >
                  <div className="relative aspect-[9/16] bg-obsidian">
                    <button
                      type="button"
                      onClick={() => setViewing(post)}
                      className="block h-full w-full cursor-pointer overflow-hidden"
                      aria-label={caption ?? p.photoBadge}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the API host */}
                      <img
                        src={mediaUrl(post.thumbnailUrl ?? post.mediaUrl)}
                        alt=""
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </button>
                    <ExpandBadge />
                    <span className="pointer-events-none absolute start-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {post.type === 'REEL' ? `▶ ${p.reelBadge}` : p.photoBadge}
                    </span>
                    <span className="num pointer-events-none absolute bottom-2 start-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {format(p.views, { count: formatCompact(post.views) })}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{caption ?? '—'}</p>
                      <p className="text-xs text-ink-3">{formatDate(post.publishedAt, locale)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(post)}
                      disabled={pending}
                      aria-label={`${t.common.delete}: ${caption ?? post.id}`}
                      className="text-danger"
                    >
                      {t.common.delete}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {viewing ? (
        <PhotoViewer
          open
          onClose={() => setViewing(null)}
          src={mediaUrl(viewing.thumbnailUrl ?? viewing.mediaUrl)}
          caption={
            (locale === 'ar' ? viewing.captionAr : viewing.captionEn) ??
            viewing.captionEn ??
            viewing.captionAr ??
            ''
          }
          closeLabel={t.member.gym.closePost}
        />
      ) : null}
    </div>
  );
}
