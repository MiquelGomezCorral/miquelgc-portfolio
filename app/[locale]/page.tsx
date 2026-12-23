
import type { Metadata } from "next";
import { pageMetadata, profileJsonLd } from "@/app/[locale]/(utils)/(functions)/seo";
import InfoSection from "./(sections)/InfoSection"
import Projects from "./(sections)/Projects"
import Experience from "./(sections)/Experience"
import TechnologiesSection from "./(sections)/Technologies"
import StudiesSection from "./(sections)/Studies"
import CertificationsSection from "./(sections)/Certifications"
import Header from "@/app/[locale]/(sections)/Header";
import Footer from "@/app/[locale]/(sections)/Footer";
// import { useTranslation } from "react-i18next"
import initTranslations from "@/app/i18n"
import TranslationsProvider from "@/app/[locale]/(utils)/TranslationsProvider"
import { allNameSpaces } from "@/app/[locale]/(utils)/(constants)/nameSpaces.d"


const i18nNamespaces = allNameSpaces

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ["general"]);
  return pageMetadata({
    locale,
    path: "/",
    title: t("seo.home_title"),
    absoluteTitle: true,
    description: t("seo.home_description"),
  });
}

export default async function App({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [{ resources }, { t }] = await Promise.all([
    initTranslations(locale, i18nNamespaces),
    initTranslations(locale, ["general"]),
  ]);
  const jsonLd = profileJsonLd(locale, t("seo.home_title"), t("seo.home_description"));
  return (
    <TranslationsProvider
      namespaces={i18nNamespaces}
      locale={locale}
      resources={resources}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Header />

      <main className="max-w-[110rem] w-full flex flex-col gap-16 px-4 md:px-10 xl:px-48 2xl:px-64">
        <InfoSection params={{locale: locale}}/>
        <Experience/> 
        <StudiesSection/> 
        <CertificationsSection/> 
        <Projects params={{locale: locale}}/>
        <TechnologiesSection params={{locale: locale}}/>
      </main>
      
      <div id="footer" className="w-full bg-gradient-to-b from-miquel-background to-black flex justify-center ">
        <Footer params={{locale: locale}}/>
      </div>
    </TranslationsProvider>
  )
}