import Link from "next/link";
import { ReviewExportToolbar } from "@/components/review-export-toolbar";
import {
  EXPORT_SECTIONS,
  buildExportDocument,
  exportDocumentToMarkdown,
  exportFileName,
  parseExportOptions,
  type ExportOptions,
  type ExportSection,
} from "@/lib/review-export";
import { loadReviewDetails } from "@/lib/server/review";
import { requireUserId } from "@/lib/server/session";

export const dynamic = "force-dynamic";

const SECTION_LABELS: Record<ExportSection, string> = {
  priorities: "Priorities",
  projects: "Project notes",
  reflection: "Reflection",
};

function exportHref(ids: string, options: ExportOptions): string {
  const params = new URLSearchParams({ ids });
  if (options.layout === "project") params.set("layout", "project");
  const omitted = EXPORT_SECTIONS.filter((s) => !options.sections.includes(s));
  if (omitted.length > 0) params.set("omit", omitted.join(","));
  return `/review/export?${params.toString()}`;
}

function OptionChip({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      replace
      scroll={false}
      className={`font-mono rounded-full border px-3 py-1 text-[11px] font-medium ${
        active
          ? "border-ink bg-ink text-paper"
          : "border-line text-ink-soft"
      }`}
    >
      {label}
    </Link>
  );
}

export default async function ReviewBatchExportPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string; layout?: string; omit?: string }>;
}) {
  const params = await searchParams;
  const userId = await requireUserId();
  const ids = params.ids ?? "";
  const reviews = await loadReviewDetails(userId, ids.split(","));
  const options = parseExportOptions(params);
  const doc = buildExportDocument(reviews, options);
  const backHref =
    reviews.length === 1 ? `/review/${reviews[0].id}` : "/review/history";

  return (
    <div className="mx-auto max-w-[720px] p-6 print:p-0">
      <div className="mb-6 print:hidden">
        <Link href={backHref} className="font-mono text-[11px] text-accent">
          ← back to {reviews.length === 1 ? "review" : "review history"}
        </Link>

        {reviews.length > 0 && (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono w-16 text-[11px] text-ink-soft">
                layout
              </span>
              <OptionChip
                href={exportHref(ids, { ...options, layout: "week" })}
                active={options.layout === "week"}
                label="By week"
              />
              <OptionChip
                href={exportHref(ids, { ...options, layout: "project" })}
                active={options.layout === "project"}
                label="By project"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono w-16 text-[11px] text-ink-soft">
                include
              </span>
              {EXPORT_SECTIONS.map((section) => {
                const included = options.sections.includes(section);
                return (
                  <OptionChip
                    key={section}
                    href={exportHref(ids, {
                      ...options,
                      sections: included
                        ? options.sections.filter((s) => s !== section)
                        : [...options.sections, section],
                    })}
                    active={included}
                    label={SECTION_LABELS[section]}
                  />
                );
              })}
            </div>
            <ReviewExportToolbar
              markdown={exportDocumentToMarkdown(doc)}
              fileName={exportFileName(reviews)}
            />
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="font-mono text-[12px] text-ink-soft">
          No reviews selected. Pick some from Review history.
        </p>
      ) : (
        <article className="review-export text-[13px] leading-relaxed">
          <header className="mb-6">
            <p className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
              {reviews.length === 1
                ? "Weekly review"
                : `${reviews.length} weekly reviews`}
            </p>
            <h1 className="font-display text-2xl font-bold">
              {doc.title.replace(/^Weekly reviews?: /, "")}
            </h1>
          </header>

          {doc.groups.length === 0 && (
            <p className="text-ink-soft">Nothing to export with these options.</p>
          )}

          {doc.groups.map((group, gi) => (
            <section key={gi} className="mb-8">
              <h2 className="font-display border-b border-line pb-1 text-[17px] font-bold">
                {group.title}
              </h2>
              {group.subtitle && (
                <p className="font-mono mt-1 text-[11px] text-ink-soft">
                  {group.subtitle}
                </p>
              )}
              {group.parts.length === 0 && (
                <p className="mt-2 text-ink-soft">Nothing recorded.</p>
              )}
              <div className="mt-3 space-y-4">
                {group.parts.map((part, pi) => (
                  <div key={pi} className="break-inside-avoid">
                    <h3 className="font-display text-[14px] font-semibold">
                      {part.heading}
                    </h3>
                    {part.kind === "priorities" ? (
                      <ol className="list-decimal space-y-1 pl-5">
                        {part.items.map((item, ii) => (
                          <li key={ii}>
                            {item.title}
                            {item.done && (
                              <span className="font-mono ml-2 text-[11px] text-teal">
                                done
                              </span>
                            )}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="whitespace-pre-wrap">{part.text}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </article>
      )}
    </div>
  );
}
