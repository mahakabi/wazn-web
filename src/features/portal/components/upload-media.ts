import { type GymPost, type PortalProfile } from '../api/portal-types';

export type UploadResult<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly code: string };

async function post<T>(url: string, form: FormData): Promise<UploadResult<T>> {
  try {
    const response = await fetch(url, { method: 'POST', body: form });
    const body = (await response.json()) as T & { code?: string };
    return response.ok ? { ok: true, data: body } : { ok: false, code: body.code ?? 'UNKNOWN' };
  } catch {
    return { ok: false, code: 'UNKNOWN' };
  }
}

export function uploadProfileImage(
  image: 'cover' | 'logo',
  file: File,
): Promise<UploadResult<PortalProfile>> {
  const form = new FormData();
  form.append('file', file);
  return post(`/api/portal/profile/${image}`, form);
}

export function uploadPost(form: FormData): Promise<UploadResult<GymPost>> {
  return post('/api/portal/posts', form);
}

const POSTER_AT_SECONDS = 0.8;
const POSTER_QUALITY = 0.85;

/** Grabs a frame near the start of a video, in the browser, as the reel's poster (JPEG). */
export function capturePoster(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;
    const fail = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the video'));
    };
    video.onerror = fail;
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(POSTER_AT_SECONDS, (video.duration || 1) / 2);
    };
    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve(blob);
          else fail();
        },
        'image/jpeg',
        POSTER_QUALITY,
      );
    };
  });
}
