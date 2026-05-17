import { StaticImageData } from "next/image";
import { IconType } from "react-icons";

// Base metadata from .project-metadata.mdx (GitHub schema)
export interface ProjectMetadata {
  title: string;
  category: string;
  type: "featured" | "small";
  status: "active" | "archived" | "in-progress";
  age?: string;
  lastUpdated?: string;
  technologies: string[];
  repository?: string;
  demo?: string;
  images?: {
    cover?: string;
    gallery?: string[];
  };
  videos?: string[];
  industry?: string;
  timeline?: string;
  details?: string[];
  // Markdown content (after frontmatter)
  markdown?: string;
}

// Extended metadata with repository info (added by GitHub Action)
export interface ProjectMetadataWithRepo {
  title: string;
  category: string;
  type: "featured" | "small";
  status: "active" | "archived" | "in-progress";
  age?: string;
  lastUpdated?: string;
  technologies: string[];
  repository: {
    owner: string;
    name: string;
    url: string;
  };
  demo?: string;
  images?: {
    cover?: string;
    gallery?: string[];
  };
  videos?: string[];
  industry?: string;
  timeline?: string;
  details?: string[];
  markdown?: string;
  lastCommit?: string;
}

// Featured project structure (for Work page - rich detail pages)
export interface FeaturedProject {
  slug?: string | null; // Optional slug for URL, fallback to title-based slug if not provided
  title: string;
  category: string;
  imageC: StaticImageData | string; // Cover image
  href: string;
  description: string[];
  details: string[]; // [Industry, Timeline, Category]
  imageR: StaticImageData | string; // Role section image
  responsabiliteies: string[];
  technologies: IconType[];
  imageP: StaticImageData | string; // Project section image
  challenge: string;
  outcome: string;
  imageBR: StaticImageData | string; // Bottom right image
  imageBL: StaticImageData | string; // Bottom left image
}

// Small project structure (for Projects page - simpler showcase)
export interface SmallProject {
  slug?: string | null; // Optional slug for URL, fallback to title-based slug if not provided
  title: string;
  category: string;
  image: StaticImageData | string;
  age: string;
  descriptions: string[];
  subtitles: string[];
  lista: string[];
  images: (StaticImageData | string)[];
  href: string;
}

// Repository configuration
export interface RepositoryConfig {
  owner: string;
  repo: string;
  type: "featured" | "small";
  enabled: boolean;
}

// Webhook payload structure
export interface RevalidatePayload {
  repository: {
    owner: string;
    name: string;
  };
  action?: string;
}
