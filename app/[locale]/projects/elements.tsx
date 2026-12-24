"use client"

import Image from "next/image";
import Link from "next/link";
import { useBrowserPathname, useLocalePrefix } from "@/app/[locale]/(utils)/(functions)/useBrowserPathname";
import cn from 'classnames';
import { useTranslation } from "react-i18next";
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";
import { IconLink } from "@/app/[locale]/(utils)/(components)/Icons";
import { ProjectType } from "@/app/[locale]/(utils)/(constants)/project.text.d";
import GlowingText from "@/app/[locale]/(utils)/(components)/GlowingText";
import { TechnologyMarquee } from "@/app/[locale]/(utils)/(components)/Technologies";

export function Project({ object, disabled, seeMore, descriptionBelow, linkGit = false }: { object: ProjectType, disabled?: boolean, seeMore?: boolean, descriptionBelow?: boolean, linkGit?: boolean }) {
  const pathname = useBrowserPathname()
  const localePrefix = useLocalePrefix()
  const fromProjects = pathname === `${localePrefix}/projects`
  const projectLink = `${localePrefix}${object.link}${fromProjects ? "?from=projects" : ""}`
  const cardLink = linkGit ? object.github : projectLink
  const linkTarget = linkGit ? "_blank" : undefined
  const linkRel = linkGit ? "noopener noreferrer" : undefined

  const { t } = useTranslation("projects")
  const interactive = !seeMore && object.tags.includes(CONFIG.projectInteractiveTag)
  const rowTone = interactive
    ? "bg-miquel-purple-900-a/20 hover:bg-miquel-purple-900-a/40 ring-1 ring-inset ring-miquel-purple-900"
    : !disabled && "hover:bg-miquel-black-500"

  // No chip: a feathered dark glow and a soft shadow keep the dot and the label readable on any thumbnail.
  const contrastShadow = "drop-shadow-[0_0_4px_rgba(0,0,0,0.9)]"
  const interactiveBadge = interactive && (
    <span className="absolute left-3.5 top-3 flex items-center gap-2 rounded-full bg-black/30 text-xs font-semibold text-miquel-purple-100 shadow-[0_0_10px_7px_rgba(0,0,0,0.3)]">
      <span className="relative h-2 w-2" aria-hidden>
        <span className="absolute -inset-1.5 rounded-full bg-miquel-purple-200 opacity-75 animate-ping-slow motion-reduce:hidden" />
        <span className={cn("absolute inset-0 rounded-full bg-miquel-purple-200", contrastShadow)} />
      </span>
      <span className={contrastShadow}>{t("tags.interactive")}</span>
    </span>
  )

  const image = object.logo && (
    <Link
      href={cardLink}
      target={linkTarget}
      rel={linkRel}
      className={
        "group/img relative w-full rounded-xl aspect-video col-span-1 flex justify-center lg:justify-end items-center overflow-hidden miquel-frame-dark " +
        "lg:max-h-64 lg:col-span-4 bg-gradient-to-r from-miquel-blue-400 to-indigo-400"
      }
    >
      <Image
        src={object.logo.startsWith("http") ? object.logo : `/assets/projects/${object.logo}.webp`}
        alt={object.title}
        width={800}
        height={450}
        sizes="(min-width: 1024px) 26vw, 95vw"
        className={cn("rounded-xl w-[95%] lg:w-10/12 group-hover/img:lg:w-11/12 lg:translate-x-4 transition-[width,transform,opacity] duration-500 aspect-video")}
      />
      {object.gif && (
        <Image
        src={object.gif.startsWith("http") ? object.gif : `/assets/projects/${object.gif}.webp`}
        alt={object.title}
        width={800}
        height={450}
        unoptimized
        sizes="(min-width: 1024px) 26vw, 95vw"
        className="absolute rounded-xl w-[95%] lg:w-10/12 group-hover/img:lg:w-11/12 lg:translate-x-4 transition-[width,transform,opacity] duration-500 aspect-video opacity-0 group-hover/img:opacity-100"
        />
      )}
      {interactiveBadge}
    </Link>
  )

  const title = (
    <header className="flex items-end gap-3">
      <Link
        href={cardLink}
        target={linkTarget}
        rel={linkRel}
        className="opacity-90 hover:opacity-100 transition-opacity duration-300"
      >
        <GlowingText bold className="text-2xl text-balance">{object.title}</GlowingText>
      </Link>
      <IconLink
        src="external-link" title={object.title}
        width={25} height={25}
        link={object.github} blank
        className="opacity-0 group-hover/proyect:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 -translate-y-1 max-lg:shrink-0"
      />
    </header>
  )

  const meta = (
    <span className="flex w-full gap-4 opacity-50">
      {object.date && <p>{object.date}</p>}
      <p>{object.finished}</p>
    </span>
  )

  const description = <p className="opacity-70 text-pretty">{object.descriptionShort}</p>
  const technologies = <TechnologyMarquee technologies={object.technologies} />

  if (descriptionBelow) {
    return (
      <li className={cn("relative flex h-full flex-col gap-4 p-4 rounded-xl transition-[background-position,background-color] duration-300 group/proyect", rowTone)}>
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {image}

          <article className={cn("flex flex-col gap-2 justify-center col-span-1", {
            "lg:col-start-5 lg:col-span-8": object.logo,
            "lg:col-span-12": !object.logo,
          })}>
            {title}
            {meta}
          </article>
        </main>

        <p className="flex-1 opacity-70 text-pretty">{object.descriptionShort}</p>

        {technologies}
      </li>
    )
  }

  return (
    <li
      className={cn(
        "relative grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 rounded-xl transition-[background-position,background-color,height,padding,filter] duration-300 group/proyect",
        rowTone,
        { "pt-1 h-16 overflow-hidden blur-sm": seeMore }
      )} // hover:scale-105
    >
      {image}

      <article className={cn("flex flex-col gap-2 justify-between col-span-1", {
        "lg:col-start-5 lg:col-span-8": object.logo,
        "lg:col-span-12": !object.logo,
      })}>
        <span>
          {title}
          {meta}
        </span>

        {description}

        {technologies}
      </article>
    </li>
  )
}

export function SeeMoreProject({ object, text }: { object: ProjectType, text: string }) {
  return (
    <div className="relative rounded-xl miquel-opacity cursor-pointer"> 
      <Link
        href="/projects"
        className="absolute z-20 inset-0"
      > {/* The link ocupies the whole space, so you DONT click the project. The link is not nesting the project so there are not links inside other links */}
      </Link>
      <span className="z-10 absolute left-1/2 transform -translate-x-1/2 top-1/2 -translate-y-1/2 text-2xl pointer-events-none">
        {text}
      </span>
      <Project object={object} seeMore/>
    </div>

  )
}
