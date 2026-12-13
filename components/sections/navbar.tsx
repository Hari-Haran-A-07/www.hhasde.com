"use client";

import React, { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { PORTFOLIO_DATA } from "@/lib/portfolio-data";
import { ResumeModal } from "@/components/ui/resume-modal";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Stack", href: "#stack" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-background/85 backdrop-blur-md border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <a
            href="#hero"
            className="inline-flex items-center gap-2.5 font-mono text-xs font-medium tracking-[0.22em] text-foreground hover:opacity-75 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-ns-accent"
            />
            <span>{PORTFOLIO_DATA.identity.monogram}</span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-ns-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden lg:inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-ns-muted mr-1">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-ns-accent"
              />
              OPEN TO WORK
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light paper theme" : "Switch to dark plate theme"}
              title={isDark ? "Light paper mode" : "Dark plate mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-background text-ns-muted hover:border-foreground/30 hover:text-foreground transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="rounded-sm bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-opacity duration-200 hover:opacity-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-accent"
            >
              Resume
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-foreground hover:border-foreground/30 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="md:hidden border-t border-border bg-background px-6 py-4 flex flex-col gap-3"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-sm font-medium text-ns-muted hover:text-foreground transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}
