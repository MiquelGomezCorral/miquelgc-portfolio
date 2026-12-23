import type { Metadata } from "next"
import initTranslations from "@/app/i18n"
import { pageMetadata } from "@/app/[locale]/(utils)/(functions)/seo"
import { notFound } from "next/navigation"
import TranslationsProvider from "@/app/[locale]/(utils)/TranslationsProvider"
import {projectNameSpaces} from "@/app/[locale]/(utils)/(constants)/nameSpaces.d"

import { ProjectPageTemplate } from "@/app/[locale]/projects/project_template"
import { getProjects } from "@/app/[locale]/(utils)/(constants)/project.text.d"

import { StringArtComponent } from "@/app/[locale]/projects/string_art/string_art";

const i18nNamespaces = projectNameSpaces

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await initTranslations(locale, i18nNamespaces);
  const StringArt = getProjects(t).find((project) => project.id === "string-art");
  if (!StringArt) return {};
  return pageMetadata({
    locale,
    path: "/projects/string_art",
    title: StringArt.title,
    description: locale === "es" ? StringArt.search.description.es : StringArt.search.description.en,
  });
}

export default async function ProjectPage({ params }: { params: any }) {
  const { locale } = await params;
  const { t, resources } = await initTranslations(locale, i18nNamespaces);
  const Projects = getProjects(t)
  const StringArt = Projects.find((project) => project.id === "string-art")
  if (!StringArt) notFound()

  return(
    <TranslationsProvider
      namespaces={i18nNamespaces}
      locale={locale}
      resources={resources}
    >
      <ProjectPageTemplate object={StringArt} t={t} params={{locale: locale}} headerDisplay={<StringArtComponent/>}/>
    </TranslationsProvider>
  )
}

