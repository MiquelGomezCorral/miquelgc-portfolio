import { CardType } from "@/app/[locale]/(utils)/(components)/Card"
import type { TFunction } from "i18next";
// export const ExperienceFolder = "/projects/"
export const getExperiences = (t: TFunction): CardType[] => {
  const VidextAuto: CardType = {
    title: t("vidext_auto.title"), 
    company: t("vidext_auto.company"), 
    date: t("vidext_auto.date"),
    place: t("vidext_auto.place"),
    description: t("vidext_auto.description"),
    technologies: ["ai", 'react', 'typescript', 'next', 'tailwind', 'github', 'vercel-ai', 'prompt-engineering', 'braintrust', 'agents', 'mcp'], 
    logo: "experience/Vidext",
    link: "https://www.vidext.io",
    silly: "._."
  }
  const SolverAI: CardType = {
    title: t("solver.title"), 
    company: t("solver.company"), 
    date: t("solver.date"),
    place: t("solver.place"),
    description: t("solver.description"),
    technologies: ["python", "ai", "github", "pandas", "numpy", "fastapi", "jupyter", "pytorch", "sklearn", "xg-boost" ,"plotly", "matplot", "docker"], 
    logo: "experience/Solver",
    link: "https://www.iasolver.es/",
    silly: ":D"
  }
  const Vidext: CardType = {
    title: t("vidext.title"), 
    company: t("vidext.company"), 
    place: t("vidext.place"),
    date: t("vidext.date"), 
    description: t("vidext.description"),  
    technologies: ["html", "css", "react", "typescript", "next", "tailwind", "github"], 
    logo: "experience/Vidext",
    link: "https://www.vidext.io",
    silly: ". _."
  }
  const Laberit: CardType = {
    title: t("laberit.title"), 
    company: t("laberit.company"), 
    place: t("laberit.place"),
    date: t("laberit.date"), //
    description: t("laberit.description"),  
    technologies: ["html", "css", "react", "typescript", "next", "tailwind", "github"], 
    logo: "experience/Laberit",
    link: "https://www.laberit.com/",
    silly: "D:" 
  }
  const Fiverr: CardType = {
    title: t("fiverr.title"),
    company: t("fiverr.company"), 
    date: t("fiverr.date"), 
    place: t("fiverr.place"),
    description: t("fiverr.description"),  
    technologies: ["photoshop"], 
    logo: "experience/Fiverr",
    link: "https://www.fiverr.com/",
    silly: ": /" 
  }
  // Tutoring, waiting tables and kitchen work in the owner's town: one card, the town as its logo.
  const Almenara: CardType = {
    title: t("almenara.title"),
    company: t("almenara.company"),
    date: t("almenara.date"),
    place: t("almenara.place"),
    description: t("almenara.description"),
    technologies: [],
    logo: "experience/Almenara",
    link: "https://es.wikipedia.org/wiki/Almenara_(Castell%C3%B3n)",
    silly: "^_^"
  }

  return[
    VidextAuto,
    SolverAI,
    Vidext,
    Laberit,
    Fiverr,
    Almenara,
  ]
}
