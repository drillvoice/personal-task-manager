import { describe, expect, it } from "vitest";
import {
  buildExportDocument,
  exportDocumentToMarkdown,
  exportFileName,
  parseExportOptions,
  type ExportableReview,
} from "@/lib/review-export";

const weekOne: ExportableReview = {
  weekStartDate: "2026-11-02",
  weekLabel: "w/b Mon 2 Nov",
  completedAt: new Date("2026-11-06T06:00:00Z"),
  reflectionNotes: "Good week.",
  priorities: [
    { title: "Ship budget", done: true },
    { title: "Hire lead", done: false },
  ],
  projectNotes: [
    { name: "Budget", note: "Draft sent." },
    { name: "Hiring", note: "Two interviews." },
  ],
};

const weekTwo: ExportableReview = {
  weekStartDate: "2026-11-09",
  weekLabel: "w/b Mon 9 Nov",
  completedAt: null,
  reflectionNotes: "  ",
  priorities: [],
  projectNotes: [{ name: "Budget", note: "Approved.\n" }],
};

describe("parseExportOptions", () => {
  it("defaults to by-week with every section", () => {
    expect(parseExportOptions({})).toEqual({
      layout: "week",
      sections: ["priorities", "projects", "reflection"],
    });
  });

  it("reads layout and omitted sections", () => {
    expect(parseExportOptions({ layout: "project", omit: "reflection" })).toEqual({
      layout: "project",
      sections: ["priorities", "projects"],
    });
  });
});

describe("exportFileName", () => {
  it("names a single week and a range", () => {
    expect(exportFileName([weekOne])).toBe("weekly-review-2026-11-02.md");
    expect(exportFileName([weekOne, weekTwo])).toBe(
      "weekly-reviews-2026-11-02-to-2026-11-09.md",
    );
  });
});

describe("exportDocumentToMarkdown", () => {
  it("renders the by-week layout", () => {
    const doc = buildExportDocument([weekOne, weekTwo], parseExportOptions({}));
    expect(exportDocumentToMarkdown(doc)).toBe(
      [
        "# Weekly reviews: w/b Mon 2 Nov to w/b Mon 9 Nov",
        "",
        "## w/b Mon 2 Nov",
        "",
        "_completed Fri 6 Nov_",
        "",
        "### Priorities",
        "",
        "1. Ship budget (done)",
        "2. Hire lead",
        "",
        "### Budget",
        "",
        "Draft sent.",
        "",
        "### Hiring",
        "",
        "Two interviews.",
        "",
        "### Reflection",
        "",
        "Good week.",
        "",
        "## w/b Mon 9 Nov",
        "",
        "_in progress_",
        "",
        "### Budget",
        "",
        "Approved.",
        "",
      ].join("\n"),
    );
  });

  it("groups project notes across weeks in the by-project layout", () => {
    const doc = buildExportDocument(
      [weekOne, weekTwo],
      parseExportOptions({ layout: "project", omit: "priorities,reflection" }),
    );
    expect(doc.groups.map((g) => g.title)).toEqual(["Budget", "Hiring"]);
    expect(doc.groups[0].parts.map((p) => p.heading)).toEqual([
      "w/b Mon 2 Nov",
      "w/b Mon 9 Nov",
    ]);
  });

  it("marks a week with nothing included", () => {
    const doc = buildExportDocument([weekTwo], parseExportOptions({ omit: "projects" }));
    expect(exportDocumentToMarkdown(doc)).toContain("_Nothing recorded._");
  });
});
