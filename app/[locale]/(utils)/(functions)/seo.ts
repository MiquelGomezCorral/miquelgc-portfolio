import type { Metadata } from "next";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import { FullName, GithubLink, LinkedinLink } from "@/app/[locale]/(utils)/(constants)/constants.text.d";

// Search-facing facts about the owner (name and profile links come from constants.text.d) and the page metadata helpers.
// AGENTS.md ("Search data") lists every place such data lives.
const PROFILE = {
  name: FullName,
  alternateName: "Miquel Gómez",
  jobTitle: "AI & Machine Learning Engineer",
  image: CONFIG.portraitSrc,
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

// Absolute URL of one language version of a path. The Spanish home is /es, not /es/.
function localizedUrl(locale: string, path: string): string {
  if (locale === "en") return `${CONFIG.siteUrl}${path}`;
  return `${CONFIG.siteUrl}/es${path === "/" ? "" : path}`;
}

// Every language version of a path; x-default is English.
export function languageUrls(path: string) {
  const en = localizedUrl("en", path);
  return { en, es: localizedUrl("es", path), "x-default": en };
}

// Returns the whole object: Next replaces nested openGraph and alternates, never merges them.
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const url = localizedUrl(locale, path);
  // Social networks do not show SVG pictures: a project with an SVG logo shares the default image.
  const shareImage = image && !/\.svg(\?|$)/i.test(image) ? { url: image } : DEFAULT_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageUrls(path) },
    openGraph: {
      url,
      siteName: FullName,
      locale: locale === "es" ? "es_ES" : "en_US",
      type: "website",
      images: [{ ...shareImage, alt: title }],
    },
  };
}

export function profileJsonLd(locale: string, title: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: localizedUrl(locale, "/"),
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
