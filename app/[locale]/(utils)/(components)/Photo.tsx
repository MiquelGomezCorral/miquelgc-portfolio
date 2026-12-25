"use client"

import { useRef } from "react";
import Image from "next/image";
import confetti from 'canvas-confetti';
import CONFIG from "@/app/[locale]/(utils)/(constants)/configuration";

const MAX_PARTICLES = 300;
const BURST = 100;
const MIN_BURST = 8;
const TICKS = 150;
const LIFETIME_MS = (TICKS * 1000) / 60;
const PING = "pointer-events-none absolute inset-0 rounded-full bg-miquel-blue-400 opacity-0 blur motion-safe:animate-ping-rare";

export function Photo() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const handleClick = () => {
    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const x = (rect.left + rect.right) / 2;
      const y = (rect.top + rect.bottom) / 2;

      const count = Math.max(MIN_BURST, Math.round(BURST * (1 - activeRef.current / MAX_PARTICLES)));
      activeRef.current += count;
      setTimeout(() => { activeRef.current -= count; }, LIFETIME_MS);


      confetti({
        particleCount: count,
        ticks: TICKS,
        spread: 80,
        origin: {
          x: x / window.innerWidth, // X position in relative percentage
          y: (rect.top + rect.bottom + 400) / 2 / window.innerHeight  // Y position in relative percentage
        }
      });
      window.dispatchEvent(new CustomEvent(CONFIG.physicsBallsCreateEvent, { detail: { x, y } }));
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-0 flex justify-center w-28 lg:w-full max-w-[400px] lg:min-w-[300px] aspect-square hover:cursor-pointer active:scale-95 active:duration-75 transition-[transform]"
      onClick={handleClick}
    >
      {/* Two soft pings from behind the photo once a minute: a quiet hint that it can be clicked. */}
      <div aria-hidden className={PING} />
      {/* The delay is a style: as a class it loses to the animation class, which resets it. */}
      <div aria-hidden className={PING} style={{ animationDelay: "350ms" }} />
      <div className="absolute z-10 bg-miquel-blue-400 rounded-full blur-md w-full h-full" />
      <Image
        src={CONFIG.portraitSrc}
        alt="Miquel Gómez Corral"
        fill
        sizes="(min-width: 1024px) 50vw, 112px"
        className="z-20 rounded-full bg-miquel-blue-400 object-cover"
      />
    </section>
  );
}
