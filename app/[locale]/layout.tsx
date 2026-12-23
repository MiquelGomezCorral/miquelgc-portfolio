import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import { ToastContainer } from "@/app/[locale]/(utils)/(components)/Toast";
import PhysicsBalls from "@/app/[locale]/(utils)/(components)/PhysicsBalls";
import StyledComponentsRegistry from "@/app/lib/styled-components-registry";
import i18nConfig from "@/i18nConfig";
import initTranslations from "@/app/i18n";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import { SITE_NAME } from "@/app/[locale]/(utils)/(functions)/seo";


const inter = Inter({ subsets: ["latin"] });

// With this, every page under [locale] is prebuilt on the server at build time.
export function generateStaticParams() {
  return i18nConfig.locales.map(locale => ({ locale }))
}

const speculationRules = {
  prefetch: [
    {
      where: {
        and: [
          {
            or: [
              { href_matches: "/projects*" },
              { href_matches: "/es/projects*" },
            ],
          },
          { not: { href_matches: "/projects/string_art*" } },
          { not: { href_matches: "/projects/smoking*" } },
          { not: { href_matches: "/es/projects/string_art*" } },
          { not: { href_matches: "/es/projects/smoking*" } },
          { not: { selector_matches: "[href*='#']" } },
          { not: { selector_matches: "[target='_blank']" } },
          { not: { selector_matches: "[rel~=nofollow]" } },
        ],
      },
      eagerness: "moderate",
    },
  ],
};

// Dot-paths such as /agent.txt carry no locale: return before any translation load; RootLayout 404s them.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!i18nConfig.locales.includes(locale)) return {};
  const { t } = await initTranslations(locale, ["general"]);
  return {
    metadataBase: new URL(CONFIG.siteUrl),
    title: { default: t("seo.home_title"), template: `%s | ${SITE_NAME}` },
    authors: [{ name: SITE_NAME }],
    icons: {
      icon: "/assets/Yo_circle_ico.ico",
      shortcut: "/assets/Yo_circle_ico.ico",
    },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!i18nConfig.locales.includes(locale)) notFound();
  return (
    <html lang={locale} className="antialiased">
      <body
        className={`${inter.className} w-full sm:pt-32 gap-20 flex flex-col justify-center items-center bg-miquel-background text-miquel-white-200`}
      >
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(speculationRules) }}
        />
        <StyledComponentsRegistry>
          <PhysicsBalls />
          {children}
          <ToastContainer />
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
