import { i18nRouter } from 'next-i18n-router';
import i18nConfig from '@/shared/i18n';
import { isBlockedBot } from '@/shared/lib/blocked-bots';
import { limitedBot, secondsToWait } from '@/shared/lib/limited-bots';
import { NextRequest, NextResponse } from 'next/server';

// i18n routing (API proxying is in the rewrites of next.config.js)
export function proxy(request: NextRequest) {
  // crawlers that cost a lot and bring no visitors (the list says why)
  if (isBlockedBot(request.headers.get('user-agent'))) {
    return new NextResponse('Forbidden: see /robots.txt', { status: 403 });
  }
  // bots that must wait between two pages (the list says which, how long and why)
  const bot = limitedBot(request.headers.get('user-agent'));
  const wait = bot && secondsToWait(bot);
  if (wait) {
    return new NextResponse('Too many requests: see the Crawl-delay in /robots.txt', {
      status: 429,
      headers: { 'Retry-After': String(wait) },
    });
  }
  return i18nRouter(request, i18nConfig);
}

export const config = {
  matcher: [
    // robots.txt and the sitemaps live outside the languages' pages: no language prefix is added to them
    '/((?!api|_next/static|_next/images|_next/image|images/|icons|files|sounds/|favicon.ico|favicon.svg|robots.txt|sitemaps/).*)',
  ],
};
