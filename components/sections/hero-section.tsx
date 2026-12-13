"use client";

import React from "react";
import { BurinHatch } from "@/components/ui/hero-burin-hatch";
import { PORTFOLIO_DATA } from "@/lib/portfolio-data";

export function HeroSection() {
  const { identity } = PORTFOLIO_DATA;

  return (
    <div id="hero" className="relative bg-background pt-16">
      <BurinHatch
        eyebrow={identity.eyebrow}
        headline={["Engineering systems", "with clarity"]}
        subcopy={identity.subtext}
        primaryCta={{
          label: "View Projects & Live Demos",
          href: "#projects",
        }}
        secondaryCta={{
          label: "Contact Me",
          href: "#contact",
        }}
        plateLabel="Copperplate engraving sphere representing Hari Haran A's portfolio: meridian lines swell in shadow and vanish into blank paper where your pointer casts light."
        className="min-h-[calc(100svh-4rem)] w-full"
      />
      <div className="mx-auto max-w-6xl px-6 pb-6 -mt-6 relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.2em] text-ns-muted">
        <span>{identity.location.toUpperCase()}</span>
        <span>[MOVE POINTER ACROSS PLATE TO RELIGHT]</span>
      </div>
    </div>
  );
}
