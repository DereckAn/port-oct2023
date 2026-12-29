import matter from "gray-matter";
import { unstable_cache } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export const GITHUB_OWNER = "DereckAn";
export const PROJECTS_TAG = "github-projects";

export interface GitProject {
  name: string;
  title: string;
  category: string;
  type: "featured" | "small";
  cover: string | null;
  href: string;
}

export interface RepoNode {
  name: string;
  url: string;
  isPrivate: boolean;
  metadata: { text?: string | null } | null;
  images: { entries?: { name: string }[] } | null;
}

// HEAD is the default branch of each repo, whatever its name.
// ponytail: first 100 public repos by last push, add paging when there are more
const QUERY = `query($owner: String!) {
  repositoryOwner(login: $owner) {
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        name
        url
        isPrivate
        metadata: object(expression: "HEAD:.project-metadata.mdx") { ... on Blob { text } }
        images: object(expression: "HEAD:proj-images") { ... on Tree { entries { name } } }
      }
    }
  }
}`;

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "";

/** The cover named in the metadata may not exist, so pick from the real files. */
function findCover(repo: RepoNode, cover: unknown): string | null {
  const files = (repo.images?.entries ?? [])
    .map((entry) => entry.name)
    .filter((name) => /\.(jpe?g|png|gif|webp|avif|svg)$/i.test(name));
  const wanted = isText(cover) ? cover.split("/").pop() : undefined;
  const file =
    files.find((name) => name === wanted) ??
    files.find((name) => /^cover\./i.test(name)) ??
    files[0];

  return file
    ? `https://raw.githubusercontent.com/${GITHUB_OWNER}/${repo.name}/HEAD/proj-images/${encodeURIComponent(file)}`
    : null;
}

/** Returns null for a repo that is private, not initialized or has broken metadata. */
export function parseProject(repo: RepoNode | null): GitProject | null {
  if (!repo || repo.isPrivate !== false || !repo.metadata?.text) return null;

  try {
    const { data } = matter(repo.metadata.text, {
      // gray-matter runs "---js" frontmatter as code by default
      engines: { javascript: () => ({}) },
    });
    const { title, category, type, demo, images } = data;

    if (
      !isText(title) ||
      !isText(category) ||
      (type !== "featured" && type !== "small")
    ) {
      console.error(`Invalid .project-metadata.mdx in ${repo.name}`);
      return null;
    }

    return {
      name: repo.name,
      title,
      category,
      type,
      cover: findCover(repo, images?.cover),
      href: isText(demo) && /^https?:\/\//i.test(demo) ? demo : repo.url,
    };
  } catch (error) {
    console.error(`Broken .project-metadata.mdx in ${repo.name}:`, error);
    return null;
  }
}

// Kept until a sync clears the tag. Each deploy starts with fresh data.
const fetchRepos = unstable_cache(
  async (): Promise<(RepoNode | null)[]> => {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
      body: JSON.stringify({
        query: QUERY,
        variables: { owner: GITHUB_OWNER },
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);

    const { data, errors } = await response.json();
    const nodes = data?.repositoryOwner?.repositories?.nodes;
    if (!nodes) {
      throw new Error(`GitHub sent no repos: ${JSON.stringify(errors)}`);
    }
    return nodes;
  },
  [PROJECTS_TAG, process.env.VERCEL_DEPLOYMENT_ID ?? ""],
  { tags: [PROJECTS_TAG], revalidate: false },
);

// Used when GitHub fails during a build: makes the page try again in 5 minutes.
const retrySoon = unstable_cache(async () => [], ["build-without-github"], {
  revalidate: 300,
});

/** Every initialized public repo, featured first. */
export async function getProjects(): Promise<GitProject[]> {
  if (!process.env.GITHUB_TOKEN) {
    console.warn("GITHUB_TOKEN is not set, GitHub projects are not shown");
    return [];
  }

  try {
    const projects = (await fetchRepos())
      .map(parseProject)
      .filter((project): project is GitProject => project !== null);
    return [
      ...projects.filter((project) => project.type === "featured"),
      ...projects.filter((project) => project.type === "small"),
    ];
  } catch (error) {
    // A failed refresh must throw: Next.js then keeps the last good page.
    // The build has no last page, so it goes on without the GitHub projects.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.error("Could not read the GitHub projects:", error);
    return retrySoon();
  }
}
