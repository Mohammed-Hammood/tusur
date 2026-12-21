import { i18nRouter } from 'next-i18n-router';
import i18nConfig from '@/shared/i18n';
import { NextRequest } from 'next/server';

// i18n routing only — API proxying moved to next.config.js rewrites
export function proxy(request: NextRequest) {
  return i18nRouter(request, i18nConfig);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/images|_next/image|images/|icons|files|favicon.ico|favicon.svg).*)',
  ],
};
