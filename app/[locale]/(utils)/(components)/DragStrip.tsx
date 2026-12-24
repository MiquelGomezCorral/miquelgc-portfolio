"use client"

// The project image strip. It keeps moving by itself; drag is added here and not in Marquee.tsx,
// so every other strip stays untouched. No large viewer (owner's choice).
// Scripted play()/pause() overrides CSS animation-play-state, so hover and reduced motion are handled here.

import { useEffect, useRef } from "react"
import cn from "classnames"
import { Marquee } from "./Marquee"

export function DragStrip({ children, className }: { children: React.ReactNode, className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null!)

  useEffect(() => {
    const box = boxRef.current
    const strip = box.firstElementChild as HTMLElement
    const copy = strip.firstElementChild as HTMLElement
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const animations = () => [...strip.children].flatMap(child => child.getAnimations())
    const gap = () => parseFloat(getComputedStyle(strip).columnGap)
    let hovered = false
    let drag: { pointer: number, x: number } | null = null

    const settle = () => {
      const still = hovered || drag !== null || reduced.matches
      animations().forEach(animation => still ? animation.pause() : animation.play())
    }

    // Keeps today's px/s: 16:9 images in an h-52 (h-96 from sm) strip with p-2, one loop in 40 s
    const setSpeed = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const todayWidth = (window.matchMedia("(min-width: 640px)").matches ? 23 : 12) * rem * 16 / 9
      const todayLoop = copy.children.length * (todayWidth + gap())
      const seconds = Number((40 * (copy.getBoundingClientRect().width + gap()) / todayLoop).toFixed(2))
      // A new duration alone would move the strip, so it is put back at the same point of the loop
      const progress = animations()[0]?.effect!.getComputedTiming().progress
      strip.style.setProperty("--duration", `${seconds}s`)
      if (progress != null) animations().forEach(animation => animation.currentTime = progress * seconds * 1000)
    }

    const down = (event: PointerEvent) => {
      if (drag || event.button !== 0) return
      box.setPointerCapture(event.pointerId)
      drag = { pointer: event.pointerId, x: event.clientX }
      settle()
    }
    // Each move starts from where the strip is, so a new width in the middle of a drag does not jump
    const move = (event: PointerEvent) => {
      if (event.pointerId !== drag?.pointer) return
      const loop = copy.getBoundingClientRect().width + gap()
      const moved = event.clientX - drag.x
      drag.x = event.clientX
      for (const animation of animations()) {
        const duration = Number(animation.effect!.getComputedTiming().duration)
        const time = Number(animation.currentTime) - moved * duration / loop
        animation.currentTime = ((time % duration) + duration) % duration
      }
    }
    // pointercancel is how the browser takes over a vertical touch move (touch-action: pan-y)
    const end = (event: PointerEvent) => {
      if (event.pointerId !== drag?.pointer) return
      drag = null
      settle()
    }
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      hovered = event.type === "pointerenter"
      settle()
    }

    const listeners = new AbortController()
    const { signal } = listeners
    box.addEventListener("pointerdown", down, { signal })
    box.addEventListener("pointermove", move, { signal })
    box.addEventListener("pointerup", end, { signal })
    box.addEventListener("pointercancel", end, { signal })
    // Touch captures the image first; its bubbled loss must not end the drag
    box.addEventListener("lostpointercapture", event => { if (event.target === box) end(event) }, { signal })
    box.addEventListener("pointerenter", hover, { signal })
    box.addEventListener("pointerleave", hover, { signal })
    reduced.addEventListener("change", settle, { signal })
    const resize = new ResizeObserver(setSpeed)
    resize.observe(copy)

    return () => {
      listeners.abort()
      resize.disconnect()
    }
  }, [])

  return (
    // -webkit-user-select: the build adds no prefixes and Safari needs it, or a drag selects the images
    <div ref={boxRef} className={cn("touch-pan-y touch-pinch-zoom select-none [-webkit-user-select:none] cursor-grab active:cursor-grabbing", className)}>
      <Marquee className="w-full h-full">
        {children}
      </Marquee>
    </div>
  )
}
