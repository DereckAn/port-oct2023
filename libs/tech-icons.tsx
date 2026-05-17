import { IconType } from "react-icons";
import { AiOutlineHtml5 } from "react-icons/ai";
import {
  BiLogoAngular,
  BiLogoAws,
  BiLogoDocker,
  BiLogoFlutter,
  BiLogoGit,
  BiLogoGraphql,
  BiLogoJava,
  BiLogoJavascript,
  BiLogoKubernetes,
  BiLogoMongodb,
  BiLogoNodejs,
  BiLogoPostgresql,
  BiLogoPython,
  BiLogoReact,
  BiLogoRedux,
  BiLogoTailwindCss,
  BiLogoTypescript,
  BiLogoVuejs,
} from "react-icons/bi";
import { BsFiletypeCss, BsFiletypeSql, BsGit } from "react-icons/bs";
import { GrArchlinux } from "react-icons/gr";
import { RiSupabaseLine } from "react-icons/ri";
import {
  SiAdobexd,
  SiApollographql,
  SiBootstrap,
  SiChakraui,
  SiCplusplus,
  SiCypress,
  SiDart,
  SiDigitalocean,
  SiDjango,
  SiElasticsearch,
  SiExpress,
  SiFastapi,
  SiFigma,
  SiFirebase,
  SiFlask,
  SiGnubash,
  SiGo,
  SiHeroku,
  SiJest,
  SiKotlin,
  SiMui,
  SiMysql,
  SiNestjs,
  SiNetlify,
  SiNextdotjs,
  SiNginx,
  SiOpenai,
  SiPhp,
  SiPrisma,
  SiPytorch,
  SiQuarkus,
  SiRabbitmq,
  SiRedis,
  SiRuby,
  SiRust,
  SiSocketdotio,
  SiSpring,
  SiStripe,
  SiSwift,
  SiTailwindcss,
  SiTensorflow,
  SiVercel,
  SiVite,
  SiWebpack,
} from "react-icons/si";
import { TbBrandReactNative } from "react-icons/tb";

/**
 * Map of technology/framework names to their corresponding React Icons
 *
 * Usage: getTechnologyIcon("React") returns BiLogoReact component
 *
 * Add new mappings as needed for your projects
 */
export const techIconMap: Record<string, IconType> = {
  // Frontend Frameworks & Libraries
  react: BiLogoReact,
  nextjs: SiNextdotjs,
  "next.js": SiNextdotjs,
  vue: BiLogoVuejs,
  "vue.js": BiLogoVuejs,
  angular: BiLogoAngular,
  redux: BiLogoRedux,
  "react native": TbBrandReactNative,

  // Languages
  javascript: BiLogoJavascript,
  typescript: BiLogoTypescript,
  python: BiLogoPython,
  java: BiLogoJava,
  rust: SiRust,
  go: SiGo,
  golang: SiGo,
  swift: SiSwift,
  kotlin: SiKotlin,
  "c++": SiCplusplus,
  php: SiPhp,
  ruby: SiRuby,
  dart: SiDart,
  bash: SiGnubash,

  // Backend Frameworks
  nodejs: BiLogoNodejs,
  "node.js": BiLogoNodejs,
  express: SiExpress,
  nestjs: SiNestjs,
  fastapi: SiFastapi,
  django: SiDjango,
  flask: SiFlask,
  spring: SiSpring,
  quarkus: SiQuarkus,

  // Databases
  postgresql: BiLogoPostgresql,
  postgres: BiLogoPostgresql,
  mongodb: BiLogoMongodb,
  mysql: SiMysql,
  sql: BsFiletypeSql,
  redis: SiRedis,
  elasticsearch: SiElasticsearch,
  supabase: RiSupabaseLine,
  firebase: SiFirebase,
  prisma: SiPrisma,

  // Styling & UI
  html: AiOutlineHtml5,
  html5: AiOutlineHtml5,
  css: BsFiletypeCss,
  css3: BsFiletypeCss,
  tailwind: BiLogoTailwindCss,
  tailwindcss: SiTailwindcss,
  bootstrap: SiBootstrap,
  mui: SiMui,
  "material-ui": SiMui,
  chakra: SiChakraui,
  "chakra ui": SiChakraui,

  // Mobile
  flutter: BiLogoFlutter,

  // GraphQL & APIs
  graphql: BiLogoGraphql,
  apollo: SiApollographql,

  // DevOps & Cloud
  docker: BiLogoDocker,
  kubernetes: BiLogoKubernetes,
  k8s: BiLogoKubernetes,
  aws: BiLogoAws,
  vercel: SiVercel,
  netlify: SiNetlify,
  heroku: SiHeroku,
  digitalocean: SiDigitalocean,
  nginx: SiNginx,

  // Version Control
  git: BsGit,
  github: BiLogoGit,

  // AI/ML
  tensorflow: SiTensorflow,
  pytorch: SiPytorch,
  openai: SiOpenai,

  // Build Tools & Testing
  webpack: SiWebpack,
  vite: SiVite,
  jest: SiJest,
  cypress: SiCypress,

  // Other Services
  stripe: SiStripe,
  socketio: SiSocketdotio,
  "socket.io": SiSocketdotio,
  rabbitmq: SiRabbitmq,

  // Design Tools
  figma: SiFigma,
  xd: SiAdobexd,
  "adobe xd": SiAdobexd,

  // OS
  linux: GrArchlinux,
  arch: GrArchlinux,
};

/**
 * Get icon component for a technology name
 *
 * @param tech - Technology name (case-insensitive)
 * @returns IconType component or undefined if not found
 */
export function getTechnologyIcon(tech: string): IconType | undefined {
  const normalizedTech = tech.toLowerCase().trim();
  return techIconMap[normalizedTech];
}

/**
 * Convert array of technology strings to array of icon components
 *
 * @param technologies - Array of technology names
 * @returns Array of IconType components (filtered for found icons only)
 */
export function getTechnologyIcons(technologies: string[]): IconType[] {
  return technologies
    .map((tech) => getTechnologyIcon(tech))
    .filter((icon): icon is IconType => icon !== undefined);
}

/**
 * Get technology icon with fallback
 *
 * @param tech - Technology name
 * @param fallback - Fallback icon component
 * @returns IconType component (uses fallback if tech not found)
 */
export function getTechnologyIconWithFallback(
  tech: string,
  fallback: IconType
): IconType {
  return getTechnologyIcon(tech) || fallback;
}
