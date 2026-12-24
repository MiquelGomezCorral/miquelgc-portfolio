"use client"

import { LegacyRef, useRef, useState, useEffect } from "react";

import CONFIG from '@/app/[locale]/(utils)/(constants)/configuration'

// Sizes are read from the page at use time, so they follow resizes and browser zoom.
function measure(container: HTMLDivElement) {
	const [first, second] = Array.from(container.children) as HTMLElement[]
	// Distance between the left edges of two neighbouring cards: the card width plus the gap.
	const pitch = second ? second.offsetLeft - first.offsetLeft : container.clientWidth
	const maxLeft = container.scrollWidth - container.clientWidth
	// Last stop: the first multiple of the pitch at or past the end of the scroll range (1 px of tolerance).
	const lastIdx = Math.max(Math.ceil((maxLeft - 1) / pitch), 0)
	// Card in view now. Rounding up made any fraction of a pixel count as the next card.
	const nearestIdx = container.scrollLeft >= maxLeft - 1 ? lastIdx : Math.round(container.scrollLeft / pitch)
	return { pitch, maxLeft, lastIdx, nearestIdx }
}

export function useCarrousel({list}: {list: object[]}){
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const [scrollOnIdx, setScrollOnIdx] = useState<number>(0) // 0 left, 1 middle, 2 right
	const targetIdx = useRef(0) // Card the slider rests on or is heading to
	const gliding = useRef(false) // True while an arrow click or the settle step is moving the slider
	const hasScrolled = useRef(false); // To control fist time the user sees the carrousel
	const timeoutRef = useRef<NodeJS.Timeout | null>(null)
	// Make the slider set to the righ so it is not sticked to the left
	useEffect(() => {
		if (scrollContainerRef.current) {
			scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth/(Math.max(list.length-1, 1)) // If it was all the way to the righ it would go too fast
		}
	}, []);

	// ================================== SCROLLERS ==================================
	const scrollLeft = () => step(-1)
	const scrollRight = () => step(1)

	// Card to count from. Mid-glide the slider is between cards, so it is the card the glide is heading to:
	// quick clicks add up and a busy page cannot cut the glide short. Otherwise it is the card in view,
	// since the user may have scrolled by hand.
	const restIdx = (container: HTMLDivElement) => gliding.current ? targetIdx.current : measure(container).nearestIdx

	const step = (by: number) => {
		const container = scrollContainerRef.current
		if (container) scrollToCard(restIdx(container) + by)
	}

	const scrollToCard = (idx: number) => {
		const container = scrollContainerRef.current
		if (!container) return

		// A settle still waiting from an earlier scroll would pull the slider back to the card it is leaving.
		if (timeoutRef.current) clearTimeout(timeoutRef.current)

		const { pitch, maxLeft, lastIdx } = measure(container)
		targetIdx.current = Math.min(Math.max(idx, 0), lastIdx)
		const left = Math.min(targetIdx.current * pitch, maxLeft)
		gliding.current = Math.abs(left - container.scrollLeft) > 1
		container.scrollTo({ left, behavior: "smooth" })
		setScrollOnIdx(targetIdx.current === 0 ? 0 : targetIdx.current === lastIdx ? 2 : 1)
	}

	// ================================== SET BACK IN PLACE THE SLIDER ==================================
	const scrollSlider = () => {
		if (timeoutRef.current) clearTimeout(timeoutRef.current)

		timeoutRef.current = setTimeout(() => {
			const container = scrollContainerRef.current
			if (!container) return

			scrollToCard(restIdx(container))
		}, CONFIG.debounceTime);
	}


	// ================================== HAND SCROLL ==================================
	// A wheel, a swipe, a scrollbar drag or a key takes over from a glide, so the slider counts from the card in view.
	useEffect(() => {
		const container = scrollContainerRef.current
		if (!container) return

		const handTookOver = () => { gliding.current = false }
		const inputs = ["wheel", "touchstart", "pointerdown", "keydown"]
		inputs.forEach(input => container.addEventListener(input, handTookOver, { passive: true }))
		return () => inputs.forEach(input => container.removeEventListener(input, handTookOver))
	}, [scrollContainerRef])


	// ================================== ANIMATION ==================================
	// Observe the viewe of the user so we can animate the slider when it gets into the veiwe
	useEffect(() => {
		const container = scrollContainerRef.current
		if (!container || hasScrolled.current) return;

		// Intersection to scroll-to-zero once
		const io = new IntersectionObserver(([entry]) => {
			setTimeout(() =>{
				if (entry.isIntersecting && container) {
				// Marked as a glide to the first card, so the settle step lets it finish.
				targetIdx.current = 0
				gliding.current = container.scrollLeft > 1
				container.scrollTo({ left: 0, behavior: "smooth" });
				hasScrolled.current = true;
				io.disconnect();
			}},100)
		})
		io.observe(container);

		return () => {
			io.disconnect()
		}
	}, [scrollContainerRef])

	return { scrollContainerRef, scrollOn: scrollOnIdx, scrollLeft, scrollRight, scrollSlider }
}


// ================================== COMPONENT ==================================

interface CarrouselProps{
	scrollContainerRef: LegacyRef<HTMLDivElement> | undefined,
	scrollSlider: () => void,
	children: React.ReactNode,
}
export function Carrousel({scrollContainerRef, scrollSlider,  children }: CarrouselProps){
	return(
		<div 
			className="grid grid-flow-col auto-cols-[minmax(min(25rem,100%),1fr)] md:auto-cols-[minmax(min(45rem,100%),1fr)] gap-2 w-full h-full overflow-x-scroll"
			ref={scrollContainerRef}
			onScroll={scrollSlider}
		>
			{children}
		</div>
	)
}