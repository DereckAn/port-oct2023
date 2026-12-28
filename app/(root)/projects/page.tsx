import CardGitProject from "@/components/ui/card-git-project";
import Container from "@/components/ui/container";
import ListBlog from "@/components/ui/list-blog";
import Title from "@/components/ui/title";
import { getProjects } from "@/libs/github-fetcher";

// Look for new projects on GitHub every hour
export const revalidate = 3600;

const BlogPage = async () => {
  const projects = await getProjects();

  return (
    <main className=" pb-10 border-b border-gray-500/30">
      <Container>
        {projects.length > 0 && (
          <>
            <Title title={"Projects"} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-10">
              {projects.map((project) => (
                <CardGitProject key={project.name} {...project} />
              ))}
            </div>
          </>
        )}
        <Title title={"Mini Projects"} />
        <ListBlog />
      </Container>
    </main>
  );
};

export default BlogPage;
