import { forwardUpload } from '@/features/portal/lib/forward-upload';

export function POST(request: Request) {
  return forwardUpload(request, '/v1/gym/posts');
}
