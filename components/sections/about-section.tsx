"use client";

import React from "react";
import { motion } from "framer-motion";
import { GraduationCap, Award } from "lucide-react";
import { PORTFOLIO_DATA } from "@/lib/portfolio-data";

export function AboutSection() {
  const { about } = PORTFOLIO_DATA;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative bg-background border-t border-border py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
            01 // ABOUT &amp; METRICS
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
            {about.education.location}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <h2
              id="about-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-foreground"
            >
              {about.heading}
            </h2>

            <div className="space-y-4 text-base leading-relaxed text-ns-muted max-w-2xl">
              {about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 rounded-sm border border-border bg-card p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-sm border border-border bg-background p-2 text-foreground shrink-0">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
                      EDUCATION
                    </span>
                    <span className="font-mono text-[11px] text-ns-accent">
                      {about.education.period}
                    </span>
                  </div>
                  <p className="text-base font-semibold text-foreground">
                    {about.education.degree}
                  </p>
                  <p className="text-sm text-ns-muted">
                    {about.education.institution} · CGPA{" "}
                    <span className="font-mono font-medium text-foreground">
                      {about.education.cgpa}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {about.metrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  className="rounded-sm border border-border bg-card p-5 flex flex-col justify-between min-h-[144px] hover:border-foreground/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
                      {metric.label}
                    </span>
                    <span className="font-mono text-[10px] text-ns-accent">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                      {metric.value}
                    </p>
                    <p className="mt-1.5 text-xs text-ns-muted leading-snug">
                      {metric.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-sm border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ns-muted mb-3">
                <Award className="h-4 w-4 text-ns-accent" aria-hidden="true" />
                <span>CERTIFICATIONS &amp; PROGRAMS</span>
              </div>
              <ul className="grid grid-cols-1 gap-2">
                {about.certifications.map((cert) => (
                  <li
                    key={cert.title}
                    className="flex flex-wrap items-baseline justify-between gap-2 text-xs border-b border-border pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <span className="font-medium text-foreground">
                      {cert.title}
                    </span>
                    <span className="font-mono text-[10px] text-ns-muted">
                      {cert.issuer}
                      {cert.year ? ` · ${cert.year}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
