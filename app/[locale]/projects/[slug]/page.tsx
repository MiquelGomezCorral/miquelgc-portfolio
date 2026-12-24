

import { cache } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { pageMetadata } from "@/app/[locale]/(utils)/(functions)/seo"
import initTranslations from "@/app/i18n"
import TranslationsProvider from "@/app/[locale]/(utils)/TranslationsProvider"
import {projectNameSpaces} from "@/app/[locale]/(utils)/(constants)/nameSpaces.d"

import { ProjectPageTemplate } from "@/app/[locale]/projects/project_template"
// import { getProjects } from "@/app/[locale]/(utils)/(constants)/project.text.d"
import { getGithubProjects } from "@/app/[locale]/(utils)/(constants)/github-projects"

const i18nNamespaces = projectNameSpaces
const locales = ["en", "es"] as const

// Shared by generateMetadata and the page: the GitHub tree is over Next's 2 MB cache limit, so each call downloads it again.
const loadProject = cache(async (locale: Parameters<typeof getGithubProjects>[0], slug: string) => {
  const { t, resources } = await initTranslations(locale, i18nNamespaces);
  const project = (await getGithubProjects(locale, t)).find(p => p.link.endsWith(`/${slug}`));
  return { t, resources, project };
});

export async function generateMetadata({ params }: { params: any }): Promise<Metadata> {
  const { locale, slug } = await params
  const { project } = await loadProject(locale, slug);
  if (!project) return {}
  return pageMetadata({ locale, path: project.link, title: project.title, description: project.descriptionShort, image: project.logo })
}

export default async function ProjectPage({ params }: { params: any }) {
  const { locale, slug } = await params
  const { t, resources, project } = await loadProject(locale, slug);
  if (!project) notFound()
    
  return (
      <TranslationsProvider
        namespaces={i18nNamespaces}
        locale={locale}
        resources={resources}
      >
        <ProjectPageTemplate object={project} t={t} params={{locale: locale}}/>
      </TranslationsProvider>
    )
}

export async function generateStaticParams() {
  const { t } = await initTranslations('en', i18nNamespaces);
  const projects = await getGithubProjects("en", t); // Use a dummy translation function for generating static params
  return locales.flatMap(locale =>
    projects.map(p => ({ locale, slug: p.link.split("/").pop()! }))
  )
}
