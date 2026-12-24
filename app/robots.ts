import type { MetadataRoute } from "next";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
];

// Do not Disallow the private pages: a page blocked here cannot show its noindex.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_BOTS, allow: "/" },
    ],
    sitemap: `${CONFIG.siteUrl}/sitemap.xml`,
  };
}
