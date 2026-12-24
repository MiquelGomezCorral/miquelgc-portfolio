"use client"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "framer-motion"
import cn from "classnames"
import { Technology, getTechIndex, techCategoryStyle, TechCategoryKey } from "@/app/[locale]/(utils)/(constants)/technologies.d"
import { Icon } from "./Icons"

const KEYS: TechCategoryKey[] = [ "ai", 'data', "tools", "languages", "others"]

export function TechnologyExplorer() {
  const { t } = useTranslation("technologies")
  const items = useMemo(() => getTechIndex(t), [t])
  const [active, setActive] = useState<TechCategoryKey | "all">("all")
  const [open, setOpen] = useState<TechCategoryKey[]>([KEYS[0]])
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()

  const matches = (it: (typeof items)[number], cats: TechCategoryKey[]) =>
    it.src.toLowerCase().includes(q) || cats.some(c => t(`${c}.title`).toLowerCase().includes(q))
  const found = items.filter(it => matches(it, it.cats))
  const shown = found.filter(it => active === "all" || it.cats.includes(active))

  const toggle = (key: TechCategoryKey) =>
    setOpen(keys => keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key])

  // Always in the page so screen readers announce the text when it appears; empty, it takes no gap
  const status = (noMatch: boolean) => <p role="status" className="text-sm text-miquel-white-500 empty:absolute">{noMatch && t("no-match")}</p>

  return (
    <>
      {/* From lg: category tabs over one flat list */}
      <div className="hidden w-full flex-col gap-4 lg:flex">
        <div className="flex flex-wrap gap-2">
          <Tab label={t("all")} on={active === "all"} onClick={() => setActive("all")} />
          {KEYS.map(k =>
            <Tab key={k} label={t(`${k}.title`)} catKey={k} on={active === k}
                onClick={() => setActive(active === k ? "all" : k)} />
          )}
        </div>
        <div className="relative w-full flex items-center">
          <Icon src="clue" type="white" width={18} height={18} title="search" className="absolute left-4 opacity-50 pointer-events-none" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t("search")} className="w-full rounded-full bg-miquel-black-300 -ml-4 pl-10 pr-4 py-2 text-sm outline-none" />
        </div>
        <motion.div layout className="flex flex-wrap gap-2">
          <AnimatePresence>
            {shown.map(it =>
              <motion.div key={it.src} layout
                initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: .9 }} transition={{ duration: .25 }}>
                <Technology src={it.src} category={it.primary} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        {status(shown.length === 0)}
      </div>

      {/* Below lg: one folding row per category */}
      <div className="flex w-full flex-col gap-4 lg:hidden">
        <div className="relative w-full flex items-center">
          {/* Icon stays in the flow (its own `relative` wins), so the margin is its width */}
          <Icon src="clue" type="white" width={18} height={18} title="search" className="left-4 opacity-50 pointer-events-none" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t("search")} className="h-11 w-full rounded-full bg-miquel-black-300 -ml-[18px] pl-10 pr-4 text-sm outline-none focus-visible:outline-miquel-blue-400" />
        </div>
        {status(found.length === 0)}
        {found.length > 0 &&
        <div className="flex flex-col gap-2">
          {KEYS.map(key => {
            // Per row: a chip stays for its own name or this row's title, not another of its categories
            const chips = items.filter(it => it.cats.includes(key) && matches(it, [key]))
            if (chips.length === 0) return null
            const isOpen = q !== "" || open.includes(key)
            return (
              <div key={key} className={cn("rounded-3xl border border-miquel-black-300", isOpen && "bg-miquel-black-500")}>
                <button type="button" aria-expanded={isOpen} disabled={q !== ""} onClick={() => toggle(key)}
                  className="flex min-h-12 w-full items-center gap-2 rounded-3xl px-4 py-2 text-left text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-miquel-blue-400">
                  <span>{t(`${key}.title`)}</span>
                  <span className="font-normal text-miquel-white-500">{chips.length}</span>
                  <span aria-hidden className={cn("ml-auto flex shrink-0 transition-transform duration-300", isOpen && "rotate-180", q !== "" && "invisible")}>
                    <Icon src="chevron-down" type="white" width={20} height={20} />
                  </span>
                </button>
                {isOpen &&
                  <div className="flex flex-wrap gap-2 px-4 pt-1 pb-4">
                    {chips.map(it => <Technology key={it.src} src={it.src} category={key} />)}
                  </div>
                }
              </div>
            )
          })}
        </div>
        }
      </div>
    </>
  )
}

function Tab({ label, catKey, on, onClick }:
  { label: string, catKey?: TechCategoryKey, on: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn(
      "rounded-full px-4 py-1 text-xs border transition-[border-color,background-color,opacity]",
      on ? (catKey ? techCategoryStyle[catKey] : "bg-miquel-black-100 border-transparent")
        : "bg-transparent border-miquel-black-300 opacity-70 hover:opacity-100"
    )}>{label}</button>
  )
}
