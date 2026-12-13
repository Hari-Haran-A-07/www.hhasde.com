"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Mail, ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/lib/portfolio-data";
import {
  GitHubIcon,
  LinkedInIcon,
  XSocialIcon,
} from "@/components/ui/social-icons";

export function ContactSection() {
  const { identity } = PORTFOLIO_DATA;
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = identity.email;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const socials = [
    { label: "GitHub", href: identity.links.github, icon: GitHubIcon },
    { label: "LinkedIn", href: identity.links.linkedin, icon: LinkedInIcon },
    { label: "X / Twitter", href: identity.links.twitter, icon: XSocialIcon },
    { label: "Email", href: `mailto:${identity.email}`, icon: Mail },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative bg-background border-t border-border pt-20 sm:pt-28 pb-10"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
            05 // CONTACT &amp; SIGNAL
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ns-muted">
            {identity.location}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-16 sm:pb-20"
        >
          <div className="lg:col-span-8">
            <h2
              id="contact-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.05] text-foreground"
            >
              Let&apos;s build something enduring.
            </h2>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ns-muted">
              Open to full-stack engineering roles, backend API architecture, and interactive web builds. Direct line from {identity.location}.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2.5 rounded-sm bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <a
                href={`mailto:${identity.email}`}
                className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-5 py-2.5 text-sm font-medium text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
              >
                <span>{identity.email}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <span className="sr-only" aria-live="polite">
              {copied ? `${identity.email} copied to clipboard` : ""}
            </span>
          </div>

          <div className="lg:col-span-4 flex flex-col lg:items-end justify-end gap-5">
            <div className="rounded-sm border border-border bg-card p-5 w-full lg:max-w-xs">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ns-muted">
                DIRECT TELEMETRY
              </p>
              <a
                href={`tel:${identity.phone.replace(/\s+/g, "")}`}
                className="mt-2 block font-mono text-sm font-medium text-foreground hover:text-ns-accent transition-colors"
              >
                {identity.phone}
              </a>
              <p className="mt-1 text-xs text-ns-muted">{identity.location}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={
                    href.startsWith("mailto:")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-background text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        <footer className="border-t border-border pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ns-muted">
          <p>&copy; 2026 {identity.name}. All rights reserved.</p>
          <p>Engraved with Next.js, TypeScript &amp; HTML5 Canvas</p>
        </footer>
      </div>
    </section>
  );
}
