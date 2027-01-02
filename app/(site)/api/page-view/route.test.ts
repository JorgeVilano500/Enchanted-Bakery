import { beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'test-key-not-real';
const SITE = 'https://bakery.example.com';

/** Work the route leaves for after the response. */
const afterResponse: (() => Promise<void>)[] = [];
vi.mock('next/server', () => ({ after: (task: () => Promise<void>) => afterResponse.push(task) }));

const warRoom = vi.fn<typeof fetch>();
let logs: unknown[][];

const validView = {
  page: '/contact',
  referrer: 'https://www.google.com/search?q=cakes',
  session_id: '3f0c8f4e-0000-4000-8000-000000000000',
  is_new_visitor: true,
  load_time: 840,
  screen_width: 390,
};

beforeEach(() => {
  afterResponse.length = 0;
  warRoom.mockReset().mockResolvedValue(new Response(null, { status: 202 }));
  logs = [];
  for (const method of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, method).mockImplementation((...args) => void logs.push(args));
  }
  vi.stubGlobal('fetch', warRoom);
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', SITE);
  vi.stubEnv('VERCEL_ENV', 'production');
  vi.stubEnv('WAR_ROOM_INGEST_KEY', KEY);
  vi.stubEnv('WAR_ROOM_INGEST_URL', '');
  vi.stubEnv('WAR_ROOM_TRACK_IN_DEV', '');
  vi.stubEnv('IP_HASH_SALT', 'test-salt');
  vi.resetModules(); // a fresh rate limit, and the site address above
});

async function post(body: unknown, headers: Record<string, string> = {}) {
  const { POST } = await import('./route');
  const response = await POST(
    new Request(`${SITE}/api/page-view`, {
      method: 'POST',
      headers: { 'sec-fetch-site': 'same-origin', 'user-agent': 'Test Browser', 'x-real-ip': '192.0.2.1', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
  expect(response.status).toBe(204);
  expect(warRoom, 'the visitor never waits for War Room').not.toHaveBeenCalled();
  return response;
}

async function finishAfterResponse() {
  for (const task of afterResponse.splice(0)) await task();
}

/** Posts a view and returns what War Room received, or null. */
async function sentFor(body: unknown, headers?: Record<string, string>) {
  warRoom.mockClear();
  await post(body, headers);
  await finishAfterResponse();
  const call = warRoom.mock.calls[0];
  return call ? JSON.parse(String(call[1]?.body)) : null;
}

describe('what War Room receives', () => {
  it('sends the contract fields, with the key in the header', async () => {
    expect(await sentFor(validView)).toEqual({
      ...validView,
      referrer: 'https://www.google.com',
      user_agent: 'Test Browser',
    });
    const [url, init] = warRoom.mock.calls[0];
    expect(url).toBe('https://javajarvis.netlify.app/api/ingest/page-view');
    expect(init).toMatchObject({ method: 'POST', cache: 'no-store', headers: { Authorization: `Bearer ${KEY}` } });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it.each(['/contact?email=someone@example.com', '/contact#form', '/contact?a=1#form'])(
    'strips the query and hash from %s',
    async (page) => {
      expect(await sentFor({ ...validView, page })).toMatchObject({ page: '/contact' });
    },
  );

  it.each([
    ['https://www.google.com/search?q=private', 'https://www.google.com'],
    [`${SITE}/about`, ''],
    ['android-app://com.example.app/', ''],
    ['not a url', ''],
    [`https://${'a'.repeat(520)}.com/`, ''],
    ['', ''],
  ])('turns the referrer %s into "%s"', async (referrer, expected) => {
    expect(await sentFor({ ...validView, referrer })).toMatchObject({ referrer: expected });
  });

  it('takes the browser name from the request, shortened, and ignores extra fields', async () => {
    const body = { ...validView, user_agent: 'forged', site: 'another-site', email: 'someone@example.com' };
    const sent = await sentFor(body, { 'user-agent': 'x'.repeat(600) });
    expect(sent.user_agent).toBe('x'.repeat(512));
    expect(sent).not.toHaveProperty('site');
    expect(sent).not.toHaveProperty('email');
  });
});

describe('what gets dropped', () => {
  it.each([
    ['cross-site', { 'sec-fetch-site': 'cross-site', origin: 'https://evil.example' }],
    ['a sibling domain', { 'sec-fetch-site': 'same-site' }],
    ['no browser headers', { 'sec-fetch-site': '' }],
  ])('drops requests from %s', async (_name, headers) => {
    expect(await sentFor(validView, headers)).toBeNull();
  });

  it('accepts our own Origin from browsers without Sec-Fetch-Site', async () => {
    expect(await sentFor(validView, { 'sec-fetch-site': '', origin: SITE })).not.toBeNull();
  });

  it.each([
    ['text that is not JSON', 'hello'],
    ['null', null],
    ['no session ID', { ...validView, session_id: undefined }],
    ['an empty session ID', { ...validView, session_id: '' }],
    ['a long session ID', { ...validView, session_id: 'x'.repeat(65) }],
    ['a page that is not a path', { ...validView, page: 'https://evil.example/' }],
    ['a long page', { ...validView, page: `/${'x'.repeat(300)}` }],
    ['a text load time', { ...validView, load_time: '840' }],
    ['a negative load time', { ...validView, load_time: -1 }],
    ['a zero screen width', { ...validView, screen_width: 0 }],
    ['a body over 4 KB', { ...validView, padding: 'x'.repeat(5000) }],
  ])("doesn't send %s", async (_name, body) => {
    expect(await sentFor(body)).toBeNull();
  });

  it("doesn't send without a key", async () => {
    vi.stubEnv('WAR_ROOM_INGEST_KEY', '');
    expect(await sentFor(validView)).toBeNull();
  });

  it.each(['preview', 'development', ''])("doesn't send when VERCEL_ENV is '%s'", async (env) => {
    vi.stubEnv('VERCEL_ENV', env);
    expect(await sentFor(validView)).toBeNull();
    vi.stubEnv('WAR_ROOM_TRACK_IN_DEV', '1');
    expect(await sentFor(validView)).not.toBeNull();
  });

  it('allows 300 views an hour per visitor', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      for (let i = 0; i < 300; i++) await post(validView);
      expect(afterResponse).toHaveLength(300);
      await post(validView);
      expect(afterResponse).toHaveLength(300);
      await post(validView, { 'x-real-ip': '192.0.2.2' });
      expect(afterResponse).toHaveLength(301);
      vi.advanceTimersByTime(60 * 60 * 1000);
      await post(validView);
      expect(afterResponse).toHaveLength(302);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('when War Room has a problem', () => {
  it.each([400, 401, 404, 429, 500])('logs only the status for a %i, and never retries', async (status) => {
    warRoom.mockResolvedValue(new Response(`rejected ${KEY}`, { status }));
    await post(validView);
    await finishAfterResponse();
    expect(warRoom).toHaveBeenCalledTimes(1);
    expect(logs).toEqual([[`[war-room] page view not recorded: ${status}`]]);
  });

  it('survives a timeout without logging the key', async () => {
    warRoom.mockRejectedValue(new DOMException(`timed out with ${KEY}`, 'TimeoutError'));
    await post(validView);
    await expect(finishAfterResponse()).resolves.toBeUndefined();
    expect(warRoom).toHaveBeenCalledTimes(1);
    expect(logs).toHaveLength(1);
    expect(JSON.stringify(logs)).not.toContain(KEY);
  });
});
