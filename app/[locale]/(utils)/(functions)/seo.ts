import type { Metadata } from "next";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import { FullName, GithubLink, LinkedinLink } from "@/app/[locale]/(utils)/(constants)/constants.text.d";

// Search-facing facts about the owner (name and profile links come from constants.text.d) and the page metadata helpers.
// AGENTS.md ("Search data") lists every place such data lives.
const PROFILE = {
  name: FullName,
  alternateName: "Miquel Gómez",
  jobTitle: "AI & Machine Learning Engineer",
  image: "/assets/miquel/Vidext_cutout.webp",
  address: { addressLocality: "Valencia", addressCountry: "ES" },
  alumniOf: [
    { name: "Universitat Politècnica de València", url: "https://www.upv.es/" },
    { name: "EPFL", url: "https://www.epfl.ch/" },
  ],
  worksFor: { name: "Vidext", url: "https://www.vidext.io" },
  knowsAbout: ["Artificial intelligence", "Machine learning", "Computer vision", "Large language models", "Retrieval-augmented generation"],
};

// Real size of the file; the declared size must match it.
const DEFAULT_IMAGE = { url: "/assets/projects/Portfolio%20(6).webp", width: 1919, height: 1079 };

// The path of one language version. The Spanish home is /es, not /es/.
function localizedPath(locale: string, path: string): string {
  if (locale === "en") return path;
  return path === "/" ? "/es" : `/es${path}`;
}

// Absolute URL of each language version of a path; x-default is English.
export function languageUrls(path: string) {
  const en = `${CONFIG.siteUrl}${localizedPath("en", path)}`;
  return { en, es: `${CONFIG.siteUrl}${localizedPath("es", path)}`, "x-default": en };
}

// Returns the whole object: Next replaces nested openGraph and alternates, never merges them.
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
  absoluteTitle = false,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const urls = languageUrls(path);
  const url = locale === "en" ? urls.en : urls.es;
  const images = [{ ...(image ? { url: image } : DEFAULT_IMAGE), alt: title }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: urls },
    openGraph: {
      url,
      siteName: FullName,
      locale: locale === "es" ? "es_ES" : "en_US",
      type: "website",
      images,
    },
  };
}

export function profileJsonLd(locale: string, title: string, description: string) {
  const urls = languageUrls("/");
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: locale === "en" ? urls.en : urls.es,
    name: title,
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      "@id": `${CONFIG.siteUrl}/#person`,
      name: PROFILE.name,
      alternateName: PROFILE.alternateName,
      jobTitle: PROFILE.jobTitle,
      description,
      url: CONFIG.siteUrl,
      image: `${CONFIG.siteUrl}${PROFILE.image}`,
      sameAs: [GithubLink, LinkedinLink],
      address: { "@type": "PostalAddress", ...PROFILE.address },
      alumniOf: PROFILE.alumniOf.map(school => ({ "@type": "CollegeOrUniversity", ...school })),
      worksFor: { "@type": "Organization", ...PROFILE.worksFor },
      knowsAbout: PROFILE.knowsAbout,
    },
  };
}
