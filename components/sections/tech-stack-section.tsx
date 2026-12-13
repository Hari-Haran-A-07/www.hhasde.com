"use client";

import React from "react";
import { motion } from "framer-motion";
import { Layout, Server, Database, Wrench } from "lucide-react";
import { PORTFOLIO_DATA, type TechCategory } from "@/lib/portfolio-data";

const ICON_MAP: Record<
  TechCategory["iconName"],
  React.ComponentType<{ className?: string }>
> = {
  Layout,
  Server,
  Database,
  Wrench,
};

export function TechStackSection() {
  const { techStack } = PORTFOLIO_DATA;

  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="relative bg-background border-t border-border py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
            02 // TECHNICAL ARSENAL
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
            FULL-STACK &amp; CLOUD MATRIX
          </span>
        </div>

        <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <h2
            id="stack-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-foreground"
          >
            Tools engineered for production scale.
          </h2>
          <p className="max-w-md text-sm sm:text-base text-ns-muted leading-relaxed">
            Core languages, APIs, relational and document databases, and deployment pipelines used across client and production builds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {techStack.map((category, index) => {
            const Icon = ICON_MAP[category.iconName];
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group rounded-sm border border-border bg-card p-6 sm:p-8 hover:border-foreground/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ns-muted">
                      {category.subtitle}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                      {category.title}
                    </h3>
                  </div>
                  <div className="rounded-sm border border-border bg-background p-2.5 text-foreground group-hover:border-ns-accent group-hover:text-ns-accent transition-colors">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-sm border border-border bg-background px-3 py-1 font-mono text-xs text-foreground hover:border-ns-accent hover:text-ns-accent transition-colors cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
