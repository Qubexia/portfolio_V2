"use client";

import { useLayoutEffect } from "react";
import type { CSSProperties } from "react";
import { BC, getProject, setContent, type Content } from "@/lib/content";
import { caseMarkup, mountCase } from "@/lib/case";

export default function CasePage({ slug, content }: { slug: string; content: Content }) {
  setContent(content);
  const project = getProject(slug);
  const html = caseMarkup(slug);
  const projects = BC.projects;
  const idx = projects.findIndex((p) => p.slug === slug);
  const next = idx >= 0 ? projects[(idx + 1) % projects.length] : null;

  useLayoutEffect(() => mountCase(slug), [slug]);

  if (!project || !html || !next) return null;

  return (
    <div
      className="case"
      style={{
        "--pc": project.color,
        "--pcl": `color-mix(in srgb, ${project.color} 70%, white)`,
      } as CSSProperties}
    >
      <nav className="nav" id="nav">
        <a className="brand" href="/" data-ink aria-label={`${BC.brand} home`}>
          <svg id="navEnso" viewBox="0 0 200 200" aria-hidden="true" />
          <span>{BC.brand}</span>
        </a>
        <button className="nav-menu" type="button" aria-expanded="false" aria-controls="navList" aria-label="Open menu">
          <span className="nav-mt">Menu</span>
          <span className="nav-bars" aria-hidden="true"><i /><i /></span>
        </button>
        <ul id="navList">
          <li className="nav-ink" aria-hidden="true" />
          <li><a href="/#work" data-ink data-title="The archive">All work</a></li>
          <li>
            <a id="navNext" href={`/work/${encodeURIComponent(next.slug)}`} data-ink data-color={next.color} data-title={next.title}>
              Next case →
            </a>
          </li>
        </ul>
      </nav>
      <main id="app" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
