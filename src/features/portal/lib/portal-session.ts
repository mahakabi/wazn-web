import 'server-only';
import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api/api-error';
import { getPortalContext } from '../api/portal-api';
import { type PortalContext, type PortalPermission } from '../api/portal-types';

/** The caller's portal context, or a redirect to sign-in. Null: signed in but not staff. */
export async function loadPortalContext(): Promise<PortalContext | null> {
  try {
    return await getPortalContext();
  } catch (error) {
    if (error instanceof ApiError && (error.code === 'NOT_GYM_STAFF' || error.status === 403)) {
      return null;
    }
    if (error instanceof ApiError && error.status === 401) redirect('/login');
    throw error;
  }
}

/** For pages: the context if the role has [permission], otherwise the role's home. */
export async function requirePermission(permission: PortalPermission): Promise<PortalContext> {
  const context = await loadPortalContext();
  if (context === null) redirect('/portal');
  if (!context.permissions.includes(permission)) {
    redirect(context.permissions.includes('VIEW_OVERVIEW') ? '/portal' : '/portal/check-in');
  }
  return context;
}
