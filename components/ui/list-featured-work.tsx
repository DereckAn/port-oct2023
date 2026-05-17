import { featureworkpagefull } from "@/assets/constants";
import { FeaturedProject } from "@/types/project";
import CardFeatured from "./card-feature";

interface ListFeaturedWorkProps {
  number?: number;
  projects?: FeaturedProject[];
}

const ListFeaturedWork = ({ number, projects }: ListFeaturedWorkProps) => {
  // Use provided projects or fallback to static data
  const projectsList = projects || featureworkpagefull;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-10">
      {projectsList.slice(0, number ?? projectsList.length).map((item) => (
        <CardFeatured key={item.title} {...item} />
      ))}
    </div>
  );
};

export default ListFeaturedWork;
