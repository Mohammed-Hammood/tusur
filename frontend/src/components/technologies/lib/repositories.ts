import type { TechnologyRepository } from "../types";

/** Builders for the repository links, so the data only holds the short names. */
export const repo = {
  github: (path: string): TechnologyRepository => ({ platform: "github", url: `https://github.com/${path}` }),
  gitlab: (path: string): TechnologyRepository => ({ platform: "gitlab", url: `https://gitlab.com/${path}` }),
  /** For a GitLab server that is not gitlab.com, pass the full address. */
  gitlabAt: (url: string): TechnologyRepository => ({ platform: "gitlab", url }),
  codeberg: (path: string): TechnologyRepository => ({ platform: "codeberg", url: `https://codeberg.org/${path}` }),
  npm: (name: string): TechnologyRepository => ({ platform: "npm", url: `https://www.npmjs.com/package/${name}` }),
  pypi: (name: string): TechnologyRepository => ({ platform: "pypi", url: `https://pypi.org/project/${name}/` }),
  crates: (name: string): TechnologyRepository => ({ platform: "crates", url: `https://crates.io/crates/${name}` }),
  rubygems: (name: string): TechnologyRepository => ({ platform: "rubygems", url: `https://rubygems.org/gems/${name}` }),
  packagist: (name: string): TechnologyRepository => ({ platform: "packagist", url: `https://packagist.org/packages/${name}` }),
  nuget: (name: string): TechnologyRepository => ({ platform: "nuget", url: `https://www.nuget.org/packages/${name}` }),
  hex: (name: string): TechnologyRepository => ({ platform: "hex", url: `https://hex.pm/packages/${name}` }),
};
