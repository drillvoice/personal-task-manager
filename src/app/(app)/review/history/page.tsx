import Link from "next/link";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { formatInTimeZone } from "date-fns-tz";
import {
  ReviewHistoryList,
  type ReviewHistoryRow,
} from "@/components/review-history-list";
import { db } from "@/lib/db";
import { tasks, weeklyPriorities, weeklyReviews } from "@/lib/db/schema";
import { requireUserId } from "@/lib/server/session";
import { APP_TZ, weekBeginningLabel } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function ReviewHistoryPage() {
  const userId = await requireUserId();
  const rows = await db
    .select({
      id: weeklyReviews.id,
      weekStartDate: weeklyReviews.weekStartDate,
      startedAt: weeklyReviews.startedAt,
      completedAt: weeklyReviews.completedAt,
      reflectionNotes: weeklyReviews.reflectionNotes,
    })
    .from(weeklyReviews)
    .where(eq(weeklyReviews.userId, userId))
    .orderBy(desc(weeklyReviews.weekStartDate));

  const priorityRows = rows.length
    ? await db
        .select({
          reviewId: weeklyPriorities.weeklyReviewId,
          title: tasks.title,
          done: tasks.status,
        })
        .from(weeklyPriorities)
        .innerJoin(tasks, eq(weeklyPriorities.taskId, tasks.id))
        .where(
          inArray(
            weeklyPriorities.weeklyReviewId,
            rows.map((r) => r.id),
          ),
        )
        .orderBy(asc(weeklyPriorities.sortOrder))
    : [];

  const prioritiesByReview = new Map<
    string,
    { title: string; done: boolean }[]
  >();
  for (const p of priorityRows) {
    const list = prioritiesByReview.get(p.reviewId) ?? [];
    list.push({ title: p.title, done: p.done === "done" });
    prioritiesByReview.set(p.reviewId, list);
  }

  const historyRows: ReviewHistoryRow[] = rows.map((r) => ({
    id: r.id,
    weekStartDate: r.weekStartDate,
    weekLabel: weekBeginningLabel(r.weekStartDate),
    statusLabel: r.completedAt
      ? `completed ${formatInTimeZone(r.completedAt, APP_TZ, "EEE d MMM")}`
      : "in progress",
    reflectionNotes: r.reflectionNotes,
    priorities: prioritiesByReview.get(r.id) ?? [],
  }));

  return (
    <div className="p-4 pb-24">
      <header className="mb-4">
        <h1 className="font-display mb-1 text-xl font-bold">Review history</h1>
        <Link href="/review" className="font-mono text-[11px] text-accent">
          ← current week
        </Link>
      </header>
      <ReviewHistoryList rows={historyRows} />
    </div>
  );
}
