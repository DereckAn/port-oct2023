import { RepositoryConfig } from "@/types/project";

/**
 * Static list of GitHub repositories to display in the portfolio
 *
 * Add your project repositories here with their metadata:
 * - owner: GitHub username/organization
 * - repo: Repository name
 * - type: "featured" for Work page (detailed), "small" for Projects page (showcase)
 * - enabled: Set to false to temporarily hide a project
 *
 * Make sure each repository contains:
 * - .project-metadata.mdx file with proper frontmatter
 * - proj-images/ folder with project images
 */
export const repositories: RepositoryConfig[] = [
  // Featured Projects (Work Page - Detailed Case Studies)
  {
    owner: "DereckAn",
    repo: "alleviare",
    type: "featured",
    enabled: true,
  },
  {
    owner: "DereckAn",
    repo: "protein-house-admin",
    type: "featured",
    enabled: true,
  },

  // Small Projects (Projects Page - Quick Showcases)
  {
    owner: "DereckAn",
    repo: "gomoku-game",
    type: "small",
    enabled: true,
  },
  {
    owner: "DereckAn",
    repo: "expense-tracker",
    type: "small",
    enabled: true,
  },

  // Example: Disabled project (won't be fetched or displayed)
  // {
  //   owner: "DereckAn",
  //   repo: "old-project",
  //   type: "small",
  //   enabled: false,
  // },
];

/**
 * Helper to get enabled repositories by type
 */
export function getRepositoriesByType(
  type: "featured" | "small"
): RepositoryConfig[] {
  return repositories.filter((repo) => repo.enabled && repo.type === type);
}

/**
 * Helper to get all enabled repositories
 */
export function getEnabledRepositories(): RepositoryConfig[] {
  return repositories.filter((repo) => repo.enabled);
}
