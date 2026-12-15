import { DeployError } from "./DeployError";

const QUARTER_CODES: { [quarter: string]: string } = {
  Winter: "wi",
  Spring: "sp",
  Summer: "su",
  Autumn: "au",
};

// "Winter 2027" becomes "27wi", the last part of the site's URL path.
export function quarterSlug(quarterName: string): string {
  const match = /^(Winter|Spring|Summer|Autumn) (\d{4})$/.exec(quarterName);
  if (!match) {
    throw new DeployError(
      `quarterName "${quarterName}" in CourseData.ts is not like "Winter 2027".`,
    );
  }
  return `${match[2].slice(2)}${QUARTER_CODES[match[1]]}`;
}

// The NEXT_PUBLIC_BASEPATH value in the text of an .env file, or "" if absent.
export function basePathFromEnv(envText: string): string {
  const match = /^NEXT_PUBLIC_BASEPATH="([^"]*)"/m.exec(envText);
  return match ? match[1] : "";
}

export function assertBasePathMatches(basePath: string, slug: string): void {
  if (!basePath.endsWith(`/${slug}`)) {
    throw new DeployError(
      `.env.production base path is "${basePath}" but should end in "/${slug}".`,
    );
  }
}
