"use client";

import { useState } from "react";
import { PrintButton } from "@/components/print-button";

const buttonClass =
  "font-mono rounded-full border px-4 py-2 text-[12px] font-semibold border-ink text-ink";

export function ReviewExportToolbar({
  markdown,
  fileName,
}: {
  markdown: string;
  fileName: string;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={download} className={buttonClass}>
        Download .md
      </button>
      <button type="button" onClick={copy} className={buttonClass}>
        {copyState === "copied"
          ? "Copied"
          : copyState === "failed"
            ? "Copy failed"
            : "Copy Markdown"}
      </button>
      <PrintButton />
    </div>
  );
}
