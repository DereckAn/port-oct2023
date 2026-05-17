import Container from "@/components/ui/container";
import ListBlog from "@/components/ui/list-blog";
import Title from "@/components/ui/title";
import { getSmallProjects } from "@/libs/projects";

// Enable ISR with 1 hour revalidation
export const revalidate = 3600;

const BlogPage = async () => {
  const projects = await getSmallProjects();

  return (
    <main className=" pb-10 border-b border-gray-500/30">
      <Container>
        <Title title={"Mini Projects"} />
        <ListBlog projects={projects} />
      </Container>
    </main>
  );
};

export default BlogPage;
