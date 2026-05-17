import Container from "@/components/ui/container";
import ListFeaturedWork from "@/components/ui/list-featured-work";
import Title from "@/components/ui/title";
import { getFeaturedProjects } from "@/libs/projects";

// Enable ISR with 1 hour revalidation
export const revalidate = 3600;

const WorkPage = async () => {
  const projects = await getFeaturedProjects();

  return (
    <Container>
      <Title title={"Work"} />
      {/* // note lo hice componente porque lo voy a usar en la pagina de work */}
      <ListFeaturedWork projects={projects} />
    </Container>
  );
};

export default WorkPage;
