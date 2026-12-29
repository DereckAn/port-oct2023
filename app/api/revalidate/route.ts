import { GITHUB_OWNER, PROJECTS_TAG } from "@/libs/github-fetcher";
import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { after, NextRequest, NextResponse } from "next/server";

const fail = (status: number, error: string) =>
  NextResponse.json({ error }, { status });

const sha256 = (text: string) => createHash("sha256").update(text).digest();

/**
 * POST /api/revalidate
 *
 * Called by the sync-portfolio.yml workflow of each project: /projects
 * only updates here and on a deploy.
 *
 * Authorization: Bearer <PORTFOLIO_API_KEY>
 * { "metadata": { "repository": { "owner": "DereckAn", "name": "repo" } } }
 *
 * The rest of the payload is ignored: the page reads the data from GitHub.
 */
export async function POST(request: NextRequest) {
  const expectedKey = process.env.PORTFOLIO_API_KEY;
  if (!expectedKey) return fail(500, "PORTFOLIO_API_KEY is not set");

  const key = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!key || !timingSafeEqual(sha256(key), sha256(expectedKey))) {
    return fail(401, "Missing or invalid API key");
  }

  const payload = await request.json().catch(() => null);
  const { owner, name } = payload?.metadata?.repository ?? {};
  if (
    typeof owner !== "string" ||
    typeof name !== "string" ||
    !/^(?!\.{1,2}$)[\w.-]{1,100}$/.test(name)
  ) {
    return fail(400, "Missing or invalid metadata.repository");
  }
  if (owner.toLowerCase() !== GITHUB_OWNER.toLowerCase()) {
    return fail(403, "Unknown repository owner");
  }

  // Also keeps the last good page when GitHub is down.
  const token = process.env.GITHUB_TOKEN;
  const repo = await fetch(
    `https://api.github.com/repos/${GITHUB_OWNER}/${name}`,
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  )
    .then(async (response) =>
      response.ok || response.status === 404
        ? { isPublic: response.ok && (await response.json()).private === false }
        : null,
    )
    .catch(() => null);

  if (!repo) return fail(502, "Could not check the repository on GitHub");

  // Also for a repo that is gone or now private, so its card goes away.
  revalidateTag(PROJECTS_TAG);
  // Build the new page now. Until then there is no page to fall back on if
  // GitHub goes down.
  after(() =>
    fetch(new URL("/projects", request.nextUrl.origin), {
      cache: "no-store",
    }).catch((error) => console.error("Could not refresh /projects:", error)),
  );
  if (!repo.isPublic) return fail(404, "Public repository not found");

  return NextResponse.json({ success: true, repository: name });
}
