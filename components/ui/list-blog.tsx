import { blogs } from "@/assets/constants";
import { SmallProject } from "@/types/project";
import CardBlog from "./card-blog";

interface ListBlogProps {
  number?: number;
  projects?: SmallProject[];
}

const ListBlog = ({ number, projects }: ListBlogProps) => {
  // Use provided projects or fallback to static data
  const projectsList = projects || blogs;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {projectsList.slice(0, number ?? projectsList.length).map((blog) => (
        <CardBlog key={blog.title} {...blog} />
      ))}
    </div>
  );
};

export default ListBlog;
