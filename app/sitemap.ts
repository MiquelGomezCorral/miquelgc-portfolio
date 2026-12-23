import type { MetadataRoute } from "next";
import initTranslations from "@/app/i18n";
import { projectNameSpaces } from "@/app/[locale]/(utils)/(constants)/nameSpaces.d";
import { getProjects } from "@/app/[locale]/(utils)/(constants)/project.text.d";
import { getGithubProjects } from "@/app/[locale]/(utils)/(constants)/github-projects";
import { languageUrls } from "@/app/[locale]/(utils)/(functions)/seo";

// Every language URL lists the full set of alternates, as Google asks.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { t } = await initTranslations("en", projectNameSpaces);
  const projects = [...getProjects(t), ...(await getGithubProjects("en", t))];
  const paths = ["/", "/projects", ...projects.map(project => project.link)];
  return paths.flatMap(path => {
    const urls = languageUrls(path);
    return [
      { url: urls.en, alternates: { languages: urls } },
      { url: urls.es, alternates: { languages: urls } },
    ];
  });
}
