import { blogs, featureworkpagefull } from "@/assets/constants";
import { getRepositoriesByType } from "@/data/repositories";
import { FeaturedProject, SmallProject } from "@/types/project";
import { fetchMultipleProjects, fetchProjectImages } from "./github-fetcher";
import { getTechnologyIcons } from "./tech-icons";

/**
 * Fetch featured projects from GitHub and merge with fallback data
 *
 * Uses ISR caching strategy for optimal performance
 */
export async function getFeaturedProjects(): Promise<FeaturedProject[]> {
  try {
    const repos = getRepositoriesByType("featured");

    if (repos.length === 0) {
      console.log("No featured repositories configured, using static data");
      return featureworkpagefull;
    }

    const githubProjects = await fetchMultipleProjects(repos);

    if (githubProjects.length === 0) {
      console.log("Failed to fetch GitHub projects, using static data");
      return featureworkpagefull;
    }

    // Transform GitHub metadata to FeaturedProject format
    const transformedProjects: FeaturedProject[] = await Promise.all(
      githubProjects.map(async (metadata) => {
        // Fetch additional images from proj-images folder
        const repoInfo = repos.find((r) =>
          metadata.repository?.includes(r.repo),
        );
        const images = repoInfo
          ? await fetchProjectImages(repoInfo.owner, repoInfo.repo)
          : [];

        // Extract description from markdown (first two paragraphs)
        const paragraphs =
          metadata.markdown
            ?.split("\n\n")
            .filter((p) => p.trim() && !p.startsWith("#"))
            .slice(0, 2) || [];

        return {
          slug: repoInfo?.repo || "",
          title: metadata.title,
          category: metadata.category,
          imageC: metadata.images?.cover || images[0] || "",
          href: metadata.demo || metadata.repository || "#",
          description:
            paragraphs.length > 0
              ? paragraphs
              : ["Project description not available"],
          details: [
            metadata.industry ? `Industry: ${metadata.industry}` : "",
            metadata.timeline ? `Timeline: ${metadata.timeline}` : "",
            metadata.category,
          ].filter(Boolean),
          imageR: images[1] || metadata.images?.gallery?.[0] || "",
          responsabiliteies: metadata.details || [],
          technologies: getTechnologyIcons(metadata.technologies),
          imageP: images[2] || metadata.images?.gallery?.[1] || "",
          challenge:
            metadata.markdown
              ?.split("## Challenges")[1]
              ?.split("##")[0]
              ?.trim() || "Technical challenges information not available",
          outcome:
            metadata.markdown
              ?.split("## Outcomes")[1]
              ?.split("##")[0]
              ?.trim() || "Project outcomes information not available",
          imageBR: images[3] || metadata.images?.gallery?.[2] || "",
          imageBL: images[4] || metadata.images?.gallery?.[3] || "",
        };
      }),
    );

    // Merge with static data (GitHub projects first, then fallbacks)
    return [...transformedProjects, ...featureworkpagefull];
  } catch (error) {
    console.error("Error fetching featured projects:", error);
    return featureworkpagefull;
  }
}

/**
 * Fetch small projects from GitHub and merge with fallback data
 *
 * Uses ISR caching strategy for optimal performance
 */
export async function getSmallProjects(): Promise<SmallProject[]> {
  try {
    const repos = getRepositoriesByType("small");

    if (repos.length === 0) {
      console.log("No small repositories configured, using static data");
      return blogs;
    }

    const githubProjects = await fetchMultipleProjects(repos);

    if (githubProjects.length === 0) {
      console.log("Failed to fetch GitHub projects, using static data");
      return blogs;
    }

    // Transform GitHub metadata to SmallProject format
    const transformedProjects: SmallProject[] = await Promise.all(
      githubProjects.map(async (metadata) => {
        // Fetch additional images from proj-images folder
        const repoInfo = repos.find((r) =>
          metadata.repository?.includes(r.repo),
        );
        const images = repoInfo
          ? await fetchProjectImages(repoInfo.owner, repoInfo.repo)
          : [];

        // Extract features from markdown
        const features =
          metadata.markdown
            ?.split("## Key Features")[1]
            ?.split("##")[0]
            ?.split("\n")
            .filter((line) => line.trim().startsWith("-"))
            .map((line) => line.replace(/^-\s*/, "").trim()) || [];

        // Extract description paragraphs
        const paragraphs =
          metadata.markdown
            ?.split("\n\n")
            .filter((p) => p.trim() && !p.startsWith("#"))
            .slice(0, 2) || [];

        return {
          slug: repoInfo?.repo || "",
          title: metadata.title,
          category: metadata.category,
          image: metadata.images?.cover || images[0] || "",
          age: metadata.age || "Recently updated",
          descriptions:
            paragraphs.length > 0
              ? paragraphs
              : ["Project description not available"],
          subtitles: metadata.details || [],
          lista: features.length > 0 ? features : metadata.technologies,
          images: metadata.images?.gallery || images.slice(1) || [],
          href: metadata.repository || "#",
        };
      }),
    );

    // Merge with static data (GitHub projects first, then fallbacks)
    return [...transformedProjects, ...blogs];
  } catch (error) {
    console.error("Error fetching small projects:", error);
    return blogs;
  }
}

/**
 * Get a specific featured project by title/slug
 */
export async function getFeaturedProjectBySlug(
  slug: string,
): Promise<FeaturedProject | null> {
  const projects = await getFeaturedProjects();
  return (
    projects.find(
      (p) => (p.slug || p.title.toLowerCase().replace(/\s+/g, "-")) === slug.toLowerCase(),
    ) || null
  );
}

/**
 * Get a specific small project by title/slug
 */
export async function getSmallProjectBySlug(
  slug: string,
): Promise<SmallProject | null> {
  const projects = await getSmallProjects();
  return (
    projects.find(
      (p) => (p.slug || p.title.toLowerCase().replace(/\s+/g, "-")) === slug.toLowerCase(),
    ) || null
  );
}
