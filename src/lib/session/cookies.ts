/** httpOnly cookies holding the API session (never readable by page scripts). */
export const ACCESS_COOKIE = 'wazn_at';
export const REFRESH_COOKIE = 'wazn_rt';

export interface SessionTokens {
  readonly accessToken: string;
  readonly accessTokenExpiresIn: number;
  readonly refreshToken: string;
  readonly refreshTokenExpiresAt: string;
}

export interface CookieSpec {
  readonly name: string;
  readonly value: string;
  readonly options: {
    httpOnly: true;
    secure: boolean;
    sameSite: 'lax';
    path: '/';
    maxAge: number;
  };
}

/** The two cookies for a fresh session, shared by sign-in, the proxy and route handlers. */
export function sessionCookies(tokens: SessionTokens, now: Date, secure: boolean): CookieSpec[] {
  const base = { httpOnly: true, secure, sameSite: 'lax', path: '/' } as const;
  const refreshSeconds = Math.max(
    0,
    Math.floor((new Date(tokens.refreshTokenExpiresAt).getTime() - now.getTime()) / 1000),
  );
  return [
    {
      name: ACCESS_COOKIE,
      value: tokens.accessToken,
      options: { ...base, maxAge: tokens.accessTokenExpiresIn },
    },
    {
      name: REFRESH_COOKIE,
      value: tokens.refreshToken,
      options: { ...base, maxAge: refreshSeconds },
    },
  ];
}
