'use client';

import { useActionState, useRef, useState, useTransition } from 'react';
import { Alert } from '@/components/ui/alert';
import { avatarColor } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/field';
import { type Dictionary } from '@/lib/i18n/dictionaries/en';
import { errorMessage } from '@/lib/i18n/error-message';
import { type Locale } from '@/lib/i18n/locale';
import { mediaUrl } from '@/lib/media-url';
import { type ActionResult, updateProfile } from '../api/portal-actions';
import { type PortalProfile } from '../api/portal-types';
import { uploadProfileImage } from './upload-media';


/** Edits the public gym page with a live preview of how members see the header. */
export function ProfileEditor({
  initial,
  canEdit,
  t,
  locale,
}: {
  readonly initial: PortalProfile;
  readonly canEdit: boolean;
  readonly t: Dictionary;
  readonly locale: Locale;
}) {
  const p = t.portal.profile;
  const [profile, setProfile] = useState(initial);
  const [brand, setBrand] = useState(initial.brandColor ?? avatarColor(initial.gymId));
  const [bio, setBio] = useState({ en: initial.bioEn ?? '', ar: initial.bioAr ?? '' });
  const [instagram, setInstagram] = useState(initial.instagram ?? '');
  const [state, action, saving] = useActionState<ActionResult<PortalProfile> | null, FormData>(
    updateProfile,
    null,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();

  const upload = (image: 'cover' | 'logo', file: File | undefined) => {
    if (!file) return;
    startUpload(async () => {
      setUploadError(null);
      const result = await uploadProfileImage(image, file);
      if (result.ok) setProfile(result.data);
      else setUploadError(result.code);
    });
  };

  const name = locale === 'ar' ? profile.nameAr : profile.nameEn;
  const shownBio = (locale === 'ar' ? bio.ar : bio.en) || bio.en || bio.ar;

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        {!canEdit ? <Alert tone="info">{p.ownerOnly}</Alert> : null}
        <Card className="p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <ImagePicker
              label={p.cover}
              hint={p.coverHint}
              button={profile.coverUrl ? p.replace : p.upload}
              disabled={!canEdit || uploading}
              onPick={(file) => upload('cover', file)}
            />
            <ImagePicker
              label={p.logo}
              hint={p.logoHint}
              button={profile.logoUrl ? p.replace : p.upload}
              disabled={!canEdit || uploading}
              onPick={(file) => upload('logo', file)}
            />
          </div>
          {uploadError ? (
            <div className="mt-4">
              <Alert tone="error">{errorMessage(t, uploadError)}</Alert>
            </div>
          ) : null}
        </Card>

        <Card className="p-6">
          <form action={action} className="flex flex-col gap-5">
            <fieldset disabled={!canEdit || saving} className="flex flex-col gap-5">
              <Field label={p.bioEn} htmlFor="bioEn">
                <Textarea
                  id="bioEn"
                  name="bioEn"
                  dir="ltr"
                  maxLength={500}
                  value={bio.en}
                  onChange={(e) => setBio({ ...bio, en: e.target.value })}
                />
              </Field>
              <Field label={p.bioAr} htmlFor="bioAr">
                <Textarea
                  id="bioAr"
                  name="bioAr"
                  dir="rtl"
                  lang="ar"
                  maxLength={500}
                  value={bio.ar}
                  onChange={(e) => setBio({ ...bio, ar: e.target.value })}
                />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={p.instagram} htmlFor="instagram">
                  <Input
                    id="instagram"
                    name="instagram"
                    dir="ltr"
                    placeholder="@yourgym"
                    maxLength={31}
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                  />
                </Field>
                <Field label={p.brandColor} htmlFor="brandColor">
                  <div className="flex items-center gap-3">
                    <input
                      id="brandColor"
                      name="brandColor"
                      type="color"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="h-11 w-14 cursor-pointer rounded-md border border-line bg-surface p-1"
                    />
                    <span className="num text-sm text-ink-2" dir="ltr">
                      {brand.toUpperCase()}
                    </span>
                  </div>
                </Field>
              </div>
            </fieldset>
            {state && !state.ok ? <Alert tone="error">{errorMessage(t, state.code)}</Alert> : null}
            {state?.ok ? <Alert tone="success">{t.common.saved}</Alert> : null}
            {canEdit ? (
              <div>
                <Button type="submit" disabled={saving}>
                  {saving ? t.common.loading : t.common.save}
                </Button>
              </div>
            ) : null}
          </form>
        </Card>
      </div>

      {/* Live preview of the app's gym header */}
      <aside aria-label={p.preview} className="xl:sticky xl:top-8 xl:self-start">
        <p className="mb-3 text-sm font-medium text-ink-2">{p.preview}</p>
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-card)]">
          <div
            className="h-32 bg-cover bg-center"
            style={{
              backgroundImage: profile.coverUrl
                ? `url(${mediaUrl(profile.coverUrl)})`
                : `linear-gradient(135deg, #0C1412, #1C2622 55%, ${brand})`,
            }}
          />
          <div className="px-5 pb-5">
            <div className="-mt-10 flex items-end justify-between">
              <div
                className="grid h-20 w-20 place-items-center overflow-hidden rounded-full border-4 border-surface text-2xl font-bold text-white"
                style={{ background: brand }}
              >
                {profile.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- media is served by the API host
                  <img
                    src={mediaUrl(profile.logoUrl)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  name.charAt(0)
                )}
              </div>
              <span
                className="rounded-md px-4 py-2 text-sm font-semibold text-obsidian"
                style={{ background: brand }}
              >
                + {p.follow}
              </span>
            </div>
            <p className="mt-3 text-lg font-bold">{name}</p>
            {instagram ? (
              <p className="text-sm text-ink-3" dir="ltr">
                @{instagram.replace(/^@+/, '')}
              </p>
            ) : null}
            {shownBio ? <p className="mt-2 line-clamp-3 text-sm text-ink-2">{shownBio}</p> : null}
          </div>
        </div>
      </aside>
    </div>
  );
}

function ImagePicker({
  label,
  hint,
  button,
  disabled,
  onPick,
}: {
  readonly label: string;
  readonly hint: string;
  readonly button: string;
  readonly disabled: boolean;
  readonly onPick: (file: File | undefined) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-1 text-xs text-ink-3">{hint}</p>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          onPick(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <Button
        variant="secondary"
        size="sm"
        className="mt-3"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {button}
      </Button>
    </div>
  );
}
