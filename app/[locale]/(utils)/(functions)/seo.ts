import type { Metadata } from "next";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import { GithubLink, LinkedinLink } from "@/app/[locale]/(utils)/(constants)/constants.text.d";

// The one owner of search-facing facts: the profile below and the page metadata helpers.
// Visible page text stays in the locale files.
export const PROFILE = {
  name: "Miquel Gómez Corral",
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

export const SITE_NAME = PROFILE.name;

// Real size of the file; the declared size must match it.
const DEFAULT_IMAGE = "/assets/projects/Portfolio%20(6).webp";

// Relative paths resolve against metadataBase (CONFIG.siteUrl). The Spanish home is /es, not /es/.
export function localizedPath(locale: string, path: string): string {
  if (locale === "en") return path;
  return path === "/" ? "/es" : `/es${path}`;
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
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const englishUrl = localizedPath("en", path);
  const url = localizedPath(locale, path);
  const images = image
    ? [{ url: image, alt: fullTitle }]
    : [{ url: DEFAULT_IMAGE, width: 1919, height: 1079, alt: fullTitle }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: { en: englishUrl, es: localizedPath("es", path), "x-default": englishUrl },
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: locale === "es" ? "es_ES" : "en_US",
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

export function profileJsonLd(locale: string, title: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${CONFIG.siteUrl}${localizedPath(locale, "/")}`,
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
