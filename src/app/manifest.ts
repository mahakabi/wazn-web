import { type MetadataRoute } from 'next';

/** Site metadata and icons for browsers (tabs, bookmarks). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Wazn',
    short_name: 'Wazn',
    description: 'Know the real price of every gym before you join.',
    start_url: '/gyms',
    display: 'browser',
    background_color: '#F4F7F5',
    theme_color: '#0C1412',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
