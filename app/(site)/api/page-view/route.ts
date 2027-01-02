import { after } from 'next/server';
import { externalOrigin } from '@/lib/externalOrigin';
import { createRateLimiter } from '@/lib/rateLimit';
import { siteUrl } from '@/lib/siteUrl';
import { pageViewSchema, type PageView } from '@/lib/validation/pageView';
import { isWarRoomEnabled, reportPageView } from '@/lib/warRoom';

const MAX_BODY_BYTES = 4096;
const MAX_REFERRER = 512;
const MAX_USER_AGENT = 512;
const allowRequest = createRateLimiter(300);

/**
 * POST /api/page-view: passes one page view on to War Room, so the key stays on the server.
 *
 * It's public and has no sign-in, so it only takes requests from our own pages. It
 * always answers 204: the browser has no use for the reason a view was dropped.
 */
export async function POST(request: Request): Promise<Response> {
  if (isWarRoomEnabled() && isSameOrigin(request) && allowRequest(visitorIp(request))) {
    const view = await readPageView(request);
    if (view) after(() => reportPageView(view));
  }
  return new Response(null, { status: 204 });
}

function isSameOrigin({ headers }: Request): boolean {
  return headers.get('sec-fetch-site') === 'same-origin' || headers.get('origin') === siteUrl;
}

/** Vercel sets these headers itself, so visitors can't fake them there. */
function visitorIp({ headers }: Request): string {
  return headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',', 1)[0].trim() ?? 'unknown';
}

async function readPageView(request: Request): Promise<PageView | null> {
  const { headers } = request;
  if (Number(headers.get('content-length')) > MAX_BODY_BYTES) return null;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > MAX_BODY_BYTES) return null;
    const { data } = pageViewSchema.safeParse(JSON.parse(body));
    if (!data) return null;
    const referrer = externalOrigin(data.referrer, [siteUrl, headers.get('origin')]);
    return {
      ...data,
      referrer: referrer.length <= MAX_REFERRER ? referrer : '',
      user_agent: (headers.get('user-agent') ?? '').slice(0, MAX_USER_AGENT),
    };
  } catch {
    return null; // not JSON, or the visitor left before it arrived
  }
}
