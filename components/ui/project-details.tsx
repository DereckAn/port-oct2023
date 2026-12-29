import Badge from "@/components/ui/badge";
import Container from "@/components/ui/container";
import Subtitle from "@/components/ui/subtitle";
import Title from "@/components/ui/title";
import type { Section } from "@/libs/github-fetcher";
import { cn } from "@/libs/utils";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import {
  RiArrowLeftLine,
  RiExternalLinkLine,
  RiGithubLine,
} from "react-icons/ri";
import Markdown from "react-markdown";

export interface ProjectDetailsProps {
  title: string;
  category: string;
  cover: StaticImageData | string | null;
  gallery: (StaticImageData | string)[];
  technologies: string[];
  facts: Record<string, string>;
  sections: Section[];
  links: string[];
}

const Picture = ({
  src,
  alt,
  sizes,
  priority,
}: {
  src: StaticImageData | string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) => (
  <div className="relative w-full aspect-video overflow-hidden rounded-xl border border-gray-500/30 bg-dark-light">
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-contain"
    />
  </div>
);

const ProjectDetails = ({
  title,
  category,
  cover,
  gallery,
  technologies,
  facts,
  sections,
  links,
}: ProjectDetailsProps) => {
  // Without text next to them, the facts go in a row
  const hasText = sections.length > 0;

  return (
    <main className="py-5 border-b border-gray-500/30">
      <Container>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 mb-8 text-sm text-gray-500 hover:text-primary transition-colors duration-300"
        >
          <RiArrowLeftLine aria-hidden /> All projects
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <Badge label={category} className="text-primary" />
            <Title
              title={title}
              className="mt-2 mb-0 lg:text-4xl break-words"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            {links.map((href) => {
              const isCode = href.startsWith("https://github.com/");
              const Icon = isCode ? RiGithubLine : RiExternalLinkLine;
              return (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 flex items-center gap-2 border border-primary text-primary hover:bg-primary/10 transition-colors duration-300 rounded-lg font-medium"
                >
                  <Icon aria-hidden /> {isCode ? "View Code" : "Visit Site"}
                </a>
              );
            })}
          </div>
        </div>

        {cover && (
          <Picture
            src={cover}
            alt={`${title} cover`}
            sizes="(min-width: 1024px) 80vw, 100vw"
            priority
          />
        )}

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 mt-10">
          <aside
            className={cn(
              "space-y-8",
              hasText && "lg:order-last lg:w-64 shrink-0",
            )}
          >
            {Object.keys(facts).length > 0 && (
              <dl
                className={cn(
                  "grid grid-cols-2 gap-x-10 gap-y-5",
                  hasText ? "lg:grid-cols-1" : "lg:grid-cols-4",
                )}
              >
                {Object.entries(facts).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs uppercase tracking-widest text-gray-500">
                      {label}
                    </dt>
                    <dd className="mt-1 text-white first-letter:uppercase">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {technologies.length > 0 && (
              <div>
                <h2 className="text-xs uppercase tracking-widest text-gray-500">
                  Technologies
                </h2>
                <ul className="flex flex-wrap gap-2 mt-3">
                  {technologies.map((technology) => (
                    <li
                      key={technology}
                      className="px-3 py-1 text-sm border border-gray-500/30 rounded-lg"
                    >
                      {technology}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          <article className="flex-1 min-w-0 space-y-10">
            {sections.map((section) => (
              <section key={section.title}>
                <Subtitle subtitle={section.title} className="mt-0 mb-4" />
                <div className="space-y-4 leading-relaxed text-gray-400 break-words [&_a]:text-primary [&_a]:underline [&_code]:text-primary [&_h3]:text-lg [&_h3]:text-white [&_li]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-dark-light [&_pre]:p-4 [&_strong]:font-medium [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-6 marker:[&_li]:text-primary">
                  <Markdown disallowedElements={["img"]}>
                    {section.body}
                  </Markdown>
                </div>
              </section>
            ))}
          </article>
        </div>

        {gallery.length > 0 && (
          <section className="mt-10">
            <Subtitle subtitle="Gallery" className="mt-0 mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {gallery.map((image, index) => (
                <Picture
                  key={index}
                  src={image}
                  alt={`${title} screenshot ${index + 1}`}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
};

export default ProjectDetails;
