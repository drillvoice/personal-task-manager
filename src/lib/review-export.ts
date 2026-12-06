import { shortDateLabel } from "@/lib/time";

export type ExportableReview = {
  weekStartDate: string;
  weekLabel: string;
  completedAt: Date | null;
  reflectionNotes: string;
  priorities: { title: string; done: boolean }[];
  projectNotes: { name: string; note: string }[];
};

export type ExportLayout = "week" | "project";
export const EXPORT_SECTIONS = ["priorities", "projects", "reflection"] as const;
export type ExportSection = (typeof EXPORT_SECTIONS)[number];

export type ExportOptions = {
  layout: ExportLayout;
  sections: ExportSection[];
};

export type ExportPart =
  | { kind: "priorities"; heading: string; items: { title: string; done: boolean }[] }
  | { kind: "note"; heading: string; text: string };

export type ExportGroup = {
  title: string;
  subtitle: string | null;
  parts: ExportPart[];
};

export type ExportDocument = {
  title: string;
  groups: ExportGroup[];
};

export function parseExportOptions(params: {
  layout?: string;
  omit?: string;
}): ExportOptions {
  const omitted = new Set((params.omit ?? "").split(","));
  return {
    layout: params.layout === "project" ? "project" : "week",
    sections: EXPORT_SECTIONS.filter((s) => !omitted.has(s)),
  };
}

export function exportDocumentTitle(reviews: ExportableReview[]): string {
  if (reviews.length === 0) return "Weekly reviews";
  const first = reviews[0];
  const last = reviews[reviews.length - 1];
  if (reviews.length === 1) return `Weekly review: ${first.weekLabel}`;
  return `Weekly reviews: ${first.weekLabel} to ${last.weekLabel}`;
}

export function exportFileName(reviews: ExportableReview[]): string {
  if (reviews.length === 0) return "weekly-reviews.md";
  const first = reviews[0].weekStartDate;
  const last = reviews[reviews.length - 1].weekStartDate;
  return first === last
    ? `weekly-review-${first}.md`
    : `weekly-reviews-${first}-to-${last}.md`;
}

/** Reviews must already be sorted oldest week first. */
export function buildExportDocument(
  reviews: ExportableReview[],
  options: ExportOptions,
): ExportDocument {
  const include = new Set(options.sections);
  const groups =
    options.layout === "project"
      ? groupByProject(reviews, include)
      : groupByWeek(reviews, include);
  return { title: exportDocumentTitle(reviews), groups };
}

function completedLabel(review: ExportableReview): string {
  return review.completedAt
    ? `completed ${shortDateLabel(review.completedAt)}`
    : "in progress";
}

function groupByWeek(
  reviews: ExportableReview[],
  include: Set<ExportSection>,
): ExportGroup[] {
  return reviews.map((review) => {
    const parts: ExportPart[] = [];
    if (include.has("priorities") && review.priorities.length > 0) {
      parts.push({ kind: "priorities", heading: "Priorities", items: review.priorities });
    }
    if (include.has("projects")) {
      for (const p of review.projectNotes) {
        parts.push({ kind: "note", heading: p.name, text: p.note.trim() });
      }
    }
    if (include.has("reflection") && review.reflectionNotes.trim()) {
      parts.push({ kind: "note", heading: "Reflection", text: review.reflectionNotes.trim() });
    }
    return { title: review.weekLabel, subtitle: completedLabel(review), parts };
  });
}

function groupByProject(
  reviews: ExportableReview[],
  include: Set<ExportSection>,
): ExportGroup[] {
  const groups: ExportGroup[] = [];

  if (include.has("priorities")) {
    const parts: ExportPart[] = reviews
      .filter((r) => r.priorities.length > 0)
      .map((r) => ({ kind: "priorities", heading: r.weekLabel, items: r.priorities }));
    if (parts.length > 0) groups.push({ title: "Weekly priorities", subtitle: null, parts });
  }

  if (include.has("projects")) {
    const byProject = new Map<string, ExportPart[]>();
    for (const review of reviews) {
      for (const p of review.projectNotes) {
        const parts = byProject.get(p.name) ?? [];
        parts.push({ kind: "note", heading: review.weekLabel, text: p.note.trim() });
        byProject.set(p.name, parts);
      }
    }
    const names = [...byProject.keys()].sort((a, b) => a.localeCompare(b));
    for (const name of names) {
      groups.push({ title: name, subtitle: null, parts: byProject.get(name)! });
    }
  }

  if (include.has("reflection")) {
    const parts: ExportPart[] = reviews
      .filter((r) => r.reflectionNotes.trim())
      .map((r) => ({ kind: "note", heading: r.weekLabel, text: r.reflectionNotes.trim() }));
    if (parts.length > 0) groups.push({ title: "Reflections", subtitle: null, parts });
  }

  return groups;
}

export function exportDocumentToMarkdown(doc: ExportDocument): string {
  const lines: string[] = [`# ${doc.title}`, ""];
  for (const group of doc.groups) {
    lines.push(`## ${group.title}`, "");
    if (group.subtitle) lines.push(`_${group.subtitle}_`, "");
    if (group.parts.length === 0) lines.push("_Nothing recorded._", "");
    for (const part of group.parts) {
      lines.push(`### ${part.heading}`, "");
      if (part.kind === "priorities") {
        part.items.forEach((item, i) => {
          lines.push(`${i + 1}. ${item.title}${item.done ? " (done)" : ""}`);
        });
      } else {
        lines.push(part.text);
      }
      lines.push("");
    }
  }
  return `${lines.join("\n").trimEnd()}\n`;
}
