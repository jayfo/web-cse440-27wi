// import imageLogoTemplate from "public/images/projects/template/project_thumb.png";

import { ProjectLink } from "@/types/ProjectLink";

// Names and links associated with projects need to be maintained:
// - Here.
// - In the folder structure of /public/images/projects.
// - In the folder structure of /src/app/projects.
// - In /public/.htaccess.
export const UnsortedProjectLinks: ProjectLink[] = [
  // {
  //   href: "/projects/template/",
  //   anchor: "Template",
  //   logo: imageLogoTemplate,
  // },
];

export const ProjectLinks: ProjectLink[] =
  UnsortedProjectLinks.length > 0
    ? [...UnsortedProjectLinks].sort((a, b) =>
        a.href.localeCompare(b.href, undefined, { sensitivity: "base" }),
      )
    : (UnsortedProjectLinks as ProjectLink[]);
