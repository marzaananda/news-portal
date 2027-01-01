// backend/src/modules/auth/utils/cookie.util.ts
import { CookieOptions, Response } from 'express';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

const isProd = process.env.NODE_ENV === 'production';

// Di lokal (HTTP): sameSite 'lax', secure false.
// Di production lintas domain (Vercel -> Render): sameSite 'none', secure true.
// Jika nanti pakai custom domain/proxy same-origin, set COOKIE_SAME_SITE=lax di .env.
const sameSite: CookieOptions['sameSite'] =
  (process.env.COOKIE_SAME_SITE as CookieOptions['sameSite']) ||
  (isProd ? 'none' : 'lax');

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd || sameSite === 'none',
  sameSite,
};

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
) {
  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...baseCookieOptions,
    path: '/',
    maxAge: 15 * 60 * 1000, // 15 menit
  });

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...baseCookieOptions,
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
  });
}

export function clearAuthCookies(res: Response) {
  res.clearCookie(ACCESS_TOKEN_COOKIE, {
    ...baseCookieOptions,
    path: '/',
  });

  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    ...baseCookieOptions,
    path: '/api/auth',
  });
}