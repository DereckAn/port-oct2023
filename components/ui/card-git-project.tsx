import Badge from "./badge";

interface CardGitProjectProps {
  title: string;
  category: string;
  imageC: string;
  href: string;
  slug: string;
  type: "featured" | "small";
}

const CardGitProject = ({
  title,
  category,
  imageC,
  href,
  type,
}: CardGitProjectProps) => {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group">
      <div className="relative w-full h-64 mb-4 overflow-hidden rounded-xl bg-gray-800">
        {imageC ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageC}
            alt={title}
            className="w-full h-full object-cover rounded-xl group-hover:opacity-80 group-hover:scale-110 transition-all duration-300 ease-in-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">
            No image
          </div>
        )}
      </div>
      <Badge label={`${category} · ${type}`} />
      <h3 className="text-white text-xl mt-1 group-hover:text-primary transition-colors">
        {title}
      </h3>
    </a>
  );
};

export default CardGitProject;
