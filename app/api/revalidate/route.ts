import { RevalidatePayload } from "@/types/project";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

/**
 * API Route: /api/revalidate
 *
 * Receives webhooks from GitHub Actions to trigger on-demand ISR revalidation
 *
 * Expected payload:
 * {
 *   "repository": {
 *     "owner": "username",
 *     "name": "repo-name"
 *   }
 * }
 *
 * Security: Validates API key from Authorization header
 */
export async function POST(request: NextRequest) {
  try {
    // Validate API key
    const authHeader = request.headers.get("authorization");
    const expectedKey = process.env.PORTFOLIO_API_KEY;

    if (!expectedKey) {
      console.error("PORTFOLIO_API_KEY environment variable not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 },
      );
    }

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Missing or invalid authorization header" },
        { status: 401 },
      );
    }

    const providedKey = authHeader.substring(7); // Remove "Bearer " prefix

    if (providedKey !== expectedKey) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }

    // Parse payload
    const payload: RevalidatePayload = await request.json();

    if (!payload.repository?.owner || !payload.repository?.name) {
      return NextResponse.json(
        { error: "Invalid payload: missing repository information" },
        { status: 400 },
      );
    }

    const { owner, name } = payload.repository;

    console.log(`Revalidating pages for repository: ${owner}/${name}`);

    // Revalidate relevant paths
    const pathsToRevalidate = [
      "/work",
      "/projects",
      "/gitprojects",
      `/work/${name}`,
      `/projects/${name}`,
    ];

    // Bust the fetch cache for this specific repo
    revalidateTag(`project-${owner}-${name}`);
    console.log(`✓ Revalidated tag: project-${owner}-${name}`);

    // Revalidate all paths
    for (const path of pathsToRevalidate) {
      try {
        revalidatePath(path);
        console.log(`✓ Revalidated: ${path}`);
      } catch (error) {
        console.error(`Failed to revalidate ${path}:`, error);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: `Revalidated pages for ${owner}/${name}`,
        revalidated: pathsToRevalidate,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Revalidation error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

// Prevent caching of this API route
export const dynamic = "force-dynamic";
