import { Pill } from "./Pill";
import { STATUS_LABEL, type ProjectStatus } from "./ProjectItem";
import { MetaLine } from "./RelativeDate";

export interface ProjectCardProps {
  title: string;
  description: string;
  /** Omit while it isn't known, and no pill shows. */
  status?: ProjectStatus;
  /** GitHub repo as "owner/name". */
  repo?: string;
  /** Live site. When both exist, the card links to the site. */
  url?: string;
  /** Short mono line, e.g. "Swift · 61★". */
  meta?: string;
  /** Last commit, shown after `meta` as "updated 3 weeks ago". */
  updated?: string;
}

/** Strips the scheme and trailing slash: "https://cut.watch/" → "cut.watch". */
const displayHost = (href: string) =>
  href.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** A highlighted project, for the home page's selected work. The whole card links out. */
export function ProjectCard({
  title,
  description,
  status,
  repo,
  url,
  meta,
  updated,
}: ProjectCardProps) {
  const href = url ?? (repo ? `https://github.com/${repo}` : undefined);
  const body = (
    <>
      <span className="ks-project-card-head">
        <span className="ks-project-card-title">{title}</span>
        {status && (
          <Pill accent={status === "active"}>{STATUS_LABEL[status]}</Pill>
        )}
      </span>
      <span className="ks-project-card-desc">{description}</span>
      <MetaLine meta={meta} date={updated} datePrefix="updated" />
      {href && (
        <span className="ks-project-card-link">{displayHost(href)}</span>
      )}
    </>
  );
  return href ? (
    <a className="ks-project-card" href={href}>
      {body}
    </a>
  ) : (
    <div className="ks-project-card">{body}</div>
  );
}
