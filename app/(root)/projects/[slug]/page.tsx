import { blogs } from "@/assets/constants";
import ProjectDetails, {
  type ProjectDetailsProps,
} from "@/components/ui/project-details";
import { getProjects } from "@/libs/github-fetcher";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

/** Mini projects are found by title, GitHub projects by repo name. */
async function findProject(slug: string): Promise<ProjectDetailsProps> {
  const name = decodeURIComponent(slug);

  const blog = blogs.find((item) => item.title === name);
  if (blog) {
    return {
      title: blog.title,
      category: blog.category,
      cover: blog.image,
      gallery: blog.images,
      technologies: blog.subtitles,
      facts: { Age: blog.age },
      sections: [
        { title: "Description", body: blog.descriptions.join("\n\n") },
        {
          title: "Key Features",
          body: blog.lista.map((item) => `- ${item}`).join("\n"),
        },
      ],
      links: [blog.href],
    };
  }

  const project = (await getProjects()).find((item) => item.name === name);
  if (!project) notFound();
  return {
    ...project,
    links: project.demo ? [project.demo, project.repoUrl] : [project.repoUrl],
  };
}

export async function generateStaticParams() {
  const projects = await getProjects();
  return [
    ...blogs.map((blog) => ({ slug: blog.title })),
    ...projects.map((project) => ({ slug: project.name })),
  ];
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { title, category } = await findProject((await params).slug);
  return { title: `${title} | Dereck Angeles`, description: category };
}

const ProjectPage = async ({ params }: ProjectPageProps) => (
  <ProjectDetails {...await findProject((await params).slug)} />
);

export default ProjectPage;
