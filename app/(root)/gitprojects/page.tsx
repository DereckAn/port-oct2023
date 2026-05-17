import Container from "@/components/ui/container";
import Title from "@/components/ui/title";
import CardGitProject from "@/components/ui/card-git-project";
import { getFeaturedProjects, getSmallProjects } from "@/libs/projects";

const GitProjectsPage = async () => {
  const [featuredProjects, smallProjects] = await Promise.all([
    getFeaturedProjects(),
    getSmallProjects(),
  ]);

  const featuredGitProjects = featuredProjects.filter((p) => p.slug);
  const smallGitProjects = smallProjects.filter((p) => p.slug);

  return (
    <Container>
      <Title title="Featured Work" />
      {featuredGitProjects.length === 0 ? (
        <p className="text-gray-500">No featured projects found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-16">
          {featuredGitProjects.map((project) => (
            <CardGitProject
              key={project.slug}
              slug={project.slug!}
              title={project.title}
              category={project.category}
              imageC={project.imageC as string}
              href={project.href}
              type="featured"
            />
          ))}
        </div>
      )}

      <Title title="Mini Projects" />
      {smallGitProjects.length === 0 ? (
        <p className="text-gray-500">No small projects found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-10">
          {smallGitProjects.map((project) => (
            <CardGitProject
              key={project.slug}
              slug={project.slug!}
              title={project.title}
              category={project.category}
              imageC={project.image as string}
              href={project.href}
              type="small"
            />
          ))}
        </div>
      )}
    </Container>
  );
};

export default GitProjectsPage;
