"use client"

import { Fragment, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "framer-motion"
import cn from "classnames"

import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration"
import type { ProjectType } from "@/app/[locale]/(utils)/(constants)/project.text.d"
import { getTechnologyCathegories, getTechTitle, techCategoryStyle, type TechCategoryKey, type TechnologyString } from "@/app/[locale]/(utils)/(constants)/technologies.d"
import { YearDivider } from "@/app/[locale]/(utils)/(components)/Divider"
import { SectionHeader } from "@/app/[locale]/(utils)/(components)/Section"
import { Icon } from "@/app/[locale]/(utils)/(components)/Icons"
import { SearchFilter, type SearchFacet, type SearchField } from "@/app/[locale]/(utils)/(components)/SearchFilter"
import { MultiChoice } from "@/app/[locale]/(utils)/(components)/Buttons"
import { Project } from "./elements"
import { OthersCarousel } from "./others-carousel"

type Locale = "en" | "es"

const offClass = "bg-transparent border-miquel-black-300 opacity-70 hover:opacity-100 transition-opacity"

export function ProjectsSearch({ main, others, locale }: { main: ProjectType[], others: ProjectType[], locale: Locale }) {
  const { t: tProjects } = useTranslation("projects")
  const { t: tTech } = useTranslation("technologies")
  const [sortMode, setSortMode] = useState<"relevancy" | "time">("relevancy")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const sortFn = (projects: ProjectType[]) => {
    if (sortMode === "relevancy"){
      return [...projects].sort((a, b) => {
        return sortDir === "asc" ? a.relevancy - b.relevancy : b.relevancy - a.relevancy
      })
    }else{
      return [...projects].sort((a, b) => {
        const va = projectDateRank(a), vb = projectDateRank(b)
        return sortDir === "asc" ? va - vb : vb - va
      })
    }
  }

  const { categoryByTech, categoryLabelByTech } = useMemo(() => {
    const byTech = new Map<string, TechCategoryKey>()
    const labelByTech = new Map<string, string>()

    for (const category of getTechnologyCathegories(tTech)) {
      for (const tech of category.techs) {
        if (!byTech.has(tech)) byTech.set(tech, category.key)
        if (!labelByTech.has(tech)) labelByTech.set(tech, category.title)
      }
    }

    return { categoryByTech: byTech, categoryLabelByTech: labelByTech }
  }, [tTech])

  const fields = useMemo<SearchField<ProjectType>[]>(() => {
    const scores = CONFIG.projectSearchScores

    return [
      { key: "titleSame", score: scores.titleSame, text: (project, current) => project.search?.title[current] ?? project.title },
      { key: "titleOther", score: scores.titleOther, text: (project, current) => project.search?.title[otherLocale(current)] ?? "" },
      { key: "keywordSame", score: scores.keywordSame, text: (project, current) => project.search?.keywords[current] ?? "" },
      { key: "keywordOther", score: scores.keywordOther, text: (project, current) => project.search?.keywords[otherLocale(current)] ?? "" },
      { key: "techOrCategory", score: scores.techOrCategory, text: project => project.technologies.map(tech => `${getTechTitle(tech)} ${categoryLabelByTech.get(tech) ?? ""}`).join(" ") },
      { key: "descriptionSame", score: scores.descriptionSame, text: (project, current) => project.search?.description[current] ?? project.descriptionLong },
      { key: "descriptionOther", score: scores.descriptionOther, text: (project, current) => project.search?.description[otherLocale(current)] ?? "" },
    ]
  }, [categoryLabelByTech])

  const facets = useMemo<SearchFacet<ProjectType>[]>(() => {
    const technologies = unique(main.flatMap(project => project.technologies)).sort((a, b) => getTechTitle(a).localeCompare(getTechTitle(b)))
    const tags = unique(main.flatMap(project => project.tags ?? [])).sort()

    return [
      {
        key: "technologies",
        label: tProjects("technologies"),
        values: technologies,
        get: project => project.technologies,
        mode: "and",
        className: (value, on) => on ? techCategoryStyle[categoryByTech.get(value as TechnologyString) ?? "others"] : offClass,
        render: value => getTechTitle(value),
      },
      {
        key: "tags",
        label: tProjects("tags.title"),
        values: tags,
        get: project => project.tags ?? [],
        className: (_value, on) => on ? "bg-miquel-blue-400 border-miquel-blue-300" : offClass,
        render: value => tProjects(`tags.${value}`, { defaultValue: labelize(value) }),
      },
    ]
  }, [main, categoryByTech, tProjects])

  return (
    <SearchFilter
      items={main}
      locale={locale}
      fields={fields}
      facets={facets}
      placeholder={tProjects("search")}
      stopWords={CONFIG.searchStopWords}
      debounceMs={CONFIG.debounceTimeShort}
      fuzzyWeight={CONFIG.projectFuzzyWeight}
      fuzzyDistance={CONFIG.projectFuzzyDistance}
      controls={
        <div className="flex items-center gap-2 shrink-0">
          <MultiChoice
            options={{ relevancy: tProjects("sort-relevancy"), time: tProjects("sort-time") }}
            value={sortMode}
            onChange={setSortMode}
          />
          <button
            type="button"
            onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}
            className="max-lg:h-11 max-lg:w-11 p-2 rounded-full bg-miquel-blue-400 hover:bg-miquel-blue-500 transition-colors"
          >
            <Icon src="chevron-down" type="white" width={20} height={20}
              className={cn("transition-transform duration-300", sortDir === "asc" && "rotate-180")} />
          </button>
        </div>
      }
      render={(projects, filtering) => {
        const sorted = sortFn(projects)
        return filtering
          ? <FilteredProjects projects={sorted} emptyText={tProjects("no-projects-filter")} showYears={sortMode === "time"} />
          : <DefaultProjects main={sorted} others={others} showYears={sortMode === "time"} />
      }}
    />
  )
}

function DefaultProjects({ main, others, showYears }: { main: ProjectType[], others: ProjectType[], showYears: boolean }) {
  const { t } = useTranslation("projects")

  return (
    <>
      <div className="flex flex-col justify-center gap-6">
        {main.map((object, idx) => {
          const year = showYears ? projectYear(object) : ""
          const previousYear = idx > 0 ? projectYear(main[idx - 1]) : ""

          return (
            <Fragment key={object.link}>
              {year && year !== previousYear && <YearDivider year={year} />}
              <Project object={object}/>
            </Fragment>
          )
        })}
      </div>

      {others.length > 0 &&
        <div className="mt-16">
          <SectionHeader title={t("others.title")} iconName={t("others.icon")} size="small" adjustIcon/>

          <OthersCarousel projects={others} />
        </div>
      }
    </>
  )
}

function FilteredProjects({ projects, emptyText, showYears }: { projects: ProjectType[], emptyText: string, showYears: boolean }) {
  return (
    <div className="flex flex-col justify-center gap-6">
      <AnimatePresence mode="popLayout">
        {projects.length > 0 ? projects.map((project, idx) => {
          const year = showYears ? projectYear(project) : ""
          const previousYear = idx > 0 ? projectYear(projects[idx - 1]) : ""

          return (
            <motion.div
              key={project.link}
              layout
              initial={{ opacity: 0, y: 18, scale: .98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: .98 }}
              transition={{ duration: .25 }}
              className="flex flex-col gap-6"
            >
              {year && year !== previousYear && <YearDivider year={year} />}
              <Project object={project}/>
            </motion.div>
          )
        }) :
          <motion.p
            key="empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="w-full rounded-xl bg-miquel-black-300/40 p-8 text-center opacity-70"
          >
            {emptyText}
          </motion.p>
        }
      </AnimatePresence>
    </div>
  )
}

// `new Date()` reads Spanish months it does not know, such as "Dic", as January.
const MONTH_BY_PREFIX: Record<string, number> = {
  jan: 0, ene: 0, feb: 1, mar: 2, apr: 3, abr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, ago: 7, sep: 8, oct: 9, nov: 10, dec: 11, dic: 11,
}

function projectYear(project: ProjectType) {
  return project.date.match(/\d{4}/)?.[0] ?? ""
}

// "Dic 2026" as a count of months, so dates sort the same in every language. 0 without a year.
function projectDateRank(project: ProjectType) {
  const year = projectYear(project)
  if (!year) return 0
  const month = project.date.match(/[a-z]+/i)?.[0].slice(0, 3).toLowerCase() ?? ""
  return Number(year) * 12 + (MONTH_BY_PREFIX[month] ?? 0)
}

function unique<T>(values: T[]) {
  return [...new Set(values)]
}

function otherLocale(locale: Locale) {
  return locale === "en" ? "es" : "en"
}

function labelize(value: string) {
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, letter => letter.toUpperCase())
}
