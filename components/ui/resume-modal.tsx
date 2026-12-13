"use client";

import React, { useEffect } from "react";
import { X, Printer, Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { PORTFOLIO_DATA } from "@/lib/portfolio-data";
import { Button } from "@/components/ui/button";
import { GitHubIcon } from "@/components/ui/social-icons";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const { identity, about, experience, projects, techStack } = PORTFOLIO_DATA;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-border bg-background p-6 sm:p-10 text-foreground shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted">
              CURRICULUM VITAE // {identity.monogram}
            </p>
            <h2
              id="resume-modal-title"
              className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-foreground"
            >
              {identity.name}
            </h2>
            <p className="mt-1 font-mono text-xs text-ns-muted">
              {identity.role} · B.Tech CSBS (CGPA {about.education.cgpa})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </Button>
            <Button
              variant="subtle"
              size="icon"
              onClick={onClose}
              aria-label="Close resume preview"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-ns-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-foreground" />
            {identity.location}
          </span>
          <a
            href={`mailto:${identity.email}`}
            className="inline-flex items-center gap-1.5 hover:text-foreground underline underline-offset-4"
          >
            <Mail className="h-3.5 w-3.5 text-foreground" />
            {identity.email}
          </a>
          <a
            href={`tel:${identity.phone.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 hover:text-foreground"
          >
            <Phone className="h-3.5 w-3.5 text-foreground" />
            {identity.phone}
          </a>
          <a
            href={identity.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground underline underline-offset-4"
          >
            <GitHubIcon className="h-3.5 w-3.5 text-foreground" />
            github.com/{identity.githubUsername}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 space-y-8">
          <section>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted border-b border-border pb-2">
              Professional Experience
            </h3>
            <div className="mt-4 space-y-5">
              {experience.map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {item.company}{" "}
                      <span className="text-ns-muted font-normal">
                        — {item.role}
                      </span>
                    </p>
                    <span className="font-mono text-[11px] text-ns-muted">
                      {item.period} · {item.location}
                    </span>
                  </div>
                  <ul className="space-y-1 text-xs leading-relaxed text-ns-muted list-disc pl-4">
                    {item.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted border-b border-border pb-2">
              Key Full-Stack Projects
            </h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {projects.map((proj) => (
                <div
                  key={proj.slug}
                  className="rounded-sm border border-border p-3.5 bg-card"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {proj.title}
                    </p>
                    <span className="font-mono text-[10px] text-ns-muted">
                      {proj.year}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ns-muted leading-relaxed">
                    {proj.description}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-ns-muted">
                    {proj.stack.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted border-b border-border pb-2">
                Education
              </h3>
              <p className="mt-3 text-sm font-semibold text-foreground">
                {about.education.institution}
              </p>
              <p className="mt-1 text-xs text-ns-muted">
                {about.education.degree}
              </p>
              <p className="mt-1 font-mono text-[11px] text-ns-muted">
                {about.education.period} · CGPA {about.education.cgpa}
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted border-b border-border pb-2">
                Core Stack
              </h3>
              <div className="mt-3 space-y-1.5 text-xs text-ns-muted">
                {techStack.map((cat) => (
                  <p key={cat.id}>
                    <span className="font-mono font-medium text-foreground">
                      {cat.title}:
                    </span>{" "}
                    {cat.skills.join(", ")}
                  </p>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-ns-muted border-b border-border pb-2">
              Certifications &amp; Programs
            </h3>
            <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-ns-muted">
              {about.certifications.map((cert) => (
                <li key={cert.title}>
                  <span className="text-foreground font-medium">
                    {cert.title}
                  </span>{" "}
                  — {cert.issuer}
                  {cert.year ? ` (${cert.year})` : ""}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
