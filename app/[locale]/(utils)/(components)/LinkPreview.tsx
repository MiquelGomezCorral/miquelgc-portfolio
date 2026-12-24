"use client"

import { useMemo, useState, type ReactNode } from "react"
import Image from "next/image"
import cn from "classnames"
import { PreviewCard } from "@base-ui/react/preview-card"

export type LinkPreviewKind = "cv" | "email" | "linkedin" | "github" | "youtube"

export type LinkPreviewCardData = {
  title: string
  handle: string
  description: string
  meta?: string
  avatarSrc?: string
  bannerSrc?: string
  stats?: { value: string; label: string }[]
  skeleton?: { name: string; section: string }
}

type LinkPreviewPayload = { kind: LinkPreviewKind; side: "bottom" | "right" }

const linkPreviewHandle = PreviewCard.createHandle<LinkPreviewPayload>()

// A kind with a banner gradient gets the big card; CV and email get the compact one.
const bannerGradients: Partial<Record<LinkPreviewKind, string>> = {
  linkedin: "from-miquel-blue-900 to-miquel-blue-400",
  github: "from-miquel-black-500 to-miquel-black-50",
  youtube: "from-miquel-purple-900 to-miquel-purple-500",
}

// One size per picture, whatever a card shows, so the preload box asks for the same address.
const avatarSize = { width: 80, height: 80 }
const bannerSize = { width: 320, height: 104 }

// `side`: links stacked in a column pass "right", or the card would cover the other links.
export function LinkPreviewTrigger({ kind, side = "bottom", className = "inline-flex", children }: { kind: LinkPreviewKind; side?: LinkPreviewPayload["side"]; className?: string; children: ReactNode }) {
  // Kept stable: Base UI measures the card again for every new payload object.
  const payload = useMemo(() => ({ kind, side }), [kind, side])

  return (
    <PreviewCard.Trigger
      handle={linkPreviewHandle}
      payload={payload}
      delay={300}
      closeDelay={200}
      // A plain wrapper because the link components forward no props or ref.
      render={<div className={className} />}
    >
      {children}
    </PreviewCard.Trigger>
  )
}

export function LinkPreviewCard({ cards }: { cards: Record<LinkPreviewKind, LinkPreviewCardData> }) {
  const avatars = new Set(Object.values(cards).flatMap(card => card.avatarSrc ?? []))
  const banners = new Set(Object.values(cards).flatMap(card => card.bannerSrc ?? []))

  return (
    <>
      <PreviewCard.Root handle={linkPreviewHandle}>
        {({ payload }) => payload ? (
          // Out of body's flex column, or the portal adds a gap to the page. Layout containment keeps
          // a card that is still gliding from widening the page.
          <PreviewCard.Portal className="absolute inset-x-0 top-0 z-app-overlay [contain:layout]">
            <PreviewCard.Positioner
              side={payload.side}
              sideOffset={8}
              // An open card can lie over links, "Go up" or the form; it holds nothing to click.
              className="pointer-events-none h-[var(--positioner-height)] w-[var(--positioner-width)] max-w-[var(--available-width)] transition-[top,left,right,bottom] duration-200 motion-reduce:transition-none [@media(hover:none)]:hidden"
            >
              <PreviewCard.Popup
                data-link-preview-popup=""
                className="h-[var(--popup-height,auto)] max-h-[var(--available-height)] w-[var(--popup-width,auto)] max-w-[var(--available-width)] origin-[var(--transform-origin)] overflow-hidden rounded-[14px] border border-miquel-black-200 bg-miquel-black-400 text-sm text-miquel-white-200 shadow-[0_10px_30px_rgb(0_0_0/0.45)] transition-[width,height,opacity,transform] duration-200 data-[ending-style]:scale-[0.98] data-[starting-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none"
              >
                <PreviewCard.Viewport className="relative [&>*]:transition-opacity [&>*]:duration-200 [&>[data-ending-style]]:opacity-0 [&>[data-starting-style]]:opacity-0 motion-reduce:[&>*]:transition-none">
                  <CardContent kind={payload.kind} card={cards[payload.kind]} />
                </PreviewCard.Viewport>
              </PreviewCard.Popup>
            </PreviewCard.Positioner>
          </PreviewCard.Portal>
        ) : null}
      </PreviewCard.Root>

      {/* Requests every card picture with the page: clipped away, not display:none. */}
      <div aria-hidden="true" className="sr-only">
        {[...avatars].map(src => <CardPicture key={src} src={src} {...avatarSize} />)}
        {[...banners].map(src => <CardPicture key={src} src={src} {...bannerSize} />)}
      </div>
    </>
  )
}

function CardContent({ kind, card }: { kind: LinkPreviewKind; card: LinkPreviewCardData }) {
  const { title, handle, description, meta, avatarSrc, bannerSrc, skeleton, stats } = card
  const gradient = bannerGradients[kind]
  const heading = (
    <div>
      <p className="font-bold leading-tight">{title}</p>
      <p className="text-xs text-miquel-white-500">{handle}</p>
    </div>
  )
  const text = (
    <>
      <p className="leading-snug text-miquel-white-500">{description}</p>
      {stats && (
        <ul className="flex gap-4 text-xs">
          {stats.map(({ value, label }) => (
            <li key={label} className="flex gap-1">
              <span className="font-bold text-miquel-white-200">{value}</span>
              <span className="text-miquel-white-500">{label}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )

  if (gradient) {
    return (
      <div className="w-80">
        {/* Short windows: no banner and the name beside the picture, or the unscrollable card is cut. */}
        <div className={cn("h-[104px] bg-gradient-to-br [@media(max-height:700px)]:hidden", gradient)}>
          {bannerSrc && <CardPicture src={bannerSrc} {...bannerSize} className="size-full object-cover" />}
        </div>
        <div className="flex flex-col items-start gap-2.5 px-4 pb-4 [@media(max-height:700px)]:flex-row [@media(max-height:700px)]:flex-wrap [@media(max-height:700px)]:items-center [@media(max-height:700px)]:pt-4 [@media(max-height:700px)]:[&>div]:flex-1 [@media(max-height:700px)]:[&>div~*]:basis-full">
          {avatarSrc && <CardPicture src={avatarSrc} {...avatarSize} className="-mt-11 size-20 rounded-2xl border-4 border-miquel-black-400 bg-miquel-black-400 object-cover [@media(max-height:700px)]:mt-0 [@media(max-height:700px)]:border-0" />}
          {heading}
          {text}
          {meta && <p className="text-xs text-miquel-white-500">{meta}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="w-72">
      {skeleton && <CvPage {...skeleton} />}
      <div className="flex items-start gap-3 px-4 py-3.5">
        {avatarSrc && <CardPicture src={avatarSrc} {...avatarSize} className="size-11 flex-none rounded-xl object-cover" />}
        <div className="flex min-w-0 flex-col gap-1.5">
          {heading}
          {text}
        </div>
      </div>
    </div>
  )
}

function CardPicture({ src, width, height, className }: { src: string; width: number; height: number; className?: string }) {
  // A picture that fails turns invisible, not removed: its box stays, so the text does not move.
  const [failed, setFailed] = useState(false)
  const classes = cn(className, failed && "invisible")
  const onError = () => setFailed(true)
  if (src.startsWith("/"))
    return <Image src={src} alt="" width={width} height={height} loading="eager" className={classes} onError={onError} />

  // No referrer: YouTube's picture servers answer 429 to a request that names a localhost page.
  // eslint-disable-next-line @next/next/no-img-element -- service pictures keep one address: no optimizer variants, no host list
  return <img src={src} alt="" width={width} height={height} loading="eager" referrerPolicy="no-referrer" className={classes} onError={onError} />
}

// The top half of a drawn CV page: a picture of the PDF would go stale.
function CvPage({ name, section }: { name: string; section: string }) {
  return (
    <div aria-hidden="true" className="h-[118px] overflow-hidden border-b border-miquel-black-200 bg-miquel-black-500 px-11 pt-4">
      <div className="flex h-60 flex-col gap-[7px] rounded-t-lg bg-miquel-white-200 px-4 py-3.5">
        <p className="text-[13px] font-extrabold leading-none text-miquel-blue-700">{name}</p>
        <CvBar className="w-3/5" />
        <p className="mt-[3px] text-[9px] font-bold leading-normal text-miquel-black-400">{section}</p>
        <div className="ml-1 flex flex-col gap-2 border-l-2 border-miquel-white-500 pl-2.5">
          <CvEntry dot="bg-miquel-green-400" bars={["w-4/5", "w-[45%]"]} />
          <CvEntry dot="bg-miquel-blue-400" bars={["w-[70%]", "w-[45%]"]} />
        </div>
      </div>
    </div>
  )
}

function CvEntry({ dot, bars }: { dot: string; bars: string[] }) {
  return (
    <div className="relative flex flex-col gap-1">
      <span className={cn("absolute -left-[15px] top-0 size-2 rounded-full", dot)} />
      {bars.map((width, i) => <CvBar key={i} className={width} />)}
    </div>
  )
}

function CvBar({ className }: { className: string }) {
  return <div className={cn("h-[5px] rounded-full bg-miquel-white-500", className)} />
}
