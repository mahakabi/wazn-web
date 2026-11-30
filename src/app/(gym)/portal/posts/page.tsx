import { visiblePosts } from '@/lib/features';
import { getPosts } from '@/features/portal/api/portal-api';
import { PageHeader } from '@/features/portal/components/page-header';
import { PostsManager } from '@/features/portal/components/posts-manager';
import { requirePermission } from '@/features/portal/lib/portal-session';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export default async function PostsPage() {
  await requirePermission('MANAGE_POSTS');
  const [{ t, locale }, posts] = await Promise.all([
    getDictionary(),
    getPosts().then(visiblePosts),
  ]);
  return (
    <>
      <PageHeader title={t.portal.posts.title} subtitle={t.portal.posts.subtitle} />
      <PostsManager posts={posts} t={t} locale={locale} />
    </>
  );
}
