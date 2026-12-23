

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
const loadProjects = cache(async (locale: Parameters<typeof getGithubProjects>[0]) => {
  const { t, resources } = await initTranslations(locale, i18nNamespaces);
  return { t, resources, projects: await getGithubProjects(locale, t) };
});

export async function generateMetadata({ params }: { params: any }): Promise<Metadata> {
  const { locale, slug } = await params
  const { projects } = await loadProjects(locale);
  const Project = projects.find(p => p.link.endsWith(`/${slug}`))
  if (!Project) return {}
  return pageMetadata({ locale, path: `/projects/${slug}`, title: Project.title, description: Project.descriptionShort, image: Project.logo })
}

export default async function ProjectPage({ params }: { params: any }) {
  const { locale, slug } = await params
  const { t, resources, projects: Projects } = await loadProjects(locale);

  const Project = Projects.find(p => p.link.endsWith(`/${slug}`))
  if (!Project) notFound()
    
  return (
      <TranslationsProvider
        namespaces={i18nNamespaces}
        locale={locale}
        resources={resources}
      >
        <ProjectPageTemplate object={Project} t={t} params={{locale: locale}}/>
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
