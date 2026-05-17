import { ProjectMetadata, RepositoryConfig } from "@/types/project";
import matter from "gray-matter";

const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_RAW_BASE = "https://raw.githubusercontent.com";

/**
 * Fetch .project-metadata.mdx from a GitHub repository
 *
 * @param owner - GitHub username/organization
 * @param repo - Repository name
 * @param branch - Branch name (default: "main")
 * @returns ProjectMetadata with parsed frontmatter and markdown content
 */
export async function fetchProjectMetadata(
  owner: string,
  repo: string,
  branch: string = "main",
): Promise<ProjectMetadata | null> {
  try {
    // Try to fetch .project-metadata.mdx file
    const url = `${GITHUB_RAW_BASE}/${owner}/${repo}/${branch}/.project-metadata.mdx`;

    const response = await fetch(url, {
      headers: process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {},
      next: { revalidate: 3600, tags: [`project-${owner}-${repo}`] }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error(
        `Failed to fetch metadata for ${owner}/${repo}: ${response.status}`,
      );
      return null;
    }

    const content = await response.text();
    const { data, content: markdown } = matter(content);

    // Add repository URL if not present
    if (!data.repository) {
      data.repository = `https://github.com/${owner}/${repo}`;
    }

    // Process images to use raw GitHub URLs
    if (data.images) {
      if (data.images.cover && !data.images.cover.startsWith("http")) {
        data.images.cover = `${GITHUB_RAW_BASE}/${owner}/${repo}/${branch}/${data.images.cover}`;
      }
      if (data.images.gallery) {
        data.images.gallery = data.images.gallery.map((img: string) =>
          img.startsWith("http")
            ? img
            : `${GITHUB_RAW_BASE}/${owner}/${repo}/${branch}/${img}`,
        );
      }
    }

    return {
      ...data,
      markdown,
    } as ProjectMetadata;
  } catch (error) {
    console.error(`Error fetching metadata for ${owner}/${repo}:`, error);
    return null;
  }
}

/**
 * Fetch metadata for multiple repositories
 *
 * @param repos - Array of repository configurations
 * @returns Array of ProjectMetadata (filtered for successful fetches)
 */
export async function fetchMultipleProjects(
  repos: RepositoryConfig[],
): Promise<ProjectMetadata[]> {
  const promises = repos.map(({ owner, repo }) =>
    fetchProjectMetadata(owner, repo),
  );

  const results = await Promise.allSettled(promises);

  return results
    .filter(
      (result): result is PromiseFulfilledResult<ProjectMetadata> =>
        result.status === "fulfilled" && result.value !== null,
    )
    .map((result) => result.value);
}

/**
 * Fetch project images from proj-images/ directory
 *
 * @param owner - GitHub username/organization
 * @param repo - Repository name
 * @param branch - Branch name (default: "main")
 * @returns Array of image URLs from proj-images directory
 */
export async function fetchProjectImages(
  owner: string,
  repo: string,
  branch: string = "main",
): Promise<string[]> {
  try {
    const url = `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/proj-images?ref=${branch}`;

    const response = await fetch(url, {
      headers: process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {},
      next: { revalidate: 3600, tags: [`project-${owner}-${repo}`] },
    });

    if (!response.ok) {
      console.error(
        `Failed to fetch images for ${owner}/${repo}: ${response.status}`,
      );
      return [];
    }

    const files = await response.json();

    // Filter for image files and get their raw URLs
    return files
      .filter((file: any) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file.name))
      .map(
        (file: any) =>
          `${GITHUB_RAW_BASE}/${owner}/${repo}/${branch}/proj-images/${file.name}`,
      );
  } catch (error) {
    console.error(`Error fetching images for ${owner}/${repo}:`, error);
    return [];
  }
}

/**
 * Fetch README content from a GitHub repository (fallback if no metadata file)
 *
 * @param owner - GitHub username/organization
 * @param repo - Repository name
 * @param branch - Branch name (default: "main")
 * @returns README content as string
 */
export async function fetchReadme(
  owner: string,
  repo: string,
  branch: string = "main",
): Promise<string | null> {
  try {
    const url = `${GITHUB_RAW_BASE}/${owner}/${repo}/${branch}/README.md`;

    const response = await fetch(url, {
      headers: process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {},
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return null;
    }

    return await response.text();
  } catch (error) {
    console.error(`Error fetching README for ${owner}/${repo}:`, error);
    return null;
  }
}
