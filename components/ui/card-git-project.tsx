import { GitProject } from "@/libs/github-fetcher";
import Image from "next/image";
import Link from "next/link";
import Badge from "./badge";

const CardGitProject = ({ name, title, category, type, cover }: GitProject) => {
  return (
    <Link href={`/projects/${name}`} className="group">
      <div className="relative w-full h-64 mb-4 overflow-hidden rounded-xl bg-gray-800">
        {cover ? (
          <Image
            src={cover}
            alt={title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover rounded-xl group-hover:opacity-80 group-hover:scale-110 transition-all duration-300 ease-in-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
            No image
          </div>
        )}
      </div>
      <Badge label={`${category} · ${type}`} />
      <h3 className="text-white text-xl mt-1 group-hover:text-primary transition-colors">
        {title}
      </h3>
    </Link>
  );
};

export default CardGitProject;
