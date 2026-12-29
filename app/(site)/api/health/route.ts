import { connection } from "next/server";

/**
 * GET /api/health — answers "is this site up?" for War Room's uptime pings.
 *
 * War Room finds this site through the "Live site" line in PROJECT_OVERVIEW.md.
 *
 * It's public, so keep secrets and internal details out of the response.
 */
export async function GET() {
  // Run on every request. A cached copy would keep saying "ok" after the server
  // behind it had stopped working. (`dynamic = "force-dynamic"` isn't allowed
  // with `cacheComponents`.)
  await connection();

  return Response.json(
    { status: "ok", time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
