"use client"

import type { MouseEvent, ReactNode } from "react"
import { useEffect, useId, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "framer-motion"
import cn from "classnames"
import { Icon } from "./Icons"

type SearchLocale = "en" | "es"

export type SearchField<T> = {
  key: string
  score: number
  text: (item: T, locale: SearchLocale) => string
}

export type SearchFacet<T> = {
  key: string
  label: string
  values: string[]
  get: (item: T) => string[]
  className: (value: string, on: boolean) => string
  render?: (value: string) => string
  mode?: "and" | "or"
}

type SearchFilterProps<T> = {
  items: T[]
  locale: SearchLocale
  fields: SearchField<T>[]
  facets: SearchFacet<T>[]
  placeholder: string
  stopWords?: string[]
  debounceMs?: number
  fuzzyWeight?: number
  fuzzyDistance?: number
  controls?: ReactNode
  render: (items: T[], filtering: boolean) => ReactNode
}

const buttonBase = "rounded-full px-4 py-1 text-xs border transition-colors"
// The 26 px chip keeps its look and gets a 40 px tap area below desktop
const tapArea = "max-lg:relative after:absolute after:inset-x-0 after:-inset-y-2 lg:after:hidden"
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miquel-blue-400"
// Phosphor funnel-simple and x, regular weight
const FUNNEL = "M200,136a8,8,0,0,1-8,8H64a8,8,0,0,1,0-16H192A8,8,0,0,1,200,136Zm32-56H24a8,8,0,0,0,0,16H232a8,8,0,0,0,0-16Zm-80,96H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16Z"
const CROSS = "M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"

export function SearchFilter<T>({ items, locale, fields, facets, placeholder, stopWords = [], debounceMs = 0, fuzzyWeight = 0, fuzzyDistance = 1, controls, render }: SearchFilterProps<T>) {
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [selected, setSelected] = useState<Record<string, string[]>>({})
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const filtersButton = useRef<HTMLButtonElement>(null)
  const { t } = useTranslation("projects")

  useEffect(() => {
    if (debounceMs <= 0) { setDebouncedQuery(query); return }
    const id = setTimeout(() => setDebouncedQuery(query), debounceMs)
    return () => clearTimeout(id)
  }, [query, debounceMs])

  const stopWordSet = useMemo(() => new Set(stopWords.map(normalizeText)), [stopWords])
  const tokens = useMemo(() => tokenize(debouncedQuery, stopWordSet), [debouncedQuery, stopWordSet])

  const active = facets.flatMap(facet => (selected[facet.key] ?? []).map(value => ({ facet, value })))
  const filtering = tokens.length > 0 || active.length > 0

  const shown = useMemo(() => items
    .map((item, index) => ({ item, index, ...evaluateItem(item, locale, tokens, fields, fuzzyWeight, fuzzyDistance) }))
    .filter(({ item, passes }) => passesFacets(item, facets, selected) && (tokens.length === 0 || passes))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ item }) => item), [items, locale, fields, facets, selected, tokens, fuzzyWeight, fuzzyDistance])

  function toggle(facetKey: string, value: string) {
    setSelected(current => {
      const values = current[facetKey] ?? []
      return {
        ...current,
        [facetKey]: values.includes(value) ? values.filter(v => v !== value) : [...values, value],
      }
    })
  }

  // The pressed x or "Clear" disappears, so focus goes to "Filters". Only a key press (detail 0) scrolls there
  const focusFilters = (event: MouseEvent) => {
    filtersButton.current?.focus({ preventScroll: true })
    if (event.detail > 0) return
    // Stops the smooth scroll a Tab started: scrollIntoView alone does not replace one that has not moved yet
    window.scrollTo({ top: window.scrollY, behavior: "instant" })
    filtersButton.current?.scrollIntoView({ block: "center" })
  }

  return (
    <>
      <section className="w-full flex flex-col gap-4">
        <div className="flex md:flex-row flex-col items-center gap-3 w-full">
          <div className="relative flex-1 flex items-center w-full">
            <Icon src="clue" type="white" width={18} height={18} title="search" className="absolute left-4 opacity-50 pointer-events-none" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={placeholder}
              className="h-11 lg:h-auto w-full rounded-full bg-miquel-black-300 -ml-[18px] lg:-ml-4 pl-10 pr-4 py-2 text-sm outline-none"
            />
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 md:w-auto md:shrink-0">
            {controls}
            <button
              ref={filtersButton}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen(o => !o)}
              className={cn("ml-auto flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-miquel-blue-400 px-4 text-sm transition-colors md:min-w-32 md:justify-center lg:hidden",
                open ? "bg-miquel-black-300" : "bg-miquel-black-500", focusRing)}
            >
              {/* With the count, the icon would push the button onto a second line on narrow phones */}
              <Glyph path={FUNNEL} size={20} className={cn(active.length > 0 && "hidden min-[390px]:block")} />
              <span>{t("filters")}{active.length > 0 && ` (${active.length})`}</span>
            </button>
          </div>
        </div>

        {/* Folded behind "Filters" below lg, always open from lg */}
        <div id={panelId} className={cn(open ? "flex" : "hidden", "flex-col gap-4 rounded-3xl border border-miquel-black-300 bg-miquel-black-500 p-4 lg:flex lg:border-0 lg:bg-transparent lg:p-0")}>
          {facets.map(facet =>
            facet.values.length > 0 &&
            <div key={facet.key} className="flex flex-col gap-[5px] lg:gap-2">
              <p className="text-xs text-miquel-white-500 lg:text-inherit lg:uppercase lg:tracking-[0.2em] lg:opacity-40">{facet.label}</p>
              {/* layoutDependency: without it the chips zoom in from the corner each time the panel is shown */}
              <motion.div layout layoutDependency={facet.values} className="flex flex-wrap gap-x-2 gap-y-3.5 py-[7px] lg:gap-y-2 lg:py-0">
                <AnimatePresence initial={false}>
                  {facet.values.map(value => {
                    const on = (selected[facet.key] ?? []).includes(value)
                    return (
                      <motion.button
                        type="button"
                        key={value}
                        layout
                        layoutDependency={facet.values}
                        initial={{ opacity: 0, scale: .9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: .9 }}
                        transition={{ duration: .2 }}
                        onClick={() => toggle(facet.key, value)}
                        className={cn(buttonBase, tapArea, facet.className(value, on))}
                      >
                        {facet.render ? facet.render(value) : value}
                      </motion.button>
                    )
                  })}
                </AnimatePresence>
              </motion.div>
            </div>
          )}
        </div>

        {/* After the panel: above it, the first pick would push the chips down under the finger */}
        {active.length > 0 &&
          <div className="flex flex-wrap items-center gap-2 lg:hidden">
            {active.map(({ facet, value }) => {
              const label = facet.render ? facet.render(value) : value
              return (
                <button
                  type="button"
                  key={`${facet.key}:${value}`}
                  aria-label={`${t("remove-filter")}: ${label}`}
                  onClick={event => { toggle(facet.key, value); focusFilters(event) }}
                  className={cn("flex h-11 items-center gap-2 rounded-full border pl-4 pr-3 text-xs", facet.className(value, true), focusRing)}
                >
                  {label}
                  <Glyph path={CROSS} size={16} />
                </button>
              )
            })}
            <button type="button" onClick={event => { setSelected({}); focusFilters(event) }} className={cn("h-11 rounded-full px-3 text-xs underline underline-offset-4", focusRing)}>
              {t("clear")}
            </button>
          </div>
        }
      </section>

      {render(shown, filtering)}
    </>
  )
}

function Glyph({ path, size, className }: { path: string, size: number, className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className={className}><path d={path} /></svg>
}

function passesFacets<T>(item: T, facets: SearchFacet<T>[], selected: Record<string, string[]>) {
  return facets.every(facet => {
    const selectedValues = selected[facet.key] ?? []
    if (selectedValues.length === 0) return true
    const itemValues = facet.get(item)
    return selectedValues[facet.mode === "and" ? "every" : "some"](value => itemValues.includes(value))
  })
}

function evaluateItem<T>(item: T, locale: SearchLocale, tokens: string[], fields: SearchField<T>[], fuzzyWeight: number, fuzzyDistance: number) {
  if (tokens.length === 0) return { score: 0, passes: true }

  const tokenPassed = new Array<boolean>(tokens.length).fill(false)
  let score = 0

  for (let t = 0; t < tokens.length; t++) {
    const token = tokens[t]
    for (const field of fields) {
      const normalized = normalizeText(field.text(item, locale))
      if (normalized.includes(token)) {
        score += field.score
        tokenPassed[t] = true
        continue
      }
      if (fuzzyWeight <= 0) continue
      const words = splitWords(normalized)
      for (const word of words) {
        if (levenshtein(token, word, fuzzyDistance)) {
          score += field.score * fuzzyWeight
          tokenPassed[t] = true
          break
        }
      }
    }
  }

  return { score, passes: tokenPassed.every(Boolean) }
}

function levenshtein(a: string, b: string, maxDistance: number): boolean {
  if (Math.abs(a.length - b.length) > maxDistance) return false
  if (a === b) return true
  if (maxDistance === 1) return levenshtein1(a, b)
  return levenshteinDP(a, b, maxDistance)
}

function levenshtein1(a: string, b: string): boolean {
  const la = a.length, lb = b.length
  if (la === lb) {
    let diffs = 0
    for (let i = 0; i < la; i++) { if (a[i] !== b[i] && ++diffs > 1) return false }
    return diffs === 1
  }
  const longer = la > lb ? a : b
  const shorter = la > lb ? b : a
  let i = 0, j = 0, skipped = false
  while (i < longer.length && j < shorter.length) {
    if (longer[i] !== shorter[j]) {
      if (skipped) return false
      skipped = true
      i++
    } else { i++; j++ }
  }
  return true
}

function levenshteinDP(a: string, b: string, maxDistance: number): boolean {
  const la = a.length, lb = b.length
  let prev = new Uint8Array(lb + 1)
  for (let j = 0; j <= lb; j++) prev[j] = j
  for (let i = 1; i <= la; i++) {
    let prevDiag = prev[0]
    prev[0] = i
    let rowMin = i
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      const entry = Math.min(prevDiag + cost, prev[j] + 1, prev[j - 1] + 1)
      prevDiag = prev[j]
      prev[j] = entry
      if (entry < rowMin) rowMin = entry
    }
    if (rowMin > maxDistance) return false
  }
  return prev[lb] <= maxDistance
}

const WORD_SPLIT_RE = /[^\p{L}\p{N}+#.-]+/u

function splitWords(text: string): string[] {
  return text.split(WORD_SPLIT_RE).filter(Boolean)
}

function tokenize(query: string, stopWords: Set<string>) {
  return normalizeText(query)
    .split(WORD_SPLIT_RE)
    .filter(token => token && !stopWords.has(token))
}

function normalizeText(value: unknown): string {
  if (typeof value !== "string") return ""
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
}
