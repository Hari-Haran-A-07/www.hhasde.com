"use client";

import React from "react";
import { motion } from "framer-motion";
import { PORTFOLIO_DATA } from "@/lib/portfolio-data";

export function ExperienceSection() {
  const { experience } = PORTFOLIO_DATA;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative bg-background border-t border-border py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
            04 // EXPERIENCE TIMELINE
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
            2024 – PRESENT
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4">
            <h2
              id="experience-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-foreground"
            >
              Production delivery across teams &amp; stacks.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ns-muted leading-relaxed">
              Hands-on industry engineering spanning UI/UX translations, React API integrations, PostgreSQL/MongoDB schema design, and Docker CI/CD cloud deployments.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="relative pl-7 sm:pl-10">
              <div
                aria-hidden="true"
                className="absolute left-[5px] top-2 bottom-2 w-px bg-border"
              />

              <div className="space-y-8">
                {experience.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-7 sm:-left-10 top-2.5 h-[11px] w-[11px] rounded-full ring-4 ring-background ${
                        idx === 0 ? "bg-ns-accent" : "bg-foreground"
                      }`}
                    />

                    <div className="rounded-sm border border-border bg-card p-6 sm:p-7 hover:border-foreground/30 transition-colors">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono text-xs uppercase tracking-[0.16em] text-foreground font-medium">
                          {item.period}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ns-muted">
                          {item.type} · {item.location}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        {item.role}
                      </h3>
                      <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-ns-muted">
                        {item.company}
                      </p>

                      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ns-muted">
                        {item.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-foreground"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {item.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-sm border border-border bg-background px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ns-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
