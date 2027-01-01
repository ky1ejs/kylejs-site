import type { ReactNode } from "react";
import { Pill } from "./Pill";
import { MetaLine } from "./RelativeDate";

export type ProjectStatus =
  "active" | "experiment" | "in-use" | "parked" | "archived";

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  active: "Active",
  experiment: "Experiment",
  "in-use": "In use",
  parked: "Parked",
  archived: "Archived",
};

export interface ProjectItemProps {
  title: string;
  description: string;
  /** Omit while it isn't known, and no pill shows. */
  status?: ProjectStatus;
  /** GitHub repo as "owner/name". */
  repo?: string;
  /** Live site. When both exist, the title links to the site. */
  url?: string;
  /** Short mono line, e.g. "Swift · 61★". */
  meta?: string;
  /** Last commit, shown after `meta` as "updated 3 weeks ago". */
  updated?: string;
  /** `data-*` attributes for the row, e.g. sort keys for a page script. */
  dataset?: Record<string, string>;
  /** Optional longer note under the description. */
  children?: ReactNode;
}

/** One row on /projects. Wrap rows in <ul className="ks-area-items">. */
export function ProjectItem({
  title,
  description,
  status,
  repo,
  url,
  meta,
  updated,
  dataset,
  children,
}: ProjectItemProps) {
  const repoUrl = repo ? `https://github.com/${repo}` : undefined;
  const primary = url ?? repoUrl;
  const dataAttributes = Object.fromEntries(
    Object.entries(dataset ?? {}).map(([k, v]) => [`data-${k}`, v]),
  );
  return (
    <li className="ks-area-item" {...dataAttributes}>
      <span className="ks-area-item-head">
        {primary ? (
          <a className="ks-area-item-title" href={primary}>
            {title}
          </a>
        ) : (
          <span className="ks-area-item-title">{title}</span>
        )}
        {status && (
          <Pill accent={status === "active"}>{STATUS_LABEL[status]}</Pill>
        )}
        <MetaLine meta={meta} date={updated} datePrefix="updated" />
      </span>
      <p className="ks-area-item-desc">{description}</p>
      {children && <div className="ks-project-note">{children}</div>}
      {url && repoUrl && (
        <p className="ks-project-links">
          <a href={repoUrl}>Source</a>
        </p>
      )}
    </li>
  );
}
