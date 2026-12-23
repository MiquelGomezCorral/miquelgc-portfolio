import type { MetadataRoute } from "next";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import initTranslations from "@/app/i18n";
import { projectNameSpaces } from "@/app/[locale]/(utils)/(constants)/nameSpaces.d";
import { getProjects } from "@/app/[locale]/(utils)/(constants)/project.text.d";
import { getGithubProjects } from "@/app/[locale]/(utils)/(constants)/github-projects";
import { localizedPath } from "@/app/[locale]/(utils)/(functions)/seo";

// Every language URL lists the full set of alternates, as Google asks.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { t } = await initTranslations("en", projectNameSpaces);
  const projects = [...getProjects(t), ...(await getGithubProjects("en", t))];
  const paths = ["/", "/projects", ...projects.map(project => project.link)];
  return paths.flatMap(path => {
    const absolute = (locale: string) => `${CONFIG.siteUrl}${localizedPath(locale, path)}`;
    const languages = { en: absolute("en"), es: absolute("es"), "x-default": absolute("en") };
    return [
      { url: languages.en, alternates: { languages } },
      { url: languages.es, alternates: { languages } },
    ];
  });
}
