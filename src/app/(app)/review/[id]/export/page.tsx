import { redirect } from "next/navigation";

export default async function ReviewExportRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/review/export?ids=${encodeURIComponent(id)}`);
}
