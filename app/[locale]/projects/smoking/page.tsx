import type { Metadata } from "next"
import initTranslations from "@/app/i18n"
import { pageMetadata } from "@/app/[locale]/(utils)/(functions)/seo"
import { notFound } from "next/navigation"
import TranslationsProvider from "@/app/[locale]/(utils)/TranslationsProvider"
import {projectNameSpaces} from "@/app/[locale]/(utils)/(constants)/nameSpaces.d"

import { ProjectPageTemplate } from "@/app/[locale]/projects/project_template"
import { getProjects } from "@/app/[locale]/(utils)/(constants)/project.text.d"

import { SmokingComponent } from "@/app/[locale]/projects/smoking/smoking";

const i18nNamespaces = projectNameSpaces

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);
  const Smoking = getProjects(t).find((project) => project.id === "smoking");
  if (!Smoking) return {};
  return pageMetadata({
    locale,
    path: "/projects/smoking",
    title: Smoking.title,
    description: locale === "es" ? Smoking.search.description.es : Smoking.search.description.en,
  });
}

export default async function ProjectPage({ params }: { params: any }) {
  const { locale } = await params;
  const { t, resources } = await initTranslations(locale, i18nNamespaces);
  const Projects = getProjects(t)
  const Smoking = Projects.find((project) => project.id === "smoking")
  if (!Smoking) notFound()

  return(
    <TranslationsProvider
      namespaces={i18nNamespaces}
      locale={locale}
      resources={resources}
    >
      <ProjectPageTemplate object={Smoking} t={t} params={{locale: locale}} headerDisplay={<SmokingComponent/>} stickyHeader/>
    </TranslationsProvider>
  )
}

